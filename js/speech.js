/**
 * Pizza Studio - Speech Synthesis & Recognition Module (Web Speech API)
 */

class SpeechService {
  constructor(options = {}) {
    this.avatar = options.avatar;
    this.isMuted = false;
    this.speechRate = 1.0;
    this.recognition = null;
    this.isListening = false;
    this.selectedVoice = null;
    this.synth = window.speechSynthesis;
    this.voicesReady = false;
    this.pendingSpeak = null;

    this.onResultCallback = options.onResult || (() => {});
    this.onErrorCallback = options.onError || (() => {});

    this.initSpeechSynthesis();
    this.initSpeechRecognition();
  }

  pickMaleVoice() {
    if (!this.synth) return null;

    const voices = this.synth.getVoices();
    if (!voices.length) return null;

    const englishVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('en'));
    const pool = englishVoices.length ? englishVoices : voices;
    const nameOf = (v) => (v.name || '').toLowerCase();

    // Exact English Daniel (Chrome names it "Daniel (English (United Kingdom))")
    const daniel = pool.find(v => {
      const n = nameOf(v);
      return n.startsWith('daniel') && !n.includes('danielle') && !n.includes('french');
    });
    if (daniel) return daniel;

    const femaleExcludes = [
      'female', 'samantha', 'victoria', 'karen', 'moira', 'tessa', 'veena',
      'fiona', 'kate', 'serena', 'kathy', 'zira', 'hazel', 'susan', 'sonia',
      'libby', 'jenny', 'aria', 'ava', 'allison', 'nicky', 'shelley', 'sandy',
      'flo', 'grandma', 'google us english', 'siri', 'danielle'
    ];

    const preferredMale = [
      'google uk english male',
      'microsoft david',
      'microsoft mark',
      'microsoft guy',
      'alex',
      'fred',
      'aaron',
      'arthur',
      'gordon',
      'oliver',
      'rishi',
      'ralph'
    ];

    const isFemale = (v) => femaleExcludes.some(f => nameOf(v).includes(f));

    for (const preferred of preferredMale) {
      const match = pool.find(v => !isFemale(v) && nameOf(v).includes(preferred));
      if (match) return match;
    }

    const namedMale = pool.find(v => nameOf(v).includes('male') && !isFemale(v));
    if (namedMale) return namedMale;

    return pool.find(v => !isFemale(v)) || pool[0] || voices[0];
  }

  initSpeechSynthesis() {
    if (!('speechSynthesis' in window)) {
      console.warn('Web Speech Synthesis API not supported in this browser.');
      return;
    }

    const loadVoices = () => {
      if (!this.synth.getVoices().length) return;
      this.voicesReady = true;
      this.selectedVoice = this.pickMaleVoice();
      if (this.pendingSpeak) {
        const pending = this.pendingSpeak;
        this.pendingSpeak = null;
        this.speak(pending.text, pending.onComplete);
      }
    };

    loadVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = loadVoices;
    }
    // Chrome often populates voices a beat after page load
    setTimeout(loadVoices, 150);
    setTimeout(loadVoices, 600);
  }

  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('SpeechRecognition API not supported. Falling back to typed interaction.');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    this.recognition.onstart = () => {
      this.isListening = true;
      if (this.avatar) {
        this.avatar.setState('listening', 'Listening to you...');
      }
      this.updateMicUI(true);
    };

    this.recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentText = finalTranscript || interimTranscript;
      this.showHeardFeedback(currentText, !!finalTranscript);

      if (finalTranscript) {
        this.onResultCallback(finalTranscript.trim());
      }
    };

    this.recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      this.isListening = false;
      this.updateMicUI(false);
      if (this.avatar) {
        this.avatar.setState('idle', 'Ready');
      }
      this.onErrorCallback(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.updateMicUI(false);
      if (this.avatar && this.avatar.state === 'listening') {
        this.avatar.setState('idle', 'Ready');
      }
    };
  }

  startListening() {
    if (!this.recognition) {
      alert('Speech recognition is not supported in this browser environment. Please use text input or Chrome/Edge.');
      return;
    }

    if (this.isListening) {
      this.stopListening();
      return;
    }

    // Stop speaking if chef is currently talking
    this.stopSpeaking();

    try {
      this.recognition.start();
    } catch (e) {
      console.warn('Recognition start exception:', e);
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
      this.updateMicUI(false);
    }
  }

  speak(text, onComplete) {
    if (!this.synth || this.isMuted) {
      if (this.avatar) {
        this.avatar.setCaption(text);
      }
      if (onComplete) onComplete();
      return;
    }

    const cleanText = text.replace(/<[^>]*>/g, ''); // strip HTML tags
    if (this.avatar) {
      this.avatar.setCaption(cleanText);
    }

    // Chrome lists voices asynchronously. Speaking too early uses Samantha.
    if (!this.voicesReady || !this.synth.getVoices().length) {
      this.pendingSpeak = { text, onComplete };
      return;
    }

    const play = () => {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      this.selectedVoice = this.pickMaleVoice() || this.selectedVoice;
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }
      utterance.rate = this.speechRate;
      utterance.pitch = 1;

      utterance.onstart = () => {
        if (this.avatar) {
          this.avatar.setState('speaking', 'The Chef is speaking...');
          this.avatar.setCaption(cleanText);
        }
      };

      utterance.onend = () => {
        if (this.avatar && this.avatar.state === 'speaking') {
          this.avatar.setState('idle', 'Ready for your reply');
        }
        if (onComplete) onComplete();
      };

      utterance.onerror = (e) => {
        if (e && e.error !== 'interrupted' && e.error !== 'canceled') {
          console.warn('TTS notice:', e.error);
        }
        if (this.avatar && this.avatar.state === 'speaking') {
          this.avatar.setState('idle', 'Ready');
        }
        if (onComplete) onComplete();
      };

      this.synth.speak(utterance);
    };

    if (this.synth.speaking || this.synth.pending) {
      this.synth.cancel();
      setTimeout(play, 80);
    } else {
      play();
    }
  }

  stopSpeaking() {
    if (this.synth) {
      this.synth.cancel();
      if (this.avatar && this.avatar.state === 'speaking') {
        this.avatar.setState('idle', 'Ready');
      }
    }
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (muted) {
      this.stopSpeaking();
    }
  }

  setRate(rate) {
    this.speechRate = parseFloat(rate) || 1.0;
  }

  updateMicUI(active) {
    const micBtn = document.getElementById('mainMicBtn');
    const waveContainer = document.querySelector('.waveform-container');
    if (micBtn) {
      if (active) {
        micBtn.classList.add('active-listening');
        micBtn.setAttribute('aria-label', 'Listening... Click to stop');
      } else {
        micBtn.classList.remove('active-listening');
        micBtn.setAttribute('aria-label', 'Click to speak');
      }
    }
    if (waveContainer) {
      if (active) {
        waveContainer.classList.add('is-listening');
      } else {
        waveContainer.classList.remove('is-listening');
      }
    }
  }

  showHeardFeedback(text, isFinal = false) {
    const heardBox = document.getElementById('speechHeardBox');
    const heardText = document.getElementById('heardTextContent');
    if (heardBox && heardText) {
      heardBox.style.display = 'flex';
      heardText.textContent = text || 'Listening...';
      if (isFinal) {
        heardText.style.fontWeight = 'bold';
      } else {
        heardText.style.fontWeight = 'normal';
      }
    }
  }
}

window.SpeechService = SpeechService;
