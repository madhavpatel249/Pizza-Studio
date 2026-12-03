/**
 * Pizza Studio - Automated & Guided Conversation Test Runner
 */

class RubricTestRunner {
  constructor(engine) {
    this.engine = engine;
    this.isRunning = false;
    this.pace = 3.5;
    this.testCases = [
      {
        id: 'test-normal',
        title: 'Test Case 1: Normal Task Completion',
        tag: '',
        desc: 'Verifies the complete standard path: Delivery, Large, Pepperoni & Mushrooms, 2 pizzas, 123 Main St, Credit Card, and final confirmation.',
        steps: [
          { input: 'Delivery', delay: 1200 },
          { input: '123 Main Street', delay: 1400 },
          { input: 'Large', delay: 1400 },
          { input: 'Thin Crust', delay: 1400 },
          { input: 'Pepperoni and mushrooms', delay: 1600 },
          { input: 'Two', delay: 1400 },
          { input: 'Credit card', delay: 1400 },
          { input: 'Yes', delay: 1500 }
        ]
      },
      {
        id: 'test-missing',
        title: 'Test Case 2: Missing Information Handling',
        tag: 'Error Recovery',
        desc: 'Tests what happens when user gives partial answers. The avatar detects missing fields without restarting and prompts specifically for the missing item.',
        steps: [
          { input: 'I want a pizza', delay: 1400 }, // missing pickup/delivery
          { input: 'Delivery', delay: 1400 },
          { input: '2000 Simcoe Street North', delay: 1500 },
          { input: 'Large', delay: 1400 },
          { input: 'Hand-tossed', delay: 1400 },
          { input: 'Just cheese', delay: 1400 },
          { input: 'One', delay: 1400 },
          { input: 'Debit', delay: 1400 },
          { input: 'Yes, that looks great', delay: 1500 }
        ]
      },
      {
        id: 'test-invalid',
        title: 'Test Case 3: Invalid Answer Handling',
        tag: 'Graceful Degradation',
        desc: 'User gives an unsupported topping ("Chocolate and Ice Cream"). Avatar shows confused state, politely rejects, and lists supported toppings.',
        steps: [
          { input: 'Pickup', delay: 1300 },
          { input: 'Medium', delay: 1300 },
          { input: 'Deep Dish', delay: 1400 },
          { input: 'I want chocolate and ice cream toppings', delay: 1800 }, // Invalid!
          { input: 'Pepperoni and onions', delay: 1600 }, // Recovery
          { input: 'One', delay: 1300 },
          { input: 'Apple Pay', delay: 1400 },
          { input: 'Yes', delay: 1500 }
        ]
      },
      {
        id: 'test-correction',
        title: 'Test Case 4: Mid-Flight Correction',
        tag: 'User Control',
        desc: 'User changes their mind midway ("Actually change size to Medium instead of Large and make it pickup"). Avatar updates state without restarting.',
        steps: [
          { input: 'Delivery', delay: 1300 },
          { input: '55 University Ave', delay: 1400 },
          { input: 'Large', delay: 1400 },
          { input: 'Thin crust', delay: 1400 },
          { input: 'Pepperoni', delay: 1400 },
          { input: 'Actually, change size to Medium and make it pickup', delay: 2000 }, // In-flight correction!
          { input: 'One', delay: 1400 },
          { input: 'Debit', delay: 1400 },
          { input: 'Yes', delay: 1500 }
        ]
      },
      {
        id: 'test-voice-recovery',
        title: 'Test Case 5: Speech Recognition Fallback',
        tag: 'Voice Interaction',
        desc: 'Simulates a garbled / misheard voice input. System displays what was heard, explains ambiguity, and allows one-click text/speech recovery.',
        steps: [
          { input: 'Pickup', delay: 1200 },
          { input: 'X-Large', delay: 1300 },
          { input: 'Hand-tossed', delay: 1300 },
          { input: 'Blah blah mumbled words 12345', delay: 1800 }, // Misheard / garbled voice
          { input: 'Sausage and green peppers', delay: 1600 }, // Fallback recovery
          { input: 'Two', delay: 1400 },
          { input: 'Cash', delay: 1400 },
          { input: 'Yes', delay: 1500 }
        ]
      },
      {
        id: 'test-multientity',
        title: 'Test Case 6: Multi-Entity Fast Track',
        tag: 'Advanced Conversational AI',
        desc: 'User speaks a compound sentence: "I want 2 large thin-crust pizzas with pepperoni and mushrooms for pickup". Avatar extracts all 5 entities at once!',
        steps: [
          { input: 'I want 2 large thin crust pizzas with pepperoni and mushrooms for pickup', delay: 2400 },
          { input: 'Credit card', delay: 1400 },
          { input: 'Yes, confirm!', delay: 1500 }
        ]
      }
    ];
  }

  renderDrawer() {
    const listEl = document.getElementById('testScenariosList');
    if (!listEl) return;

    listEl.innerHTML = this.testCases.map((tc, idx) => `
      <div class="test-scenario-card" id="card-${tc.id}">
        <div class="test-scenario-title">
          <span>${tc.title}</span>
          ${tc.tag ? `<span class="test-tag">${tc.tag}</span>` : ''}
        </div>
        <p class="test-scenario-desc">${tc.desc}</p>
        <button class="btn-run-scenario" onclick="window.appRunner.runTestCase(${idx})">
          <i data-lucide="play"></i> Run Scenario
        </button>
      </div>
    `).join('');
    if (window.lucide) window.lucide.createIcons();
  }

  async runTestCase(index) {
    if (this.isRunning) {
      alert('A test scenario is currently running. Please wait for it to finish.');
      return;
    }

    const tc = this.testCases[index];
    if (!tc) return;

    this.isRunning = true;
    console.log(`Starting Test Case: ${tc.title}`);

    // Close drawer so user sees the conversation running live
    const overlay = document.getElementById('testDrawerOverlay');
    if (overlay) overlay.classList.remove('open');

    // Reset conversation, then wait so the greeting can play
    this.engine.start();
    await new Promise((resolve) => setTimeout(resolve, 4000));

    for (const step of tc.steps) {
      await new Promise((resolve) => setTimeout(resolve, Math.round(step.delay * this.pace)));
      this.engine.processUserInput(step.input);
    }

    this.isRunning = false;
  }
}

window.RubricTestRunner = RubricTestRunner;
