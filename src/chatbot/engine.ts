import {
  BUSINESS_INFO,
  VERIFIED_CAKES,
  type CakeProduct,
  type InquiryCategory,
} from './knowledgeBase';

export interface ConversationContext {
  awaitingFlavorFor: 'PRODUCT_INQUIRY' | 'PRICE_INQUIRY' | null;
  unclearCount: number;
  lastCategory: InquiryCategory | null;
  lastFlavorId: string | null;
}

export type CoreMl4kCategory =
  | 'PRODUCT_INQUIRY'
  | 'PRICE_INQUIRY'
  | 'STORE_INFORMATION'
  | 'ORDERING_INQUIRY'
  | 'PRODUCT_AVAILABILITY';

export interface ExternalModelPrediction {
  label: CoreMl4kCategory;
  confidence: number;
}

export interface ClassificationResult {
  category: InquiryCategory;
  confidence: number;
  extractedFlavors: CakeProduct[];
  reply: string;
  nextContext: ConversationContext;
  matchedSignals: string[];
  classificationSource?: 'ml4k' | 'local';
}

export const INITIAL_CONVERSATION_CONTEXT: ConversationContext = {
  awaitingFlavorFor: null,
  unclearCount: 0,
  lastCategory: null,
  lastFlavorId: null,
};

