/**
 * Pizza Studio - Clean Modern UI Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  const avatar = new ChefAvatar('avatarContainer');
  const visualizer = new PizzaVisualizer('pizzaVisualizerContainer');

  let engine = null;
  let stepperRenderId = 0;

  const speechService = new SpeechService({
    avatar,
    onResult: (finalText) => {
      if (engine) engine.processUserInput(finalText);
    },
    onError: (err) => {
      const heardBox = document.getElementById('speechHeardBox');
      const heardText = document.getElementById('heardTextContent');
      if (heardBox && heardText) {
        heardBox.style.display = 'flex';
        heardText.textContent = `Could not hear clearly (${err}). Try again or type below.`;
      }
    }
  });

  engine = new ConversationEngine({
    avatar,
    speechService,
    visualizer,
    onStateChange: (order, pricing, currentStep) => {
      updateOrderTicketUI(order, pricing);
      updateStepperUI(order, currentStep);
    },
    onNewMessage: (msg) => {
      renderChatMessage(msg);
    }
  });

  // Clear chat history whenever a fresh conversation starts
  const originalStart = engine.start.bind(engine);
  engine.start = () => {
    const chatContainer = document.getElementById('chatHistory');
    if (chatContainer) chatContainer.innerHTML = '';
    const heardBox = document.getElementById('speechHeardBox');
    if (heardBox) heardBox.style.display = 'none';
    const chipsContainer = document.getElementById('quickChipsContainer');
    if (chipsContainer) chipsContainer.innerHTML = '';
    document.querySelectorAll('.step-connector').forEach((c) => {
      c.classList.remove('is-filled', 'is-filling');
    });
    originalStart();
  };

  window.engineInstance = engine;

  const btnRestart = document.getElementById('btnRestart');
  if (btnRestart) {
    btnRestart.addEventListener('click', (e) => {
      e.preventDefault();
      engine.start();
    });
  }

  const testRunner = new RubricTestRunner(engine);
  window.appRunner = testRunner;
  testRunner.renderDrawer();

  // Render static Lucide icons in header & input dock
  if (window.lucide) window.lucide.createIcons();

  // Start initial greeting
  engine.start();

  // --- Chat Input & Voice Controls ---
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

  if (mainMicBtn) {
    mainMicBtn.addEventListener('click', () => speechService.startListening());
  }

  // Spacebar shortcut when not typing in an input/select
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (e.code === 'Space' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && tag !== 'BUTTON') {
      e.preventDefault();
      speechService.startListening();
    }
  });

  // Speech Heard Retry / Edit
  const btnRetrySpeech = document.getElementById('btnRetrySpeech');
  const btnEditSpeech = document.getElementById('btnEditSpeech');

  if (btnRetrySpeech) {
    btnRetrySpeech.addEventListener('click', () => speechService.startListening());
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

  // --- Accessibility Popover & Toggles ---
  const btnA11yMenu = document.getElementById('btnA11yMenu');
  const a11yPopover = document.getElementById('a11yPopover');
  const btnContrast = document.getElementById('btnHighContrast');
  const textSizeButtons = document.querySelectorAll('[data-text-size]');
  const btnVoiceMute = document.getElementById('btnVoiceMute');
  const speechRateSelect = document.getElementById('speechRateSelect');

  if (btnA11yMenu && a11yPopover) {
    btnA11yMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = a11yPopover.classList.toggle('open');
      btnA11yMenu.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!a11yPopover.contains(e.target) && e.target !== btnA11yMenu) {
        a11yPopover.classList.remove('open');
        btnA11yMenu.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (btnContrast) {
    btnContrast.addEventListener('click', () => {
      document.body.classList.toggle('high-contrast');
      const isHigh = document.body.classList.contains('high-contrast');
      btnContrast.setAttribute('aria-pressed', isHigh ? 'true' : 'false');
      btnContrast.textContent = isHigh ? 'On' : 'Off';
    });
  }

  const applyTextSize = (size) => {
    document.documentElement.classList.remove('font-large', 'font-xlarge');
    document.body.classList.remove('font-large', 'font-xlarge');
    if (size === 'large') {
      document.documentElement.classList.add('font-large');
      document.body.classList.add('font-large');
    } else if (size === 'xlarge') {
      document.documentElement.classList.add('font-xlarge');
      document.body.classList.add('font-xlarge');
    }
    textSizeButtons.forEach((btn) => {
      const on = btn.getAttribute('data-text-size') === size;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };

  textSizeButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      applyTextSize(btn.getAttribute('data-text-size'));
    });
  });

  if (btnVoiceMute) {
    btnVoiceMute.addEventListener('click', () => {
      const isMuted = !speechService.isMuted;
      speechService.setMuted(isMuted);
      btnVoiceMute.textContent = isMuted ? 'Muted' : 'On';
      btnVoiceMute.setAttribute('aria-pressed', isMuted ? 'false' : 'true');
    });
  }

  if (speechRateSelect) {
    speechRateSelect.addEventListener('change', (e) => {
      speechService.setRate(e.target.value);
    });
  }

  // --- Restart & Drawer Controls ---
  const btnOpenTestDrawer = document.getElementById('btnOpenTestDrawer');
  const btnCloseTestDrawer = document.getElementById('btnCloseTestDrawer');
  const testDrawerOverlay = document.getElementById('testDrawerOverlay');

  if (btnOpenTestDrawer && testDrawerOverlay) {
    btnOpenTestDrawer.addEventListener('click', () => testDrawerOverlay.classList.add('open'));
  }

  if (btnCloseTestDrawer && testDrawerOverlay) {
    btnCloseTestDrawer.addEventListener('click', () => testDrawerOverlay.classList.remove('open'));
  }

  if (testDrawerOverlay) {
    testDrawerOverlay.addEventListener('click', (e) => {
      if (e.target === testDrawerOverlay) testDrawerOverlay.classList.remove('open');
    });
  }

  // --- Order Ticket Confirm / Cancel ---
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

  // --- UI Renderers ---
  function renderChatMessage(msg) {
    const chatContainer = document.getElementById('chatHistory');
    if (!chatContainer) return;

    const row = document.createElement('div');
    row.className = `chat-row ${msg.sender === 'avatar' ? 'avatar-row' : 'user-row'}`;

    if (msg.sender === 'avatar') {
      const safeSpeech = msg.text.replace(/'/g, "\\'").replace(/"/g, '&quot;');
      row.innerHTML = `
        <div class="chat-bubble avatar-bubble">
          <div>${msg.text}</div>
          <div class="chat-meta">
            <span>The Chef · ${msg.timestamp}</span>
            <button class="btn-replay-audio" title="Replay audio" aria-label="Replay message audio" onclick="window.speechServiceInstance.speak('${safeSpeech}')"><i data-lucide="volume-2"></i></button>
          </div>
        </div>
      `;
    } else {
      row.innerHTML = `
        <div class="chat-bubble user-bubble">
          <div>${msg.text}</div>
          <div class="chat-meta">
            <span>You · ${msg.timestamp}</span>
          </div>
        </div>
      `;
    }

    chatContainer.appendChild(row);
    renderQuickChips(msg.chips || []);
    if (window.lucide) window.lucide.createIcons();
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  function renderQuickChips(chips) {
    const chipsContainer = document.getElementById('quickChipsContainer');
    if (!chipsContainer) return;

    chipsContainer.innerHTML = '';
    if (!chips || chips.length === 0) return;

    chips.forEach((chip) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      if (chip.icon) {
        const iconEl = document.createElement('i');
        iconEl.setAttribute('data-lucide', chip.icon);
        btn.appendChild(iconEl);
      }
      btn.appendChild(document.createTextNode(chip.text));
      btn.addEventListener('click', () => {
        engine.processUserInput(chip.value || chip.text);
      });
      chipsContainer.appendChild(btn);
    });
    if (window.lucide) window.lucide.createIcons();
  }

  function updateStepperUI(order, currentStep) {
    const renderId = ++stepperRenderId;
    const steps = [
      { id: 'step-1', done: Boolean(order.fulfillment && (order.fulfillment !== 'delivery' || order.address)), active: currentStep === 'FULFILLMENT' || currentStep === 'ADDRESS' },
      { id: 'step-2', done: Boolean(order.size && order.crust), active: currentStep === 'SIZE' || currentStep === 'CRUST' },
      { id: 'step-3', done: Boolean(order.toppings && order.toppings.length > 0), active: currentStep === 'TOPPINGS' },
      { id: 'step-4', done: Boolean(order.paymentMethod), active: currentStep === 'QUANTITY' || currentStep === 'PAYMENT' },
      { id: 'step-5', done: Boolean(order.isConfirmed), active: currentStep === 'CONFIRMATION' || currentStep === 'COMPLETED' }
    ];

    steps.forEach((s, idx) => {
      const el = document.getElementById(s.id);
      if (!el) return;
      el.classList.remove('active', 'done');
      const numEl = el.querySelector('.step-num');
      const connector = document.querySelector(`.step-connector[data-from="${s.id}"]`);

      if (s.done) {
        el.classList.add('done');
        if (numEl) numEl.textContent = '✓';
        if (connector) {
          connector.classList.remove('is-filling');
          if (!connector.classList.contains('is-filled')) {
            connector.classList.add('is-filling');
            requestAnimationFrame(() => {
              if (renderId !== stepperRenderId) return;
              connector.classList.add('is-filled');
            });
          } else {
            connector.classList.add('is-filled');
          }
        }
      } else {
        if (numEl) numEl.textContent = String(idx + 1);
        if (s.active) el.classList.add('active');
        if (connector) connector.classList.remove('is-filled', 'is-filling');
      }
    });
  }

  function updateOrderTicketUI(order, pricing) {
    const ticketFulfillment = document.getElementById('ticketFulfillment');
    if (ticketFulfillment) {
      ticketFulfillment.textContent = order.fulfillment ? order.fulfillment.toUpperCase() : 'NEW ORDER';
      ticketFulfillment.className = `order-pill-type ${order.fulfillment ? 'active' : ''}`;
    }

    const addressRow = document.getElementById('ticketAddressRow');
    const ticketAddress = document.getElementById('ticketAddress');
    if (addressRow && ticketAddress) {
      if (order.fulfillment === 'delivery') {
        addressRow.style.display = 'flex';
        ticketAddress.innerHTML = order.address
          ? `${order.address} <button class="btn-edit-item" onclick="window.engineInstance.promptForField('address')">Edit</button>`
          : 'Pending...';
      } else {
        addressRow.style.display = 'none';
      }
    }

    const ticketSize = document.getElementById('ticketSize');
    if (ticketSize) {
      const sizeObj = engine.menu.sizes.find((s) => s.id === order.size);
      ticketSize.innerHTML = sizeObj
        ? `${sizeObj.label} <button class="btn-edit-item" onclick="window.engineInstance.promptForField('size')">Edit</button>`
        : '—';
    }

    const ticketCrust = document.getElementById('ticketCrust');
    if (ticketCrust) {
      const crustObj = engine.menu.crusts.find((c) => c.id === order.crust);
      ticketCrust.innerHTML = crustObj
        ? `${crustObj.label} <button class="btn-edit-item" onclick="window.engineInstance.promptForField('crust')">Edit</button>`
        : '—';
    }

    const ticketToppings = document.getElementById('ticketToppings');
    if (ticketToppings) {
      if (!order.toppings || order.toppings.length === 0) {
        ticketToppings.textContent = '—';
      } else {
        const topHtml = order.toppings.map((t) => {
          const item = engine.menu.toppings.find((top) => top.id === t);
          return `<span class="topping-tag">${item ? item.label : t}</span>`;
        }).join('');
        ticketToppings.innerHTML = `${topHtml} <button class="btn-edit-item" onclick="window.engineInstance.promptForField('toppings')">Edit</button>`;
      }
    }

    const ticketQuantity = document.getElementById('ticketQuantity');
    if (ticketQuantity) {
      ticketQuantity.innerHTML = `${order.quantity || 1} <button class="btn-edit-item" onclick="window.engineInstance.promptForField('quantity')">Edit</button>`;
    }

    const ticketPayment = document.getElementById('ticketPayment');
    if (ticketPayment) {
      const payObj = engine.menu.payments.find((p) => p.id === order.paymentMethod);
      ticketPayment.innerHTML = payObj
        ? `${payObj.label} <button class="btn-edit-item" onclick="window.engineInstance.promptForField('payment')">Edit</button>`
        : '—';
    }

    const ticketSubtotal = document.getElementById('ticketSubtotal');
    const ticketDelivery = document.getElementById('ticketDelivery');
    const ticketTax = document.getElementById('ticketTax');
    const ticketTotal = document.getElementById('ticketTotal');

    if (ticketSubtotal) ticketSubtotal.textContent = `$${pricing.subtotal}`;
    if (ticketDelivery) ticketDelivery.textContent = `$${pricing.deliveryFee}`;
    if (ticketTax) ticketTax.textContent = `$${pricing.tax}`;
    if (ticketTotal) ticketTotal.textContent = `$${pricing.total}`;

    const btnConfirmTicket = document.getElementById('btnConfirmTicket');
    if (btnConfirmTicket) {
      btnConfirmTicket.disabled = !engine.isOrderComplete() || order.isConfirmed;
      btnConfirmTicket.textContent = order.isConfirmed ? '✓ Order Confirmed' : 'Confirm Order';
    }
  }

  window.speechServiceInstance = speechService;
});
