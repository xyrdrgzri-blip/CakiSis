import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLASSROOM_TEST_CASES,
  VERIFIED_CAKES,
} from './knowledgeBase';
import {
  INITIAL_CONVERSATION_CONTEXT,
  processCustomerMessage,
} from './engine';

test('all 10 classroom test cases classify accurately and return verified content', () => {
  for (const tc of CLASSROOM_TEST_CASES) {
    const result = processCustomerMessage(tc.question, INITIAL_CONVERSATION_CONTEXT);
    assert.equal(
      result.category,
      tc.expectedCategory,
      `Expected category ${tc.expectedCategory} for "${tc.question}", got ${result.category}`,
    );
    if (tc.expectedFlavorId) {
      assert.equal(
        result.extractedFlavors[0]?.id,
        tc.expectedFlavorId,
        `Expected flavor ${tc.expectedFlavorId} for "${tc.question}"`,
      );
    }
    assert.ok(
      result.reply.includes(tc.expectedSnippet),
      `Expected reply for "${tc.question}" to include "${tc.expectedSnippet}". Got: ${result.reply}`,
    );
  }
});

test('all 11 verified cake varieties resolve to their exact prices', () => {
  assert.equal(VERIFIED_CAKES.length, 11);
  for (const cake of VERIFIED_CAKES) {
    const result = processCustomerMessage(`How much is ${cake.name}?`);
    assert.equal(result.category, 'PRICE_INQUIRY');
    assert.equal(result.extractedFlavors[0]?.id, cake.id);
    assert.ok(
      result.reply.includes(cake.formattedPrice),
      `Expected ${cake.name} reply to contain ${cake.formattedPrice}`,
    );
  }
});

test('general price inquiry lists all 11 cakes and prices', () => {
  const result = processCustomerMessage('How much do your cakes cost?');
  assert.equal(result.category, 'PRICE_INQUIRY');
  for (const cake of VERIFIED_CAKES) {
    assert.ok(result.reply.includes(cake.name), `Missing ${cake.name}`);
    assert.ok(result.reply.includes(cake.formattedPrice), `Missing ${cake.formattedPrice}`);
  }
});

test('unspecified single-flavor price question prompts for flavor and resolves on follow-up', () => {
  const step1 = processCustomerMessage('What is the price of a flavor?');
  assert.equal(step1.category, 'PRICE_INQUIRY');
  assert.equal(step1.nextContext.awaitingFlavorFor, 'PRICE_INQUIRY');

  const step2 = processCustomerMessage('Ube', step1.nextContext);
  assert.equal(step2.category, 'PRICE_INQUIRY');
  assert.equal(step2.extractedFlavors[0]?.id, 'ube');
  assert.ok(step2.reply.includes('₱125'));
});

test('PRODUCT_AVAILABILITY handles "Can I order Red Velvet Cake today?" without inventing live stock', () => {
  const result = processCustomerMessage('Can I order Red Velvet Cake today?');
  assert.equal(result.category, 'PRODUCT_AVAILABILITY');
  assert.ok(result.reply.includes('Facebook Messenger'));
  assert.ok(!/in stock right now|we have it in stock/i.test(result.reply));
});

test('STORE_INFORMATION never claims bakery is currently open in real time', () => {
  const result = processCustomerMessage('Are you open today?');
  assert.equal(result.category, 'STORE_INFORMATION');
  assert.ok(result.reply.includes('7:00 AM–8:00 PM') || result.reply.includes('7:00 AM to 8:00 PM'));
  assert.ok(result.reply.includes('Facebook Messenger'));
  assert.ok(!/yes, we are open/i.test(result.reply));
});

test('non-bakery and unverified promo questions are politely handled without hallucinating', () => {
  const pizza = processCustomerMessage('Do you sell pizza and burgers?');
  assert.equal(pizza.category, 'OUT_OF_SCOPE');
  assert.ok(pizza.reply.includes('Mira’s Cake'));

  const promo = processCustomerMessage('Do you have any discounts or free delivery?');
  assert.equal(promo.category, 'OUT_OF_SCOPE');
  assert.ok(promo.reply.includes('Facebook Messenger'));
});

test('customer-facing replies never leak internal category labels', () => {
  const samples = [
    'What cakes do you offer?',
    'How much is Chocolate Cake?',
    "Where is Mira's Cake located?",
    'How can I order?',
    'Is Mango Cake available?',
    'Hello!',
  ];
  const bannedLabels = [
    'PRODUCT_INQUIRY',
    'PRICE_INQUIRY',
    'STORE_INFORMATION',
    'ORDERING_INQUIRY',
    'PRODUCT_AVAILABILITY',
  ];

  for (const sample of samples) {
    const result = processCustomerMessage(sample);
    for (const label of bannedLabels) {
      assert.ok(!result.reply.includes(label), `Reply leaked internal label ${label}`);
    }
  }
});

test('specific flavor queries include verified menu descriptions including Mouthwatering Cakes', () => {
  const redVelvet = processCustomerMessage('Tell me about Red Velvet Cake');
  assert.equal(redVelvet.category, 'PRODUCT_INQUIRY');
  assert.ok(redVelvet.reply.includes('₱115'));
  assert.ok(redVelvet.reply.toLowerCase().includes('cream cheese frosting'));

  const mouthwatering = processCustomerMessage('How much is Mouthwatering Cakes?');
  assert.equal(mouthwatering.category, 'PRICE_INQUIRY');
  assert.ok(mouthwatering.reply.includes('₱110'));
  assert.ok(mouthwatering.reply.toLowerCase().includes('carrot & lemon cakes'));
});

test('external ML4K prediction routes verified response while local guardrails still protect greetings and out-of-scope', () => {
  const ml4kResult = processCustomerMessage(
    'Do you deliver cakes or have prices for Ube?',
    INITIAL_CONVERSATION_CONTEXT,
    { label: 'PRICE_INQUIRY', confidence: 0.91 },
  );
  assert.equal(ml4kResult.category, 'PRICE_INQUIRY');
  assert.equal(ml4kResult.classificationSource, 'ml4k');
  assert.ok(ml4kResult.reply.includes('₱125'));

  const greetingGuardrail = processCustomerMessage(
    'Hello!',
    INITIAL_CONVERSATION_CONTEXT,
    { label: 'PRODUCT_INQUIRY', confidence: 0.88 },
  );
  assert.equal(greetingGuardrail.category, 'GREETING');
});