export const WELCOME_MESSAGE =
  "Hi there! I’m CakeSis, your Digital Sis for Mira’s Cake — ready to assist! I can help you explore our 11 cake varieties, check cake prices, share our store location and hours, and guide you on how to order through Facebook Messenger. What can I help you with today?";

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9\s'&₱-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractCakeFlavors(rawText: string): CakeProduct[] {
  const normalized = normalizeText(rawText);
  if (!normalized) return [];

  const found: CakeProduct[] = [];
  const foundIds = new Set<string>();

  // Sort longer aliases first so "cookies and cream" or "red velvet" match cleanly
  const candidates: Array<{ cake: CakeProduct; alias: string }> = [];
  for (const cake of VERIFIED_CAKES) {
    for (const alias of cake.aliases) {
      candidates.push({ cake, alias });
    }
  }
  candidates.sort((a, b) => b.alias.length - a.alias.length);

  for (const { cake, alias } of candidates) {
    if (foundIds.has(cake.id)) continue;
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\s)${escaped}(\\s|$)`, 'i');
    if (regex.test(normalized)) {
      found.push(cake);
      foundIds.add(cake.id);
    }
  }

  return found;
}

function includesAny(text: string, patterns: Array<string | RegExp>): string[] {
  const hits: string[] = [];
  for (const pattern of patterns) {
    if (typeof pattern === 'string') {
      if (text.includes(pattern)) {
        hits.push(pattern);
      }
    } else if (pattern.test(text)) {
      hits.push(pattern.source);
    }
  }
  return hits;
}

function formatFullPriceList(): string {
  return VERIFIED_CAKES.map((cake, index) => `${index + 1}. ${cake.name} – ${cake.formattedPrice}`).join('\n');
}

const UNCLEAR_RESPONSES = [
  "I didn’t quite catch that, sis! I can help you with Mira’s Cake flavors, cake prices, store location and operating hours, how to order on Facebook Messenger, or how to check availability. Which one would you like to ask about?",
  "Hmm, I want to make sure I give you accurate info about Mira’s Cake! You can ask me things like “What cakes do you offer?”, “How much is Ube Cake?”, “Where is Mira’s Cake located?”, or “How can I order?”.",
  "I’m still learning! For Mira’s Cake inquiries, feel free to ask about our 11 cake varieties, prices, Sagaba store location and hours (7:00 AM–8:00 PM), or ordering through Facebook Messenger.",
];

export function processCustomerMessage(
  rawInput: string,
  context: ConversationContext = INITIAL_CONVERSATION_CONTEXT,
  externalPrediction?: ExternalModelPrediction | null,
): ClassificationResult {
  const trimmed = rawInput.trim();
  const text = normalizeText(trimmed);

  if (!text) {
    return {
      category: 'UNCLEAR',
      confidence: 0,
      extractedFlavors: [],
      reply: 'Please type a question about Mira’s Cake flavors, prices, store hours, or how to order—I’m ready to assist!',
      nextContext: { ...context, unclearCount: context.unclearCount + 1 },
      matchedSignals: [],
    };
  }

  const extractedFlavors = extractCakeFlavors(trimmed);

  // Check conversational greetings (only if short or purely greeting without a specific bakery query)
  const greetingHits = includesAny(text, [
    /^(hi|hello|hey|helo|hii+|yo|kumusta|kamusta|good morning|good afternoon|good evening|morning|afternoon|evening)(\s+(cakesis|cake sis|sis|there|po))?$/,
    /^(hi|hello|hey|good morning|good afternoon|good evening)\b/,
  ]);

  const thanksHits = includesAny(text, [
    /\b(thank you|thanks|thank u|ty|salamat|maraming salamat|appreciate it|bye|goodbye|see you)\b/,
  ]);

  // Weighted category signals
  const availabilityHits = includesAny(text, [
    /\b(available|availability|stock|stocks|in stock|left|still have|meron pa|meron ba)\b/,
    /\b(right now|today|currently|this morning|this afternoon)\b.*\b(cake|cakes|have|order|available)\b/,
    /\bdo you have\b.*\btoday\b/,
    /\bcan i (order|buy|get)\b.*\btoday\b/,
  ]);

  const orderingHits = includesAny(text, [
    /\b(order|ordering|buy|purchase|checkout|reserve|reservation|book)\b/,
    /\b(messenger|facebook|fb|contact|message|dm|chat with|reach)\b/,
    /\bhow (can|do) i (order|buy|get|contact)\b/,
    /\bwhere (can|do) i (place|send|make) (an )?order\b/,
  ]);

  const storeHits = includesAny(text, [
    /\b(where|location|located|address|place|find you|directions|map|sagaba|santo domingo|nueva ecija)\b/,
    /\b(open|opening|close|closing|hours|time|schedule|operating)\b/,
    /\bare you open\b/,
  ]);

  const priceHits = includesAny(text, [
    /\b(how much|price|prices|pricing|cost|costs|magkano|rate|rates|php|pesos?)\b/,
  ]);

  const productHits = includesAny(text, [
    /\b(what cakes|what flavors|what kinds of cakes|cake flavors|cake selection|cake varieties|varieties|selection|menu|products)\b/,
    /\b(flavors|flavours)\b/,
    /\bwhat\b.*\b(offer|sell)\b/,
    /\b(tell me about|describe|details about|info about)\b.*\bcakes?\b/,
    /\bshow me your cakes\b/,
  ]);

  // Unverified / out-of-scope checks (e.g., discounts, delivery, unrelated food/trivia)
  const unverifiedBakeryHits = includesAny(text, [
    /\b(discount|discounts|promo|promos|promotion|voucher|sale|free delivery|delivery|deliver|shipping|cod|gcash|paymaya|payment|custom|customized|tier|size|sizes|kilo|inches|birthday message|candles)\b/,
  ]);

  const nonBakeryHits = includesAny(text, [
    /\b(pizza|burger|burgers|pasta|spaghetti|milk tea|milktea|coffee|bread|pandesal|donuts?|doughnut|ice cream|cupcake|cheesecake|matcha|tiramisu|brownies|cookies)\b/,
    /\b(weather|capital of|president|math|homework|essay|joke|sing|poem|code|python|javascript)\b/,
  ]);

  // Note: "cookies and cream" contains "cookies", so strip that false positive if Cookies and Cream Cake matched!
  const hasCookiesAndCream = extractedFlavors.some((f) => f.id === 'cookies-and-cream');
  const effectiveNonBakeryHits = hasCookiesAndCream
    ? nonBakeryHits.filter((h) => !h.includes('cookies'))
    : nonBakeryHits;

  if (effectiveNonBakeryHits.length > 0 && extractedFlavors.length === 0) {
    return {
      category: 'OUT_OF_SCOPE',
      confidence: 0.9,
      extractedFlavors: [],
      reply:
        "I’m only able to assist with verified details for Mira’s Cake! Right now, our verified menu includes Chocolate, Mouthwatering Cakes, Strawberry, Vanilla, Red Velvet, Ube, Mango, Cookies and Cream, Caramel, Black Forest, and Mocha Cake. I can help you with cake flavors, prices, our store location and hours, ordering via Facebook Messenger, or availability guidance.",
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'OUT_OF_SCOPE',
        lastFlavorId: null,
      },
      matchedSignals: effectiveNonBakeryHits,
    };
  }

  // 1. Handle pure greeting or greeting + no specific inquiry
  const hasAnyDomainSignal =
    availabilityHits.length > 0 ||
    orderingHits.length > 0 ||
    storeHits.length > 0 ||
    priceHits.length > 0 ||
    productHits.length > 0 ||
    extractedFlavors.length > 0 ||
    unverifiedBakeryHits.length > 0 ||
    effectiveNonBakeryHits.length > 0;

  if (greetingHits.length > 0 && !hasAnyDomainSignal) {
    return {
      category: 'GREETING',
      confidence: 0.96,
      extractedFlavors: [],
      reply:
        "Hello! Welcome to Mira’s Cake — I’m CakeSis, your Digital Sis ready to assist! You can ask me about our 11 cake varieties, cake prices, our store location and hours in Sagaba, Santo Domingo, Nueva Ecija, or how to place an order through Facebook Messenger.",
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'GREETING',
        lastFlavorId: null,
      },
      matchedSignals: greetingHits,
    };
  }

  if (thanksHits.length > 0 && !hasAnyDomainSignal) {
    return {
      category: 'THANKS_GOODBYE',
      confidence: 0.95,
      extractedFlavors: [],
      reply:
        "You’re very welcome! If you’re ready to confirm stock or place an order, just message Mira’s Cake on Facebook Messenger. Feel free to ask me anytime if you have more questions!",
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'THANKS_GOODBYE',
        lastFlavorId: null,
      },
      matchedSignals: thanksHits,
    };
  }

  // 2. Follow-up resolution: if user only typed a flavor name (or "how about <flavor>" / "and <flavor>?")
  const isShortFlavorFollowUp =
    extractedFlavors.length > 0 &&
    availabilityHits.length === 0 &&
    orderingHits.length === 0 &&
    storeHits.length === 0 &&
    productHits.length === 0;

  if (
    isShortFlavorFollowUp &&
    (context.awaitingFlavorFor === 'PRICE_INQUIRY' ||
      context.awaitingFlavorFor === 'PRODUCT_INQUIRY' ||
      (!externalPrediction && priceHits.length > 0) ||
      text.split(' ').length <= 5)
  ) {
    const reply = buildFlavorPriceReply(extractedFlavors);
    return {
      category: 'PRICE_INQUIRY',
      confidence: 0.94,
      extractedFlavors,
      reply,
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'PRICE_INQUIRY',
        lastFlavorId: extractedFlavors[0]?.id ?? null,
      },
      matchedSignals: [...priceHits, ...extractedFlavors.map((f) => f.name)],
      classificationSource: 'local',
    };
  }

  // 3. Score the 5 core inquiry categories
  const scores: Record<
    'PRODUCT_INQUIRY' | 'PRICE_INQUIRY' | 'STORE_INFORMATION' | 'ORDERING_INQUIRY' | 'PRODUCT_AVAILABILITY',
    number
  > = {
    PRODUCT_INQUIRY: 0,
    PRICE_INQUIRY: 0,
    STORE_INFORMATION: 0,
    ORDERING_INQUIRY: 0,
    PRODUCT_AVAILABILITY: 0,
  };

  scores.PRODUCT_AVAILABILITY += availabilityHits.length * 3.2;
  // Specific boost for "Is <flavor> available" or "Do you have <flavor> today?" or "Can I order <flavor> today?"
  if (availabilityHits.length > 0 && extractedFlavors.length > 0) {
    scores.PRODUCT_AVAILABILITY += 2.0;
  }
  if (/\bcan i (order|buy)\b.*\btoday\b/.test(text) || /\bdo you have\b.*\btoday\b/.test(text)) {
    scores.PRODUCT_AVAILABILITY += 3.5;
  }

  scores.ORDERING_INQUIRY += orderingHits.length * 2.5;
  // Avoid letting "Can I order Red Velvet Cake today?" get stolen by ORDERING_INQUIRY
  if (/\btoday\b/.test(text) && extractedFlavors.length > 0 && /\bcan i (order|buy|get)\b/.test(text)) {
    scores.ORDERING_INQUIRY -= 2.0;
  }

  scores.STORE_INFORMATION += storeHits.length * 2.6;
  // "What time do you open?" or "Where is Mira's Cake located?"
  if (/\b(where|located|address|open|hours|time)\b/.test(text)) {
    scores.STORE_INFORMATION += 1.5;
  }
  // Do not confuse "Is Chocolate Cake available today?" with STORE_INFORMATION
  if (extractedFlavors.length > 0 && availabilityHits.length > 0 && !/\b(where|location|address|hours|time do you open)\b/.test(text)) {
    scores.STORE_INFORMATION -= 2.0;
  }

  scores.PRICE_INQUIRY += priceHits.length * 2.8;
  if (priceHits.length > 0 && extractedFlavors.length > 0) {
    scores.PRICE_INQUIRY += 2.0;
  }

  scores.PRODUCT_INQUIRY += productHits.length * 2.6;
  if (/\b(what|which)\b.*\b(cakes|flavors|varieties|products)\b/.test(text) && priceHits.length === 0 && availabilityHits.length === 0) {
    scores.PRODUCT_INQUIRY += 2.0;
  }

  // Pick highest scoring category
  const ranked = (
    Object.entries(scores) as Array<
      ['PRODUCT_INQUIRY' | 'PRICE_INQUIRY' | 'STORE_INFORMATION' | 'ORDERING_INQUIRY' | 'PRODUCT_AVAILABILITY', number]
    >
  ).sort((a, b) => b[1] - a[1]);

  const [topCategory, topScore] = ranked[0];

  // Handle non-bakery / unverified topics when no strong core category matched (or explicit non-bakery food/discount)
  if (effectiveNonBakeryHits.length > 0 && topScore < 2.5) {
    return {
      category: 'OUT_OF_SCOPE',
      confidence: 0.85,
      extractedFlavors: [],
      reply:
        "I’m only able to assist with verified details for Mira’s Cake! Right now, our verified menu includes Chocolate, Mouthwatering Cakes, Strawberry, Vanilla, Red Velvet, Ube, Mango, Cookies and Cream, Caramel, Black Forest, and Mocha Cake. I can help you with cake flavors, prices, our store location and hours, ordering via Facebook Messenger, or availability guidance.",
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'OUT_OF_SCOPE',
        lastFlavorId: null,
      },
      matchedSignals: effectiveNonBakeryHits,
    };
  }

  if (unverifiedBakeryHits.length > 0 && topScore < 2.6) {
    return {
      category: 'OUT_OF_SCOPE',
      confidence: 0.84,
      extractedFlavors,
      reply:
        "I don’t have verified information about discounts, promotions, delivery options, payment methods, or custom cake sizes. Please message Mira’s Cake directly through Facebook Messenger so the bakery can assist you with those details!",
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'OUT_OF_SCOPE',
        lastFlavorId: null,
      },
      matchedSignals: unverifiedBakeryHits,
    };
  }

  const useMl4kPrediction =
    Boolean(externalPrediction) &&
    externalPrediction!.confidence >= 0.55 &&
    (topScore <= 0 || externalPrediction!.confidence >= 0.65 || scores[externalPrediction!.label] > 0);

  const chosenCategory: CoreMl4kCategory = useMl4kPrediction
    ? externalPrediction!.label
    : topCategory;
  const chosenConfidence = useMl4kPrediction ? externalPrediction!.confidence : undefined;
  const classificationSource: 'ml4k' | 'local' = useMl4kPrediction ? 'ml4k' : 'local';

  if (topScore <= 0 && !useMl4kPrediction) {
    if (extractedFlavors.length > 0) {
      return {
        category: 'PRODUCT_INQUIRY',
        confidence: 0.85,
        extractedFlavors,
        reply: buildFlavorPriceReply(extractedFlavors),
        nextContext: {
          awaitingFlavorFor: null,
          unclearCount: 0,
          lastCategory: 'PRODUCT_INQUIRY',
          lastFlavorId: extractedFlavors[0].id,
        },
        matchedSignals: extractedFlavors.map((f) => f.name),
        classificationSource: 'local',
      };
    }

    const reply = UNCLEAR_RESPONSES[context.unclearCount % UNCLEAR_RESPONSES.length];
    return {
      category: 'UNCLEAR',
      confidence: 0.25,
      extractedFlavors: [],
      reply,
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: context.unclearCount + 1,
        lastCategory: 'UNCLEAR',
        lastFlavorId: null,
      },
      matchedSignals: [],
      classificationSource: 'local',
    };
  }

  // Generate natural conversational responses per category
  if (chosenCategory === 'PRODUCT_INQUIRY') {
    if (extractedFlavors.length > 0) {
      return {
        category: 'PRODUCT_INQUIRY',
        confidence: chosenConfidence ?? Math.min(0.98, 0.78 + topScore * 0.04),
        extractedFlavors,
        reply: buildFlavorPriceReply(extractedFlavors),
        nextContext: {
          awaitingFlavorFor: null,
          unclearCount: 0,
          lastCategory: 'PRODUCT_INQUIRY',
          lastFlavorId: extractedFlavors[0].id,
        },
        matchedSignals: [...productHits, ...extractedFlavors.map((f) => f.name)],
        classificationSource,
      };
    }

    return {
      category: 'PRODUCT_INQUIRY',
      confidence: chosenConfidence ?? Math.min(0.98, 0.72 + topScore * 0.05),
      extractedFlavors,
      reply:
        'We offer Chocolate, Mouthwatering Cakes, Strawberry, Vanilla, Red Velvet, Ube, Mango, Cookies and Cream, Caramel, Black Forest, and Mocha Cake! Which flavor would you like to know more about?',
      nextContext: {
        awaitingFlavorFor: 'PRODUCT_INQUIRY',
        unclearCount: 0,
        lastCategory: 'PRODUCT_INQUIRY',
        lastFlavorId: null,
      },
      matchedSignals: productHits,
      classificationSource,
    };
  }

  if (chosenCategory === 'PRICE_INQUIRY') {
    // 1. Specific flavor(s) mentioned
    if (extractedFlavors.length > 0) {
      return {
        category: 'PRICE_INQUIRY',
        confidence: chosenConfidence ?? Math.min(0.99, 0.78 + topScore * 0.04),
        extractedFlavors,
        reply: buildFlavorPriceReply(extractedFlavors),
        nextContext: {
          awaitingFlavorFor: null,
          unclearCount: 0,
          lastCategory: 'PRICE_INQUIRY',
          lastFlavorId: extractedFlavors[0].id,
        },
        matchedSignals: [...priceHits, ...extractedFlavors.map((f) => f.name)],
        classificationSource,
      };
    }

    // 2. Did the customer ask about a single unspecified flavor vs prices generally?
    const asksSingleUnspecifiedFlavor =
      /\b(a flavor|one flavor|that flavor|this flavor|specific flavor|the cake|a cake|one cake|each cake)\b/.test(text) &&
      !/\b(all|your cakes|cakes cost|prices|price list|menu)\b/.test(text);

    if (asksSingleUnspecifiedFlavor) {
      return {
        category: 'PRICE_INQUIRY',
        confidence: chosenConfidence ?? 0.85,
        extractedFlavors: [],
        reply:
          'Sure! Which cake flavor would you like to check the price for? We have Chocolate, Mouthwatering Cakes, Strawberry, Vanilla, Red Velvet, Ube, Mango, Cookies and Cream, Caramel, Black Forest, and Mocha Cake.',
        nextContext: {
          awaitingFlavorFor: 'PRICE_INQUIRY',
          unclearCount: 0,
          lastCategory: 'PRICE_INQUIRY',
          lastFlavorId: null,
        },
        matchedSignals: priceHits,
        classificationSource,
      };
    }

    // 3. General price inquiry -> show all 11 verified varieties & prices
    return {
      category: 'PRICE_INQUIRY',
      confidence: chosenConfidence ?? Math.min(0.96, 0.75 + topScore * 0.04),
      extractedFlavors: [],
      reply: `Here are the verified prices for all 11 Mira’s Cake varieties:\n\n${formatFullPriceList()}\n\nLet me know if you’d like to know how to place an order through Facebook Messenger!`,
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'PRICE_INQUIRY',
        lastFlavorId: null,
      },
      matchedSignals: priceHits,
      classificationSource,
    };
  }

  if (chosenCategory === 'STORE_INFORMATION') {
    const asksIfOpenNow = /\b(open today|open right now|open now|are you open)\b/.test(text);
    const asksLocation = /\b(where|location|located|address|place|find)\b/.test(text);
    const asksHours = /\b(time|open|close|hours|schedule|operating)\b/.test(text);

    let reply = `Mira’s Cake is located in ${BUSINESS_INFO.location}, and our operating hours are ${BUSINESS_INFO.operatingHours}.`;

    if (asksIfOpenNow) {
      reply = `Mira’s Cake is located in ${BUSINESS_INFO.shortLocation} and operates from ${BUSINESS_INFO.shortHours}. Since I don’t have real-time store status, please message Mira’s Cake through Facebook Messenger to confirm if the bakery is open today!`;
    } else if (asksLocation && !asksHours) {
      reply = `Mira’s Cake is located in ${BUSINESS_INFO.location}. Our operating hours are ${BUSINESS_INFO.operatingHours}.`;
    } else if (asksHours && !asksLocation) {
      reply = `Mira’s Cake is open from ${BUSINESS_INFO.operatingHours}. You can visit us in ${BUSINESS_INFO.shortLocation}!`;
    }

    return {
      category: 'STORE_INFORMATION',
      confidence: chosenConfidence ?? Math.min(0.97, 0.76 + topScore * 0.04),
      extractedFlavors,
      reply,
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'STORE_INFORMATION',
        lastFlavorId: null,
      },
      matchedSignals: storeHits,
      classificationSource,
    };
  }

  if (chosenCategory === 'ORDERING_INQUIRY') {
    const flavorNote =
      extractedFlavors.length > 0
        ? ` (${extractedFlavors.map((f) => `${f.name} is ${f.formattedPrice}`).join(', ')}.)`
        : '';

    return {
      category: 'ORDERING_INQUIRY',
      confidence: chosenConfidence ?? Math.min(0.97, 0.76 + topScore * 0.04),
      extractedFlavors,
      reply: `You can place your order by messaging Mira's Cake through Facebook Messenger. Please contact the bakery directly for order confirmation and other details.${flavorNote}`,
      nextContext: {
        awaitingFlavorFor: null,
        unclearCount: 0,
        lastCategory: 'ORDERING_INQUIRY',
        lastFlavorId: extractedFlavors[0]?.id ?? null,
      },
      matchedSignals: orderingHits,
      classificationSource,
    };
  }

  // PRODUCT_AVAILABILITY
  const specificCakeNote =
    extractedFlavors.length === 1
      ? ` I can share that ${extractedFlavors[0].name} is ${extractedFlavors[0].formattedPrice}, and the bakery can confirm today's stock directly.`
      : '';

  return {
    category: 'PRODUCT_AVAILABILITY',
    confidence: chosenConfidence ?? Math.min(0.97, 0.76 + topScore * 0.04),
    extractedFlavors,
    reply: `Please message Mira's Cake through Facebook Messenger to confirm the current availability of your preferred cake.${specificCakeNote}`,
    nextContext: {
      awaitingFlavorFor: null,
      unclearCount: 0,
      lastCategory: 'PRODUCT_AVAILABILITY',
      lastFlavorId: extractedFlavors[0]?.id ?? null,
    },
    matchedSignals: availabilityHits,
    classificationSource,
  };
}

function buildFlavorPriceReply(flavors: CakeProduct[]): string {
  if (flavors.length === 1) {
    const cake = flavors[0];
    return `${cake.name} is ${cake.formattedPrice} — ${cake.description.charAt(0).toLowerCase()}${cake.description.slice(1)} Would you like to check another flavor or learn how to order via Facebook Messenger?`;
  }

  const lines = flavors
    .map((cake) => `• ${cake.name} – ${cake.formattedPrice} (${cake.description})`)
    .join('\n');
  return `Here are the details for those flavors:\n\n${lines}\n\nWould you like to check another flavor or see how to order through Facebook Messenger?`;
}
