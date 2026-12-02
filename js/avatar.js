/**
 * Pizza Studio - Chef Avatar Controller & SVG Graphics
 */

class ChefAvatar {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.state = 'idle'; // 'idle', 'listening', 'processing', 'speaking', 'confused', 'happy'
    this.speakInterval = null;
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
      <div class="avatar-halo" id="avatarHalo"></div>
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
          <ellipse cx="85" cy="162" rx="10" ry="6" fill="#ff7675" opacity="0.4" />
          <ellipse cx="155" cy="162" rx="10" ry="6" fill="#ff7675" opacity="0.4" />

          <!-- Eyebrows -->
          <g id="eyebrows">
            <path id="leftEyebrow" d="M82 122 Q95 116 108 122" stroke="#2d3436" stroke-width="4.5" stroke-linecap="round" fill="none" />
            <path id="rightEyebrow" d="M132 122 Q145 116 158 122" stroke="#2d3436" stroke-width="4.5" stroke-linecap="round" fill="none" />
          </g>

          <!-- Eyes -->
          <g id="eyes">
            <ellipse class="chef-eye" id="leftEye" cx="95" cy="138" rx="7" ry="8" fill="#2d3436" />
            <circle cx="97" cy="135" r="2.5" fill="#ffffff" />
            <ellipse class="chef-eye" id="rightEye" cx="145" cy="138" rx="7" ry="8" fill="#2d3436" />
            <circle cx="147" cy="135" r="2.5" fill="#ffffff" />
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
  }

  setState(newState, customLabel = null) {
    this.state = newState;
    const stage = document.querySelector('.avatar-stage-container');
    if (!stage) return;

    // Reset classes
    stage.classList.remove('is-listening', 'is-processing', 'is-speaking', 'is-confused', 'is-happy');
    this.statusBadge.className = 'status-pill-badge';
    this.thumbsUp.style.display = 'none';

    // Reset facial geometry
    this.leftEyebrow.setAttribute('d', 'M82 122 Q95 116 108 122');
    this.rightEyebrow.setAttribute('d', 'M132 122 Q145 116 158 122');
    this.mouth.setAttribute('d', 'M106 172 Q120 185 134 172');

    switch (newState) {
      case 'listening':
        stage.classList.add('is-listening');
        this.statusBadge.classList.add('status-listening');
        this.statusText.textContent = customLabel || 'Listening...';
        // Attentive wide eyebrows
        this.leftEyebrow.setAttribute('d', 'M82 118 Q95 110 108 118');
        this.rightEyebrow.setAttribute('d', 'M132 118 Q145 110 158 118');
        break;

      case 'processing':
        stage.classList.add('is-processing');
        this.statusBadge.classList.add('status-processing');
        this.statusText.textContent = customLabel || 'Thinking...';
        // Thinking tilted brows
        this.leftEyebrow.setAttribute('d', 'M82 126 Q95 120 108 122');
        this.rightEyebrow.setAttribute('d', 'M132 116 Q145 110 158 120');
        break;

      case 'speaking':
        stage.classList.add('is-speaking');
        this.statusBadge.classList.add('status-speaking');
        this.statusText.textContent = customLabel || 'Speaking...';
        break;

      case 'confused':
        this.statusBadge.classList.add('status-processing');
        this.statusText.textContent = customLabel || 'Need Clarification';
        // One eyebrow raised high
        this.leftEyebrow.setAttribute('d', 'M82 128 Q95 124 108 126');
        this.rightEyebrow.setAttribute('d', 'M132 112 Q145 104 158 114');
        this.mouth.setAttribute('d', 'M112 174 Q120 166 128 174'); // slight 'o' mouth
        break;

      case 'happy':
        stage.classList.add('is-happy');
        this.statusBadge.classList.add('status-ready');
        this.statusText.textContent = customLabel || 'Order Confirmed!';
        this.thumbsUp.style.display = 'block';
        this.mouth.setAttribute('d', 'M102 170 Q120 196 138 170 Z'); // wide celebratory grin
        break;

      case 'idle':
      default:
        this.statusBadge.classList.add('status-ready');
        this.statusText.textContent = customLabel || 'Ready & Waiting';
        break;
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
