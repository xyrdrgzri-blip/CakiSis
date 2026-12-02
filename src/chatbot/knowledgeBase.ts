export interface CakeProduct {
  id: string;
  name: string;
  price: number;
  formattedPrice: string;
  description: string;
  imagePath: string;
  aliases: string[];
  accentHex: string;
}

export type InquiryCategory =
  | 'PRODUCT_INQUIRY'
  | 'PRICE_INQUIRY'
  | 'STORE_INFORMATION'
  | 'ORDERING_INQUIRY'
  | 'PRODUCT_AVAILABILITY'
  | 'GREETING'
  | 'THANKS_GOODBYE'
  | 'OUT_OF_SCOPE'
  | 'UNCLEAR';

export const BUSINESS_INFO = {
  chatbotName: 'CakeSis',
  tagline: 'Your Digital Sis, Ready to Assist!',
  businessName: "Mira’s Cake",
  location: 'Sagaba, Santo Domingo, Nueva Ecija, Philippines',
  shortLocation: 'Sagaba, Santo Domingo, Nueva Ecija',
  operatingHours: '7:00 AM to 8:00 PM',
  shortHours: '7:00 AM–8:00 PM',
  orderingMethod: 'Facebook Messenger',
} as const;

export const VERIFIED_CAKES: CakeProduct[] = [
  {
    id: 'chocolate',
    name: 'Chocolate Cake',
    price: 120,
    formattedPrice: '₱120',
    description: 'Rich and moist chocolate flavor.',
    imagePath: '/assets/cakes/chocolate.jpg',
    aliases: ['chocolate', 'choco', 'choclate', 'chocolat'],
    accentHex: '#6F4332',
  },
  {
    id: 'mouthwatering-cakes',
    name: 'Mouthwatering Cakes',
    price: 110,
    formattedPrice: '₱110',
    description: 'Chocolate, red velvet, carrot & lemon cakes.',
    imagePath: '/assets/cakes/mouthwatering-cakes.jpg',
    aliases: ['mouthwatering cakes', 'mouthwatering cake', 'mouthwatering', 'mouth watering'],
    accentHex: '#7D4E3D',
  },
  {
    id: 'strawberry',
    name: 'Strawberry Cake',
    price: 100,
    formattedPrice: '₱100',
    description: 'Sweet and fruity strawberry flavor.',
    imagePath: '/assets/cakes/strawberry.jpg',
    aliases: ['strawberry', 'strawbery', 'strawberries'],
    accentHex: '#D86C82',
  },
  {
    id: 'vanilla',
    name: 'Vanilla Cake',
    price: 130,
    formattedPrice: '₱130',
    description: 'Soft and creamy classic flavor.',
    imagePath: '/assets/cakes/vanilla.jpg',
    aliases: ['vanilla', 'vanila'],
    accentHex: '#C99E67',
  },
  {
    id: 'red-velvet',
    name: 'Red Velvet Cake',
    price: 115,
    formattedPrice: '₱115',
    description: 'Smooth cake with cream cheese frosting.',
    imagePath: '/assets/cakes/red-velvet.jpg',
    aliases: ['red velvet', 'redvelvet', 'velvet'],
    accentHex: '#A63A48',
  },
  {
    id: 'ube',
    name: 'Ube Cake',
    price: 125,
    formattedPrice: '₱125',
    description: 'Delicious Filipino-inspired ube flavor.',
    imagePath: '/assets/cakes/ube.jpg',
    aliases: ['ube', 'purple yam'],
    accentHex: '#7A5496',
  },
  {
    id: 'mango',
    name: 'Mango Cake',
    price: 130,
    formattedPrice: '₱130',
    description: 'Light and fruity mango flavor.',
    imagePath: '/assets/cakes/mango.jpg',
    aliases: ['mango', 'manggo'],
    accentHex: '#D89634',
  },
  {
    id: 'cookies-and-cream',
    name: 'Cookies and Cream Cake',
    price: 110,
    formattedPrice: '₱110',
    description: 'Creamy cake with cookie pieces.',
    imagePath: '/assets/cakes/cookies-and-cream.jpg',
    aliases: [
      'cookies and cream',
      'cookies & cream',
      'cookies n cream',
      'cookie and cream',
      'cookie cream',
      'cookies cream',
    ],
    accentHex: '#4E433F',
  },
  {
    id: 'caramel',
    name: 'Caramel Cake',
    price: 120,
    formattedPrice: '₱120',
    description: 'Sweet cake with rich caramel flavor.',
    imagePath: '/assets/cakes/caramel.jpg',
    aliases: ['caramel', 'yema caramel', 'caramell'],
    accentHex: '#B6763A',
  },
  {
    id: 'black-forest',
    name: 'Black Forest Cake',
    price: 145,
    formattedPrice: '₱145',
    description: 'Chocolate, cream, and cherry combination.',
    imagePath: '/assets/cakes/black-forest.jpg',
    aliases: ['black forest', 'blackforest'],
    accentHex: '#4A2B29',
  },
  {
    id: 'mocha',
    name: 'Mocha Cake',
    price: 110,
    formattedPrice: '₱110',
    description: 'Soft and creamy classic flavor.',
    imagePath: '/assets/cakes/mocha.jpg',
    aliases: ['mocha', 'moca', 'mokka'],
    accentHex: '#7A5645',
  },
];

