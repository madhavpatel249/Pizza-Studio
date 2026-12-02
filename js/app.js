/**
 * Bella Pizza - Main Application Controller & UI Binder
 * Course: SOFE4850 Fall 2026 - UX Project
 * Members: Madhav Patel (100820184), Juan Pablo Del Rio, Edgar Aguilar Guerrero
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Subsystems
  const avatar = new ChefAvatar('avatarContainer');
  const visualizer = new PizzaVisualizer('pizzaVisualizerContainer');

  let engine = null;

  const speechService = new SpeechService({
    avatar: avatar,
    onResult: (finalText) => {
      if (engine) {
        engine.processUserInput(finalText);
      }
    },
    onError: (err) => {
      console.warn('Speech recognition reported error:', err);
      const heardBox = document.getElementById('speechHeardBox');
      const heardText = document.getElementById('heardTextContent');
      if (heardBox && heardText) {
        heardBox.style.display = 'flex';
        heardText.textContent = `Could not recognize audio clearly (${err}). Please try speaking again or type your answer below.`;
      }
    }
  });

  engine = new ConversationEngine({
    avatar: avatar,
    speechService: speechService,
    visualizer: visualizer,
    onStateChange: (order, pricing) => {
      updateOrderTicketUI(order, pricing);
    },
    onNewMessage: (msg) => {
      renderChatMessage(msg);
    }
  });

  const testRunner = new RubricTestRunner(engine);
  window.appRunner = testRunner;
  testRunner.renderDrawer();

  // 2. Start Conversation
  engine.start();

  // 3. UI Bindings - Chat Input & Send
  const chatInput = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const mainMicBtn = document.getElementById('mainMicBtn');

  const sendMessage = () => {
    const text = chatInput.value.trim();
    if (text) {
      engine.processUserInput(text);
      chatInput.value = '';
    }
  };

  sendBtn.addEventListener('click', sendMessage);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage();
    }
  });

  // 4. Microphone Controls & Web Speech Trigger
  if (mainMicBtn) {
    mainMicBtn.addEventListener('click', () => {
      speechService.startListening();
    });
  }

  // Keyboard shortcut: Spacebar to talk when input is not focused
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && document.activeElement !== chatInput) {
      e.preventDefault();
      speechService.startListening();
    }
  });

  // Speech Heard Retry / Edit Buttons
  const btnRetrySpeech = document.getElementById('btnRetrySpeech');
  const btnEditSpeech = document.getElementById('btnEditSpeech');

  if (btnRetrySpeech) {
    btnRetrySpeech.addEventListener('click', () => {
      speechService.startListening();
    });
  }

  if (btnEditSpeech) {
    btnEditSpeech.addEventListener('click', () => {
      const heardText = document.getElementById('heardTextContent').textContent;
      if (heardText && chatInput) {
        chatInput.value = heardText;
        chatInput.focus();
      }
    });
  }

  // 5. Accessibility Controls
  const btnContrast = document.getElementById('btnHighContrast');
  const btnFontA = document.getElementById('btnFontToggle');
  const btnVoiceMute = document.getElementById('btnVoiceMute');
  const speechRateSelect = document.getElementById('speechRateSelect');

  if (btnContrast) {
    btnContrast.addEventListener('click', () => {
      document.body.classList.toggle('high-contrast');
      const isHigh = document.body.classList.contains('high-contrast');
      btnContrast.setAttribute('aria-pressed', isHigh ? 'true' : 'false');
      btnContrast.textContent = isHigh ? '☀️ Normal Contrast' : '👁️ High Contrast';
    });
  }

  let fontScaleState = 0; // 0: normal, 1: large, 2: xlarge
  if (btnFontA) {
    btnFontA.addEventListener('click', () => {
      fontScaleState = (fontScaleState + 1) % 3;
      document.body.classList.remove('font-large', 'font-xlarge');
      if (fontScaleState === 1) {
        document.body.classList.add('font-large');
        btnFontA.textContent = 'A++ (Large)';
      } else if (fontScaleState === 2) {
        document.body.classList.add('font-xlarge');
        btnFontA.textContent = 'A (Standard)';
      } else {
        btnFontA.textContent = 'A+ (Bigger)';
      }
    });
  }

  if (btnVoiceMute) {
    btnVoiceMute.addEventListener('click', () => {
      const isMuted = !speechService.isMuted;
      speechService.setMuted(isMuted);
      btnVoiceMute.textContent = isMuted ? '🔇 Audio Muted' : '🔊 Audio On';
      btnVoiceMute.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
    });
  }

  if (speechRateSelect) {
    speechRateSelect.addEventListener('change', (e) => {
      speechService.setRate(e.target.value);
    });
  }

  // Restart Button
  const btnRestart = document.getElementById('btnRestart');
  if (btnRestart) {
    btnRestart.addEventListener('click', () => {
      if (confirm('Start a new pizza order from scratch?')) {
        engine.start();
      }
    });
  }

  // Rubric Test Runner Drawer Toggle
  const btnOpenTestDrawer = document.getElementById('btnOpenTestDrawer');
  const btnCloseTestDrawer = document.getElementById('btnCloseTestDrawer');
  const testDrawerOverlay = document.getElementById('testDrawerOverlay');

  if (btnOpenTestDrawer && testDrawerOverlay) {
    btnOpenTestDrawer.addEventListener('click', () => {
      testDrawerOverlay.classList.add('open');
    });
  }

  if (btnCloseTestDrawer && testDrawerOverlay) {
    btnCloseTestDrawer.addEventListener('click', () => {
      testDrawerOverlay.classList.remove('open');
    });
  }

  if (testDrawerOverlay) {
    testDrawerOverlay.addEventListener('click', (e) => {
      if (e.target === testDrawerOverlay) {
        testDrawerOverlay.classList.remove('open');
      }
    });
  }

  // Confirm Order Button on Ticket
  const btnConfirmTicket = document.getElementById('btnConfirmTicket');
  if (btnConfirmTicket) {
    btnConfirmTicket.addEventListener('click', () => {
      engine.processUserInput('Yes, confirm my order');
    });
  }

  const btnCancelTicket = document.getElementById('btnCancelTicket');
  if (btnCancelTicket) {
    btnCancelTicket.addEventListener('click', () => {
      engine.processUserInput('Cancel order');
    });
  }

  // 6. UI Render Functions

  function renderChatMessage(msg) {
    const chatContainer = document.getElementById('chatHistory');
    if (!chatContainer) return;

    const row = document.createElement('div');
    row.className = `chat-row ${msg.sender === 'avatar' ? 'avatar-row' : 'user-row'}`;

    if (msg.sender === 'avatar') {
      row.innerHTML = `
        <div class="chat-avatar-mini" title="Chef Luigi">👨‍🍳</div>
        <div class="chat-bubble avatar-bubble">
          <div>${msg.text}</div>
          <div class="chat-meta">
            <span>Chef Luigi • ${msg.timestamp}</span>
            <button class="btn-replay-audio" title="Replay voice audio" onclick="window.speechServiceInstance.speak('${msg.text.replace(/'/g, "\\'")}')">
              🔊
            </button>
          </div>
        </div>
      `;
    } else {
      row.innerHTML = `
        <div class="user-avatar-mini">You</div>
        <div class="chat-bubble user-bubble">
          <div>${msg.text}</div>
          <div class="chat-meta">
            <span>You • ${msg.timestamp}</span>
          </div>
        </div>
      `;
    }

    chatContainer.appendChild(row);

    // Render Quick Action Chips if present on avatar response
    renderQuickChips(msg.chips || []);

    // Auto-scroll to bottom smoothly
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  function renderQuickChips(chips) {
    const chipsContainer = document.getElementById('quickChipsContainer');
    if (!chipsContainer) return;

    chipsContainer.innerHTML = '';
    if (!chips || chips.length === 0) return;

    chips.forEach(chip => {
      const btn = document.createElement('button');
      btn.className = 'chip-btn';
      btn.innerHTML = chip.text;
      btn.addEventListener('click', () => {
        engine.processUserInput(chip.value || chip.text);
      });
      chipsContainer.appendChild(btn);
    });
  }

  function updateOrderTicketUI(order, pricing) {
    // Fulfillment
    const ticketFulfillment = document.getElementById('ticketFulfillment');
    if (ticketFulfillment) {
      ticketFulfillment.textContent = order.fulfillment ? order.fulfillment.toUpperCase() : 'NOT SET';
      ticketFulfillment.className = `order-pill-type ${order.fulfillment ? 'active' : ''}`;
    }

    // Address
    const addressRow = document.getElementById('ticketAddressRow');
    const ticketAddress = document.getElementById('ticketAddress');
    if (addressRow && ticketAddress) {
      if (order.fulfillment === 'delivery') {
        addressRow.style.display = 'flex';
        ticketAddress.textContent = order.address || 'Pending address...';
      } else {
        addressRow.style.display = 'none';
      }
    }

    // Size
    const ticketSize = document.getElementById('ticketSize');
    if (ticketSize) {
      const sizeObj = engine.menu.sizes.find(s => s.id === order.size);
      ticketSize.innerHTML = sizeObj ? `${sizeObj.label} <button class="btn-edit-item" onclick="window.engineInstance.handleInput('change size')">Edit</button>` : '—';
    }

    // Crust
    const ticketCrust = document.getElementById('ticketCrust');
    if (ticketCrust) {
      const crustObj = engine.menu.crusts.find(c => c.id === order.crust);
      ticketCrust.innerHTML = crustObj ? `${crustObj.label} <button class="btn-edit-item" onclick="window.engineInstance.handleInput('change crust')">Edit</button>` : '—';
    }

    // Toppings
    const ticketToppings = document.getElementById('ticketToppings');
    if (ticketToppings) {
      if (!order.toppings || order.toppings.length === 0) {
        ticketToppings.textContent = 'None selected';
      } else {
        const topHtml = order.toppings.map(t => {
          const item = engine.menu.toppings.find(top => top.id === t);
          return `<span class="topping-tag">${item ? item.label : t}</span>`;
        }).join('');
        ticketToppings.innerHTML = topHtml + ` <button class="btn-edit-item" onclick="window.engineInstance.handleInput('change toppings')">Edit</button>`;
      }
    }

    // Quantity
    const ticketQuantity = document.getElementById('ticketQuantity');
    if (ticketQuantity) {
      ticketQuantity.innerHTML = `${order.quantity || 1} <button class="btn-edit-item" onclick="window.engineInstance.handleInput('change quantity')">Edit</button>`;
    }

    // Payment Method
    const ticketPayment = document.getElementById('ticketPayment');
    if (ticketPayment) {
      const payObj = engine.menu.payments.find(p => p.id === order.paymentMethod);
      ticketPayment.textContent = payObj ? payObj.label : 'Pending selection...';
    }

    // Pricing
    const ticketSubtotal = document.getElementById('ticketSubtotal');
    const ticketDelivery = document.getElementById('ticketDelivery');
    const ticketTax = document.getElementById('ticketTax');
    const ticketTotal = document.getElementById('ticketTotal');

    if (ticketSubtotal) ticketSubtotal.textContent = `$${pricing.subtotal}`;
    if (ticketDelivery) ticketDelivery.textContent = `$${pricing.deliveryFee}`;
    if (ticketTax) ticketTax.textContent = `$${pricing.tax}`;
    if (ticketTotal) ticketTotal.textContent = `$${pricing.total}`;

    // Confirm button enabled only if minimum order is ready
    const btnConfirmTicket = document.getElementById('btnConfirmTicket');
    if (btnConfirmTicket) {
      btnConfirmTicket.disabled = !engine.isOrderComplete() || order.isConfirmed;
      if (order.isConfirmed) {
        btnConfirmTicket.textContent = '✓ Order Placed';
        btnConfirmTicket.style.background = '#28a745';
      } else {
        btnConfirmTicket.textContent = 'Confirm Order';
        btnConfirmTicket.style.background = '';
      }
    }
  }

  // Global references for inline onclick helpers
  window.speechServiceInstance = speechService;
  window.engineInstance = engine;
});
