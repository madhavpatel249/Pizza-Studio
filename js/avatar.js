/**
 * Pizza Studio - Chef Avatar Controller & SVG Graphics
 */

class ChefAvatar {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.state = 'idle'; // 'idle', 'listening', 'processing', 'speaking', 'confused', 'happy'
    this.speakTimer = null;
    this.smilePath = 'M106 172 Q120 185 134 172';
    this.reactionHoldMs = 2600;
    this.holdUntil = 0;
    this.holdTimer = null;
    this.heldState = null;
    this.heldLabel = null;
    this.init();
  }

  init() {
    this.renderSVG();
    this.statusBadge = document.getElementById('systemStatusBadge');
    this.statusText = document.getElementById('statusText');
    this.captionBox = document.getElementById('avatarCaptionText');
    this.setState('idle');
  }

  renderSVG() {
    this.container.innerHTML = `
      <svg class="avatar-svg" id="chefSvg" viewBox="20 22 200 225" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="faceShade" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#ffeaa7" />
            <stop offset="100%" stop-color="#fab1a0" />
          </radialGradient>
          <linearGradient id="hatShade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="100%" stop-color="#dfe6e9" />
          </linearGradient>
          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" flood-opacity="0.15"/>
          </filter>
        </defs>

        <!-- Torso & Chef Jacket -->
        <g id="chefTorso">
          <path d="M50 240 L190 240 L205 280 L35 280 Z" fill="#ffffff" stroke="#b2bec3" stroke-width="2" />
          <!-- Red Neck Scarf -->
          <path d="M95 198 L145 198 L130 225 L120 235 L110 225 Z" fill="#c23616" />
          <!-- Jacket Buttons -->
          <circle cx="105" cy="245" r="4" fill="#2d3436" />
          <circle cx="135" cy="245" r="4" fill="#2d3436" />
          <circle cx="105" cy="265" r="4" fill="#2d3436" />
          <circle cx="135" cy="265" r="4" fill="#2d3436" />
          <!-- Collar -->
          <path d="M85 195 L120 215 L155 195" fill="none" stroke="#dfe6e9" stroke-width="3" />
        </g>

        <!-- Head Group -->
        <g id="chefHeadGroup">
          <!-- Ears -->
          <circle cx="68" cy="150" r="14" fill="#fab1a0" />
          <circle cx="172" cy="150" r="14" fill="#fab1a0" />

          <!-- Face -->
          <ellipse cx="120" cy="150" rx="54" ry="50" fill="url(#faceShade)" />

          <!-- Rosy Cheeks -->
          <ellipse id="leftCheek" cx="85" cy="162" rx="10" ry="6" fill="#ff7675" opacity="0.4" />
          <ellipse id="rightCheek" cx="155" cy="162" rx="10" ry="6" fill="#ff7675" opacity="0.4" />

          <!-- Eyebrows -->
          <g id="eyebrows">
            <path id="leftEyebrow" d="M82 122 Q95 116 108 122" stroke="#2d3436" stroke-width="4.5" stroke-linecap="round" fill="none" />
            <path id="rightEyebrow" d="M132 122 Q145 116 158 122" stroke="#2d3436" stroke-width="4.5" stroke-linecap="round" fill="none" />
          </g>

          <!-- Eyes -->
          <g id="eyes">
            <ellipse class="chef-eye" id="leftEye" cx="95" cy="138" rx="7" ry="8" fill="#2d3436" />
            <circle class="chef-eye-shine" id="leftShine" cx="97" cy="135" r="2.5" fill="#ffffff" />
            <ellipse class="chef-eye" id="rightEye" cx="145" cy="138" rx="7" ry="8" fill="#2d3436" />
            <circle class="chef-eye-shine" id="rightShine" cx="147" cy="135" r="2.5" fill="#ffffff" />
          </g>

          <!-- Nose -->
          <ellipse cx="120" cy="148" rx="9" ry="7" fill="#e17055" />

          <!-- Italian Mustache -->
          <g id="mustache" fill="#2d3436">
            <path d="M120 156 C105 152 75 162 70 174 C85 174 105 165 120 162 C135 165 155 174 170 174 C165 162 135 152 120 156 Z" />
          </g>

          <!-- Mouth -->
          <g id="mouthGroup">
            <!-- Default friendly smile / speaking orifice -->
            <path class="chef-mouth" id="chefMouth" d="M106 172 Q120 185 134 172" fill="#851e1e" stroke="#2d3436" stroke-width="2" stroke-linecap="round" />
          </g>
        </g>

        <!-- Chef Hat (Toque Blanche) -->
        <g class="chef-hat" id="chefHatGroup" filter="url(#shadow)">
          <!-- Hat Puffs -->
          <path d="M60 110 C50 60 80 35 105 50 C115 30 135 30 145 50 C165 35 195 60 180 110 Z" fill="url(#hatShade)" stroke="#b2bec3" stroke-width="2" />
          <!-- Hat Band -->
          <rect x="68" y="100" width="104" height="20" rx="4" fill="#ffffff" stroke="#b2bec3" stroke-width="2" />
          <!-- Small Italian Tricolor Ribbon on Band -->
          <rect x="74" y="104" width="4" height="12" fill="#009246" />
          <rect x="78" y="104" width="4" height="12" fill="#ffffff" />
          <rect x="82" y="104" width="4" height="12" fill="#ce2b37" />
        </g>

        <!-- Decorative Hands / Thumbs Up -->
        <g id="chefThumbsUp" style="display: none; transform-origin: 190px 220px;">
          <ellipse cx="195" cy="210" rx="14" ry="12" fill="#ffeaa7" stroke="#b2bec3" stroke-width="1.5" />
          <!-- Upward thumb -->
          <rect x="198" y="190" width="10" height="18" rx="5" fill="#ffeaa7" stroke="#b2bec3" stroke-width="1.5" />
        </g>
      </svg>
    `;

    this.svgElement = document.getElementById('chefSvg');
    this.mouth = document.getElementById('chefMouth');
    this.leftEyebrow = document.getElementById('leftEyebrow');
    this.rightEyebrow = document.getElementById('rightEyebrow');
    this.thumbsUp = document.getElementById('chefThumbsUp');
    this.leftEye = document.getElementById('leftEye');
    this.rightEye = document.getElementById('rightEye');
    this.leftShine = document.getElementById('leftShine');
    this.rightShine = document.getElementById('rightShine');
    this.leftCheek = document.getElementById('leftCheek');
    this.rightCheek = document.getElementById('rightCheek');
    this.headGroup = document.getElementById('chefHeadGroup');
  }

  applyFace({
    leftBrow,
    rightBrow,
    mouth,
    eyeRx = 7,
    eyeRy = 8,
    shineDx = 2,
    shineDy = -3,
    cheek = 0.4
  }) {
    this.leftEyebrow.setAttribute('d', leftBrow);
    this.rightEyebrow.setAttribute('d', rightBrow);
    this.mouth.setAttribute('d', mouth);
    this.leftEye.setAttribute('rx', eyeRx);
    this.leftEye.setAttribute('ry', eyeRy);
    this.rightEye.setAttribute('rx', eyeRx);
    this.rightEye.setAttribute('ry', eyeRy);
    this.leftShine.setAttribute('cx', 95 + shineDx);
    this.leftShine.setAttribute('cy', 138 + shineDy);
    this.rightShine.setAttribute('cx', 145 + shineDx);
    this.rightShine.setAttribute('cy', 138 + shineDy);
    this.leftCheek.setAttribute('opacity', cheek);
    this.rightCheek.setAttribute('opacity', cheek);
  }

  stopTalking() {
    if (this.speakTimer) {
      clearTimeout(this.speakTimer);
      this.speakTimer = null;
    }
    if (this.mouth) {
      this.mouth.setAttribute('d', this.smilePath);
    }
  }

  startTalking() {
    this.stopTalking();
    const visemes = [
      this.smilePath,
      'M107 173 Q120 188 133 173',
      'M105 172 Q120 196 135 172',
      'M108 174 Q120 192 132 174 Q120 184 108 174',
      'M106 173 Q120 190 134 173',
      this.smilePath
    ];
    const step = () => {
      if (this.state !== 'speaking' || !this.mouth) return;
      this.mouth.setAttribute('d', visemes[Math.floor(Math.random() * visemes.length)]);
      this.speakTimer = setTimeout(step, 140 + Math.random() * 120);
    };
    step();
  }

  isHoldReaction(state) {
    return state === 'listening' || state === 'processing' || state === 'confused' || state === 'happy';
  }

  clearHoldTimer() {
    if (this.holdTimer) {
      clearTimeout(this.holdTimer);
      this.holdTimer = null;
    }
  }

  armReactionHold(state, label) {
    this.heldState = state;
    this.heldLabel = label;
    this.holdUntil = Date.now() + this.reactionHoldMs;
    this.clearHoldTimer();
    this.holdTimer = setTimeout(() => {
      this.holdTimer = null;
      this.heldState = null;
      this.heldLabel = null;
      const stage = document.querySelector('.avatar-stage-container');
      if (this.state === 'speaking') {
        if (stage) {
          stage.classList.remove('is-listening', 'is-processing', 'is-confused', 'is-happy');
        }
        return;
      }
      if (this.isHoldReaction(this.state)) {
        this.paintState('idle', 'Your turn');
      }
    }, this.reactionHoldMs);
  }

  setState(newState, customLabel = null, options = {}) {
    if (options.force) {
      this.clearHoldTimer();
      this.heldState = null;
      this.heldLabel = null;
      this.holdUntil = 0;
      this.paintState(newState, customLabel);
      return;
    }

    if (newState === 'idle') {
      const remaining = this.holdUntil - Date.now();
      if (this.heldState && remaining > 60) {
        if (this.state === 'speaking' || !this.isHoldReaction(this.state)) {
          this.paintState(this.heldState, this.heldLabel);
        }
        this.clearHoldTimer();
        this.holdTimer = setTimeout(() => {
          this.holdTimer = null;
          this.heldState = null;
          this.heldLabel = null;
          this.paintState('idle', customLabel || 'Your turn');
        }, remaining);
        return;
      }
      this.clearHoldTimer();
      this.heldState = null;
      this.paintState('idle', customLabel);
      return;
    }

    if (newState === 'speaking') {
      this.paintSpeaking(customLabel);
      return;
    }

    if (this.isHoldReaction(newState)) {
      this.armReactionHold(newState, customLabel);
    } else {
      this.clearHoldTimer();
      this.heldState = null;
    }

    this.paintState(newState, customLabel);
  }

  paintSpeaking(customLabel = null) {
    const stage = document.querySelector('.avatar-stage-container');
    if (!stage) return;

    const keepReaction = this.heldState && Date.now() < this.holdUntil;
    this.state = 'speaking';
    this.stopTalking();
    stage.classList.remove('is-listening', 'is-processing', 'is-speaking', 'is-confused', 'is-happy');
    stage.classList.add('is-speaking');
    if (keepReaction) {
      stage.classList.add(`is-${this.heldState}`);
    } else {
      this.applyFace({
        leftBrow: 'M82 120 Q95 114 108 120',
        rightBrow: 'M132 120 Q145 114 158 120',
        mouth: this.smilePath,
        eyeRx: 7,
        eyeRy: 8,
        shineDx: 2,
        shineDy: -3,
        cheek: 0.5
      });
    }
    this.statusBadge.className = 'status-pill-badge status-speaking';
    this.statusText.textContent = customLabel || 'Talking';
    this.startTalking();
  }

  paintState(newState, customLabel = null) {
    this.state = newState;
    const stage = document.querySelector('.avatar-stage-container');
    if (!stage) return;

    this.stopTalking();

    stage.classList.remove('is-listening', 'is-processing', 'is-speaking', 'is-confused', 'is-happy');
    this.statusBadge.className = 'status-pill-badge';
    this.thumbsUp.style.display = 'none';

    const friendlySmile = this.smilePath;
    const closedAttentive = 'M108 176 Q120 179 132 176';
    const thinkingMouth = 'M110 176 Q120 178 130 176';
    const confusedMouth = 'M110 176 Q116 170 122 176 Q128 182 134 176';
    const happyGrin = 'M100 170 Q120 198 140 170 Z';

    switch (newState) {
      case 'listening':
        stage.classList.add('is-listening');
        this.statusBadge.classList.add('status-listening');
        this.statusText.textContent = customLabel || 'Listening';
        this.applyFace({
          leftBrow: 'M80 118 Q95 108 110 118',
          rightBrow: 'M130 118 Q145 108 160 118',
          mouth: closedAttentive,
          eyeRx: 8,
          eyeRy: 9,
          shineDx: 2.5,
          shineDy: -3.5,
          cheek: 0.55
        });
        break;

      case 'processing':
        stage.classList.add('is-processing');
        this.statusBadge.classList.add('status-processing');
        this.statusText.textContent = customLabel || 'Thinking';
        this.applyFace({
          leftBrow: 'M82 128 Q95 122 108 124',
          rightBrow: 'M132 114 Q145 106 158 118',
          mouth: thinkingMouth,
          eyeRx: 6.5,
          eyeRy: 7,
          shineDx: 3.5,
          shineDy: -2,
          cheek: 0.3
        });
        break;

      case 'speaking':
        stage.classList.add('is-speaking');
        this.statusBadge.classList.add('status-speaking');
        this.statusText.textContent = customLabel || 'Talking';
        this.applyFace({
          leftBrow: 'M82 120 Q95 114 108 120',
          rightBrow: 'M132 120 Q145 114 158 120',
          mouth: friendlySmile,
          eyeRx: 7,
          eyeRy: 8,
          shineDx: 2,
          shineDy: -3,
          cheek: 0.5
        });
        this.startTalking();
        break;

      case 'confused':
        stage.classList.add('is-confused');
        this.statusBadge.classList.add('status-processing');
        this.statusText.textContent = customLabel || 'Hmm?';
        this.applyFace({
          leftBrow: 'M82 130 Q95 126 108 128',
          rightBrow: 'M132 108 Q145 100 160 112',
          mouth: confusedMouth,
          eyeRx: 7.5,
          eyeRy: 8.5,
          shineDx: 1,
          shineDy: -2,
          cheek: 0.25
        });
        break;

      case 'happy':
        stage.classList.add('is-happy');
        this.statusBadge.classList.add('status-ready');
        this.statusText.textContent = customLabel || 'All set!';
        this.thumbsUp.style.display = 'block';
        this.applyFace({
          leftBrow: 'M82 118 Q95 112 108 118',
          rightBrow: 'M132 118 Q145 112 158 118',
          mouth: happyGrin,
          eyeRx: 7,
          eyeRy: 6.5,
          shineDx: 2,
          shineDy: -3.5,
          cheek: 0.75
        });
        break;

      case 'idle':
      default: {
        this.statusBadge.classList.add('status-ready');
        this.statusText.textContent = customLabel || 'Your turn';
        this.applyFace({
          leftBrow: 'M82 122 Q95 116 108 122',
          rightBrow: 'M132 122 Q145 116 158 122',
          mouth: friendlySmile,
          eyeRx: 7,
          eyeRy: 8,
          shineDx: 2,
          shineDy: -3,
          cheek: 0.4
        });
        break;
      }
    }
  }

  setCaption(text) {
    if (this.captionBox) {
      this.captionBox.textContent = text;
    }
  }
}

// Export for app use
window.ChefAvatar = ChefAvatar;
