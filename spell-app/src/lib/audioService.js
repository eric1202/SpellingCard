// Audio service using Web Speech API
class AudioService {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voice = null;
        this.initVoice();
    }

    /**
     * Initialize preferred English voice
     */
    initVoice() {
        const loadVoices = () => {
            const voices = this.synth.getVoices();
            // Prefer US English voice
            this.voice = voices.find(v => v.lang === 'en-US') ||
                voices.find(v => v.lang.startsWith('en')) ||
                voices[0];
        };

        // Load voices
        loadVoices();

        // Chrome loads voices asynchronously
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = loadVoices;
        }
    }

    /**
     * Speak a word
     * @param {string} text - Text to speak
     * @param {number} rate - Speech rate (0.5 - 2.0)
     * @returns {Promise} - Resolves when speech completes
     */
    speak(text, rate = 0.9) {
        return new Promise((resolve, reject) => {
            // Cancel any ongoing speech
            this.synth.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.voice = this.voice;
            utterance.rate = rate;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;

            utterance.onend = () => resolve();
            utterance.onerror = (e) => reject(e);

            this.synth.speak(utterance);
        });
    }

    /**
     * Stop current speech
     */
    stop() {
        this.synth.cancel();
    }

    /**
     * Check if speech synthesis is supported
     * @returns {boolean}
     */
    isSupported() {
        return 'speechSynthesis' in window;
    }
}

// Export singleton instance
export const audioService = new AudioService();
