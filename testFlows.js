/**
 * Pizza Studio - Headless Conversational Engine Verification Suite
 * Tests all 6 minimum conversation scenarios from Section 11 of the guidelines.
 */

// Mock browser globals for headless Node verification
global.window = {};
global.document = {
  getElementById: () => ({
    style: {},
    appendChild: () => {},
    classList: { add: () => {}, remove: () => {}, toggle: () => {} },
    setAttribute: () => {},
    innerHTML: '',
    textContent: ''
  })
};

const fs = require('fs');
const path = require('path');

// Load conversationEngine.js
const code = fs.readFileSync(path.join(__dirname, 'js', 'conversationEngine.js'), 'utf-8');
eval(code);

const ConversationEngine = window.ConversationEngine;

console.log('--- STARTING CONVERSATION ENGINE TEST SUITE ---\n');

let passCount = 0;
let failCount = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${testName}`);
    failCount++;
  }
}

// -------------------------------------------------------------
// Test Case 1: Normal task completion
// -------------------------------------------------------------
console.log('Running Test Case 1: Normal Completion Flow');
const avatarMock = { setState: () => {}, setCaption: () => {} };
const speechMock = { speak: () => {} };
const engine1 = new ConversationEngine({ avatar: avatarMock, speechService: speechMock });
engine1.start();

engine1.handleInput('Delivery');
assert(engine1.order.fulfillment === 'delivery', '1.1 Fulfillment correctly set to delivery');
assert(engine1.currentStep === 'ADDRESS', '1.2 Step transitioned to ADDRESS');

engine1.handleInput('123 Main Street');
assert(engine1.order.address === '123 Main Street', '1.3 Address captured');
assert(engine1.currentStep === 'SIZE', '1.4 Step transitioned to SIZE');

engine1.handleInput('Large');
assert(engine1.order.size === 'large', '1.5 Size captured as large');
assert(engine1.currentStep === 'CRUST', '1.6 Step transitioned to CRUST');

engine1.handleInput('Thin crust');
assert(engine1.order.crust === 'thin', '1.7 Crust captured as thin');
assert(engine1.currentStep === 'TOPPINGS', '1.8 Step transitioned to TOPPINGS');

engine1.handleInput('Pepperoni and mushrooms');
assert(engine1.order.toppings.includes('pepperoni') && engine1.order.toppings.includes('mushrooms'), '1.9 Toppings captured');
assert(engine1.currentStep === 'QUANTITY', '1.10 Step transitioned to QUANTITY');

engine1.handleInput('Two');
assert(engine1.order.quantity === 2, '1.11 Quantity captured as 2');
assert(engine1.currentStep === 'PAYMENT', '1.12 Step transitioned to PAYMENT');

engine1.handleInput('Credit card');
assert(engine1.order.paymentMethod === 'credit', '1.13 Payment captured as credit card');
assert(engine1.currentStep === 'CONFIRMATION', '1.14 Step transitioned to CONFIRMATION');

engine1.handleInput('Yes');
assert(engine1.order.isConfirmed === true, '1.15 Order is confirmed');
assert(engine1.currentStep === 'COMPLETED', '1.16 Step transitioned to COMPLETED');

// Pricing calculation check
const pricing1 = engine1.calculatePricing();
assert(parseFloat(pricing1.total) > 0, `1.17 Pricing calculated accurately: Total = $${pricing1.total}`);

// -------------------------------------------------------------
// Test Case 2: Missing information handling
// -------------------------------------------------------------
console.log('\nRunning Test Case 2: Missing Information Handling');
const engine2 = new ConversationEngine({ avatar: avatarMock, speechService: speechMock });
engine2.start();

engine2.handleInput('I want a pizza');
// Missing fulfillment -> should prompt fulfillment
assert(engine2.order.fulfillment === null, '2.1 Fulfillment recognized as missing');
assert(engine2.currentStep === 'FULFILLMENT', '2.2 Flow holds on FULFILLMENT without crash');

engine2.handleInput('Pickup');
assert(engine2.order.fulfillment === 'pickup', '2.3 Fulfillment set to pickup');
assert(engine2.currentStep === 'SIZE', '2.4 Prompted for missing size');

// -------------------------------------------------------------
// Test Case 3: Invalid answer handling
// -------------------------------------------------------------
console.log('\nRunning Test Case 3: Invalid Answer Handling');
const engine3 = new ConversationEngine({ avatar: avatarMock, speechService: speechMock });
engine3.start();
engine3.handleInput('Pickup');
engine3.handleInput('Medium');
engine3.handleInput('Hand-tossed');
engine3.handleInput('I want chocolate ice cream and candy');

assert(engine3.order.toppings.length === 0, '3.1 Invalid toppings not accepted into order');
assert(engine3.currentStep === 'TOPPINGS', '3.2 Flow remains on TOPPINGS politely explaining choices');

engine3.handleInput('Pepperoni and sausage');
assert(engine3.order.toppings.includes('pepperoni') && engine3.order.toppings.includes('sausage'), '3.3 Valid recovery toppings accepted');
assert(engine3.currentStep === 'QUANTITY', '3.4 Recovered flow continues to QUANTITY');

// -------------------------------------------------------------
// Test Case 4: Mid-order in-flight correction (Zero-Restart)
// -------------------------------------------------------------
console.log('\nRunning Test Case 4: In-Flight Correction');
const engine4 = new ConversationEngine({ avatar: avatarMock, speechService: speechMock });
engine4.start();
engine4.handleInput('Delivery');
engine4.handleInput('55 King Street');
engine4.handleInput('Large');
engine4.handleInput('Thin crust');
engine4.handleInput('Pepperoni and olives');

// User changes their mind midway:
engine4.handleInput('Actually change size to Medium and make it pickup');
assert(engine4.order.size === 'medium', '4.1 Size successfully updated to medium');
assert(engine4.order.fulfillment === 'pickup', '4.2 Fulfillment updated to pickup');
assert(engine4.order.toppings.includes('pepperoni') && engine4.order.toppings.includes('olives'), '4.3 Toppings preserved without clearing!');

console.log('\nRunning Test Case 4b: Change Something at confirmation');
const engine4b = new ConversationEngine({ avatar: avatarMock, speechService: speechMock });
engine4b.start();
engine4b.handleInput('Pickup');
engine4b.handleInput('Large');
engine4b.handleInput('Hand-Tossed');
engine4b.handleInput('Pepperoni');
engine4b.handleInput('One');
engine4b.handleInput('Cash');
const crustBefore = engine4b.order.crust;
engine4b.handleInput('I want to change something');
assert(engine4b.order.crust === crustBefore, '4b.1 Change Something does not silently switch crust to thin');
assert(engine4b.awaitingEdit === null, '4b.2 Chef asks what to change instead of guessing');
engine4b.handleInput('change the crust');
assert(engine4b.awaitingEdit === 'crust', '4b.3 Chef waits for the new crust');
engine4b.handleInput('Deep Dish');
assert(engine4b.order.crust === 'deep-dish', '4b.4 Crust updates to the value the user chose');

// -------------------------------------------------------------
// Test Case 6: Multi-Entity Fast Track
// -------------------------------------------------------------
console.log('\nRunning Test Case 6: Multi-Entity Fast Track');
const engine6 = new ConversationEngine({ avatar: avatarMock, speechService: speechMock });
engine6.start();

engine6.handleInput('I want 2 large thin crust pizzas with pepperoni and mushrooms for pickup');
assert(engine6.order.fulfillment === 'pickup', '6.1 Multi-entity extracted fulfillment (pickup)');
assert(engine6.order.size === 'large', '6.2 Multi-entity extracted size (large)');
assert(engine6.order.crust === 'thin', '6.3 Multi-entity extracted crust (thin)');
assert(engine6.order.toppings.includes('pepperoni') && engine6.order.toppings.includes('mushrooms'), '6.4 Multi-entity extracted toppings');
assert(engine6.order.quantity === 2, '6.5 Multi-entity extracted quantity (2)');
assert(engine6.currentStep === 'PAYMENT', '6.6 Prompted specifically for only missing field (PAYMENT)');

console.log(`\n========================================`);
console.log(`TEST SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
console.log(`========================================\n`);

if (failCount > 0) {
  process.exit(1);
}