export interface SuggestedQuestion {
  id: string;
  label: string;
  prompt: string;
  expectedCategory: InquiryCategory;
}

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'flavors',
    label: 'View Cake Flavors',
    prompt: 'What cakes do you offer?',
    expectedCategory: 'PRODUCT_INQUIRY',
  },
  {
    id: 'prices',
    label: 'Check Cake Prices',
    prompt: 'How much do your cakes cost?',
    expectedCategory: 'PRICE_INQUIRY',
  },
  {
    id: 'location-hours',
    label: 'Store Location and Hours',
    prompt: "Where is Mira's Cake located and what are your operating hours?",
    expectedCategory: 'STORE_INFORMATION',
  },
  {
    id: 'order',
    label: 'How to Order',
    prompt: 'How can I order?',
    expectedCategory: 'ORDERING_INQUIRY',
  },
  {
    id: 'availability',
    label: 'Cake Availability',
    prompt: 'What cakes are available right now?',
    expectedCategory: 'PRODUCT_AVAILABILITY',
  },
];

export interface ClassroomTestCase {
  id: number;
  question: string;
  expectedCategory: InquiryCategory;
  expectedFlavorId?: string;
  expectedSnippet: string;
}

export const CLASSROOM_TEST_CASES: ClassroomTestCase[] = [
  {
    id: 1,
    question: 'What cakes do you offer?',
    expectedCategory: 'PRODUCT_INQUIRY',
    expectedSnippet: 'Chocolate, Mouthwatering Cakes, Strawberry, Vanilla, Red Velvet, Ube, Mango',
  },
  {
    id: 2,
    question: 'How much is Strawberry Cake?',
    expectedCategory: 'PRICE_INQUIRY',
    expectedFlavorId: 'strawberry',
    expectedSnippet: '₱100',
  },
  {
    id: 3,
    question: 'What is the price of Black Forest Cake?',
    expectedCategory: 'PRICE_INQUIRY',
    expectedFlavorId: 'black-forest',
    expectedSnippet: '₱145',
  },
  {
    id: 4,
    question: "Where is Mira's Cake located?",
    expectedCategory: 'STORE_INFORMATION',
    expectedSnippet: 'Sagaba, Santo Domingo, Nueva Ecija',
  },
  {
    id: 5,
    question: 'What time do you open?',
    expectedCategory: 'STORE_INFORMATION',
    expectedSnippet: '7:00 AM to 8:00 PM',
  },
  {
    id: 6,
    question: 'How can I order?',
    expectedCategory: 'ORDERING_INQUIRY',
    expectedSnippet: 'Facebook Messenger',
  },
  {
    id: 7,
    question: 'Is Chocolate Cake available today?',
    expectedCategory: 'PRODUCT_AVAILABILITY',
    expectedFlavorId: 'chocolate',
    expectedSnippet: 'Facebook Messenger',
  },
  {
    id: 8,
    question: 'What flavors do you have?',
    expectedCategory: 'PRODUCT_INQUIRY',
    expectedSnippet: 'Which flavor would you like to know more about?',
  },
  {
    id: 9,
    question: 'Can I know the price of Mango Cake?',
    expectedCategory: 'PRICE_INQUIRY',
    expectedFlavorId: 'mango',
    expectedSnippet: '₱130',
  },
  {
    id: 10,
    question: 'Hello!',
    expectedCategory: 'GREETING',
    expectedSnippet: 'CakeSis',
  },
];

export const ML4K_TRAINING_DATASET: Record<
  'PRODUCT_INQUIRY' | 'PRICE_INQUIRY' | 'STORE_INFORMATION' | 'ORDERING_INQUIRY' | 'PRODUCT_AVAILABILITY',
  string[]
> = {
  PRODUCT_INQUIRY: [
    'What cakes do you offer?',
    'What are your cake flavors?',
    'What kinds of cakes do you sell?',
    'Can you show me your cake selection?',
    'What products do you have?',
    'Tell me about your cakes.',
    'What flavors do you have?',
    'Show me your menu of cakes.',
  ],
  PRICE_INQUIRY: [
    'How much is Strawberry Cake?',
    'What is the price of Chocolate Cake?',
    'How much do your cakes cost?',
    'How much is Red Velvet Cake?',
    'Can I know the price of Ube Cake?',
    'What is the price of Black Forest Cake?',
    'Can I know the price of Mango Cake?',
    'Check cake prices',
  ],
  STORE_INFORMATION: [
    "Where is Mira's Cake located?",
    'What is your address?',
    'What time do you open?',
    'What are your operating hours?',
    'Are you open today?',
    'Where can I find your bakery?',
    'What time do you close?',
    'Store location and hours',
  ],
  ORDERING_INQUIRY: [
    'How can I order?',
    'Where can I place an order?',
    'How do I buy a cake?',
    'Can I order through Messenger?',
    "How can I contact Mira's Cake?",
    'How do I reserve a cake?',
    'Where should I message to order?',
    'How to order',
  ],
  PRODUCT_AVAILABILITY: [
    'Is Chocolate Cake available?',
    'Do you have Strawberry Cake today?',
    'Is Mango Cake still available?',
    'Can I order Red Velvet Cake today?',
    'What cakes are available right now?',
    'Is Chocolate Cake available today?',
    'Do you still have Ube Cake in stock?',
    'Cake availability',
  ],
};
