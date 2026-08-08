// ============================================================
// LIFEVAULT AI — Global Voice Assistant
// Two-way voice: speaks AI/UI content aloud (TTS) AND takes
// spoken commands (STT), in English / Hindi / Kannada / Tamil.
// Built so illiterate or low-literacy users can operate the
// entire app by voice alone, on any page that includes this file.
// ============================================================

const VA_LANG_MAP = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', ta: 'ta-IN' };

// Short spoken phrases the assistant itself says, per language.
const VA_PHRASES = {
  en: {
    greeting: 'Hello. I am your LifeVault voice assistant. Tap the microphone and speak anytime.',
    listening: 'Listening... please speak now.',
    notUnderstood: "Sorry, I didn't understand that. You can say things like: check symptoms, hospitals, my records, alerts, or emergency code.",
    micUnsupported: 'Voice is not supported in this browser. Please use Chrome on Android or a desktop browser.',
    goingTo: (label) => `Opening ${label}.`,
    loggedOut: 'You have been logged out.',
    overviewWelcome: (name) => `Welcome ${name}. This is your overview screen. You can say symptoms, hospitals, my records, or alerts.`,
    hospitalsCount: (n) => `There are ${n} hospitals.`,
    alertsCount: (n) => `You have ${n} unread alerts.`,
    recordsCount: (n) => `You have ${n} health records.`,
    referralsCount: (n) => `You have ${n} referrals.`,
    qrHint: 'Tap Generate Emergency QR Code to create a code first responders can scan.',
    symptomsHint: "Tell me what symptoms you're experiencing, by typing or by tapping the microphone.",
    profileHint: 'This is your profile. You can update your name, language and medical details here.',
    bedsAvailable: (n) => `${n} beds available`,
    qrGenerating: 'Generating your emergency QR code, please wait.',
    qrReady: 'Your emergency QR code is ready. First responders can scan it to see your critical medical information.'
  },
  hi: {
    greeting: 'नमस्ते। मैं आपका लाइफवॉल्ट वॉइस सहायक हूं। कभी भी माइक्रोफ़ोन दबाकर बोलें।',
    listening: 'सुन रहा हूं... कृपया अभी बोलें।',
    notUnderstood: 'माफ़ करें, मुझे समझ नहीं आया। आप कह सकते हैं: लक्षण जांचें, अस्पताल, मेरे रिकॉर्ड, अलर्ट, या इमरजेंसी कोड।',
    micUnsupported: 'इस ब्राउज़र में वॉइस समर्थित नहीं है। कृपया Chrome का उपयोग करें।',
    goingTo: (label) => `${label} खोल रहा हूं।`,
    loggedOut: 'आप लॉगआउट हो गए हैं।',
    overviewWelcome: (name) => `स्वागत है ${name}। यह आपकी ओवरव्यू स्क्रीन है। आप कह सकते हैं: लक्षण, अस्पताल, मेरे रिकॉर्ड, या अलर्ट।`,
    hospitalsCount: (n) => `${n} अस्पताल उपलब्ध हैं।`,
    alertsCount: (n) => `आपके पास ${n} अपठित अलर्ट हैं।`,
    recordsCount: (n) => `आपके पास ${n} स्वास्थ्य रिकॉर्ड हैं।`,
    referralsCount: (n) => `आपके पास ${n} रेफरल हैं।`,
    qrHint: 'फर्स्ट रिस्पॉन्डर स्कैन कर सकें, इसके लिए इमरजेंसी क्यूआर कोड जनरेट करें पर टैप करें।',
    symptomsHint: 'अपने लक्षण टाइप करके या माइक्रोफ़ोन दबाकर बताएं।',
    profileHint: 'यह आपकी प्रोफाइल है। आप यहां अपना नाम, भाषा और चिकित्सा विवरण अपडेट कर सकते हैं।',
    bedsAvailable: (n) => `${n} बेड उपलब्ध`,
    qrGenerating: 'आपका इमरजेंसी क्यूआर कोड बन रहा है, कृपया प्रतीक्षा करें।',
    qrReady: 'आपका इमरजेंसी क्यूआर कोड तैयार है। फर्स्ट रिस्पॉन्डर इसे स्कैन करके आपकी जरूरी चिकित्सा जानकारी देख सकते हैं।'
  },
  kn: {
    greeting: 'ನಮಸ್ಕಾರ. ನಾನು ನಿಮ್ಮ ಲೈಫ್‌ವಾಲ್ಟ್ ವಾಯ್ಸ್ ಸಹಾಯಕ. ಯಾವಾಗ ಬೇಕಾದರೂ ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ.',
    listening: 'ಕೇಳುತ್ತಿದ್ದೇನೆ... ದಯವಿಟ್ಟು ಈಗ ಮಾತನಾಡಿ.',
    notUnderstood: 'ಕ್ಷಮಿಸಿ, ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ನೀವು ಹೀಗೆ ಹೇಳಬಹುದು: ರೋಗಲಕ್ಷಣ ಪರೀಕ್ಷೆ, ಆಸ್ಪತ್ರೆ, ನನ್ನ ರೆಕಾರ್ಡ್, ಅಲರ್ಟ್.',
    micUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ವಾಯ್ಸ್ ಬೆಂಬಲಿಸುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು Chrome ಬಳಸಿ.',
    goingTo: (label) => `${label} ತೆರೆಯುತ್ತಿದೆ.`,
    loggedOut: 'ನಿಮ್ಮನ್ನು ಲಾಗ್ ಔಟ್ ಮಾಡಲಾಗಿದೆ.',
    overviewWelcome: (name) => `ಸ್ವಾಗತ ${name}. ಇದು ನಿಮ್ಮ ಅವಲೋಕನ ಪರದೆ. ನೀವು ಹೇಳಬಹುದು: ರೋಗಲಕ್ಷಣ, ಆಸ್ಪತ್ರೆ, ನನ್ನ ರೆಕಾರ್ಡ್, ಅಥವಾ ಅಲರ್ಟ್.`,
    hospitalsCount: (n) => `${n} ಆಸ್ಪತ್ರೆಗಳಿವೆ.`,
    alertsCount: (n) => `ನಿಮಗೆ ${n} ಓದದ ಅಲರ್ಟ್‌ಗಳಿವೆ.`,
    recordsCount: (n) => `ನಿಮಗೆ ${n} ಆರೋಗ್ಯ ರೆಕಾರ್ಡ್‌ಗಳಿವೆ.`,
    referralsCount: (n) => `ನಿಮಗೆ ${n} ರೆಫರಲ್‌ಗಳಿವೆ.`,
    qrHint: 'ಫಸ್ಟ್ ರೆಸ್ಪಾಂಡರ್‌ಗಳು ಸ್ಕ್ಯಾನ್ ಮಾಡಬಹುದಾದ ಕೋಡ್ ರಚಿಸಲು ಎಮರ್ಜೆನ್ಸಿ ಕ್ಯೂಆರ್ ಕೋಡ್ ರಚಿಸಿ ಒತ್ತಿ.',
    symptomsHint: 'ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ ನಿಮ್ಮ ರೋಗಲಕ್ಷಣಗಳನ್ನು ತಿಳಿಸಿ.',
    profileHint: 'ಇದು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್. ಇಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು, ಭಾಷೆ ಮತ್ತು ವೈದ್ಯಕೀಯ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಬಹುದು.',
    bedsAvailable: (n) => `${n} ಬೆಡ್‌ಗಳು ಲಭ್ಯ`,
    qrGenerating: 'ನಿಮ್ಮ ಎಮರ್ಜೆನ್ಸಿ ಕ್ಯೂಆರ್ ಕೋಡ್ ತಯಾರಾಗುತ್ತಿದೆ, ದಯವಿಟ್ಟು ಕಾಯಿರಿ.',
    qrReady: 'ನಿಮ್ಮ ಎಮರ್ಜೆನ್ಸಿ ಕ್ಯೂಆರ್ ಕೋಡ್ ಸಿದ್ಧವಾಗಿದೆ. ಫಸ್ಟ್ ರೆಸ್ಪಾಂಡರ್‌ಗಳು ಇದನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ನಿಮ್ಮ ಅಗತ್ಯ ವೈದ್ಯಕೀಯ ಮಾಹಿತಿ ನೋಡಬಹುದು.'
  },
  ta: {
    greeting: 'வணக்கம். நான் உங்கள் லைஃப்வால்ட் குரல் உதவியாளர். எப்போது வேண்டுமானாலும் மைக்கை அழுத்தி பேசுங்கள்.',
    listening: 'கேட்கிறேன்... இப்போது பேசவும்.',
    notUnderstood: 'மன்னிக்கவும், எனக்கு புரியவில்லை. நீங்கள் சொல்லலாம்: அறிகுறி பரிசோதனை, மருத்துவமனை, என் பதிவுகள், எச்சரிக்கைகள்.',
    micUnsupported: 'இந்த உலாவியில் குரல் ஆதரிக்கப்படவில்லை. Chrome ஐ பயன்படுத்தவும்.',
    goingTo: (label) => `${label} திறக்கிறது.`,
    loggedOut: 'நீங்கள் வெளியேறிவிட்டீர்கள்.',
    overviewWelcome: (name) => `வரவேற்கிறோம் ${name}. இது உங்கள் மேலோட்டப் பார்வை. நீங்கள் சொல்லலாம்: அறிகுறிகள், மருத்துவமனைகள், என் பதிவுகள், அல்லது எச்சரிக்கைகள்.`,
    hospitalsCount: (n) => `${n} மருத்துவமனைகள் உள்ளன.`,
    alertsCount: (n) => `உங்களுக்கு ${n} படிக்காத எச்சரிக்கைகள் உள்ளன.`,
    recordsCount: (n) => `உங்களுக்கு ${n} சுகாதார பதிவுகள் உள்ளன.`,
    referralsCount: (n) => `உங்களுக்கு ${n} பரிந்துரைகள் உள்ளன.`,
    qrHint: 'முதலுதவியாளர்கள் ஸ்கேன் செய்யக்கூடிய குறியீட்டை உருவாக்க அவசர க்யூஆர் குறியீடு உருவாக்கு என்பதை அழுத்தவும்.',
    symptomsHint: 'தட்டச்சு செய்யவும் அல்லது மைக்கை அழுத்தி உங்கள் அறிகுறிகளை கூறவும்.',
    profileHint: 'இது உங்கள் சுயவிவரம். இங்கே உங்கள் பெயர், மொழி மற்றும் மருத்துவ விவரங்களை புதுப்பிக்கலாம்.',
    bedsAvailable: (n) => `${n} படுக்கைகள் உள்ளன`,
    qrGenerating: 'உங்கள் அவசர க்யூஆர் குறியீடு தயாராகிறது, தயவுசெய்து காத்திருக்கவும்.',
    qrReady: 'உங்கள் அவசர க்யூஆர் குறியீடு தயாராக உள்ளது. முதலுதவியாளர்கள் இதை ஸ்கேன் செய்து உங்கள் அவசர மருத்துவத் தகவலைப் பார்க்கலாம்.'
  }
};

// Keyword -> panel/action routing, per language. Kept as simple
// substring matches so noisy transcriptions still often match.
const VA_COMMANDS = {
  symptoms: {
    en: ['symptom', 'check up', 'checkup', 'sick', 'fever', 'pain', 'not well'],
    hi: ['लक्षण', 'बीमार', 'बुखार', 'दर्द'],
    kn: ['ರೋಗಲಕ್ಷಣ', 'ಜ್ವರ', 'ನೋವು'],
    ta: ['அறிகுறி', 'காய்ச்சல்', 'வலி']
  },
  records: {
    en: ['record', 'report', 'prescription', 'vaccination'],
    hi: ['रिकॉर्ड', 'रिपोर्ट', 'प्रिस्क्रिप्शन'],
    kn: ['ರೆಕಾರ್ಡ್', 'ರಿಪೋರ್ಟ್'],
    ta: ['பதிவு', 'அறிக்கை']
  },
  qr: {
    en: ['qr', 'emergency code', 'emergency access'],
    hi: ['क्यूआर', 'इमरजेंसी कोड'],
    kn: ['ಕ್ಯೂಆರ್', 'ಎಮರ್ಜೆನ್ಸಿ'],
    ta: ['க்யூஆர்', 'அவசர குறியீடு']
  },
  hospitals: {
    en: ['hospital', 'clinic'],
    hi: ['अस्पताल', 'क्लिनिक'],
    kn: ['ಆಸ್ಪತ್ರೆ'],
    ta: ['மருத்துவமனை']
  },
  referrals: {
    en: ['referral', 'ambulance'],
    hi: ['रेफरल', 'एम्बुलेंस'],
    kn: ['ರೆಫರಲ್', 'ಆಂಬ್ಯುಲೆನ್ಸ್'],
    ta: ['பரிந்துரை', 'ஆம்புலன்ஸ்']
  },
  alerts: {
    en: ['alert', 'notification'],
    hi: ['अलर्ट', 'सूचना'],
    kn: ['ಅಲರ್ಟ್', 'ಸೂಚನೆ'],
    ta: ['எச்சரிக்கை', 'அறிவிப்பு']
  },
  profile: {
    en: ['profile', 'my account'],
    hi: ['प्रोफाइल'],
    kn: ['ಪ್ರೊಫೈಲ್'],
    ta: ['சுயவிவரம்']
  },
  overview: {
    en: ['home', 'overview', 'dashboard'],
    hi: ['होम', 'डैशबोर्ड'],
    kn: ['ಹೋಮ್', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್'],
    ta: ['முகப்பு', 'டாஷ்போர்டு']
  },
  logout: {
    en: ['log out', 'logout', 'sign out'],
    hi: ['लॉगआउट'],
    kn: ['ಲಾಗ್ ಔಟ್'],
    ta: ['வெளியேறு']
  }
};

// Cache of available browser voices — populated lazily because most
// browsers (Chrome especially) load voices asynchronously, AFTER page
// load. If we build an utterance before this list is ready, the browser
// falls back to a default voice that often can't speak kn-IN / ta-IN
// text at all, so it just stays silent. This was the root cause of
// Kannada/Tamil being skipped on the language-select screen.
let _vaVoices = [];
function _vaRefreshVoices() {
  if (!('speechSynthesis' in window)) return;
  const v = window.speechSynthesis.getVoices();
  if (v && v.length) _vaVoices = v;
}
if ('speechSynthesis' in window) {
  _vaRefreshVoices();
  window.speechSynthesis.onvoiceschanged = _vaRefreshVoices;
}

// Wait (briefly) for the voice list to be populated. Resolves immediately
// if voices are already available.
function _vaWaitForVoices(timeoutMs = 1500) {
  return new Promise((resolve) => {
    _vaRefreshVoices();
    if (_vaVoices.length) return resolve(_vaVoices);
    const start = Date.now();
    const iv = setInterval(() => {
      _vaRefreshVoices();
      if (_vaVoices.length || Date.now() - start > timeoutMs) {
        clearInterval(iv);
        resolve(_vaVoices);
      }
    }, 100);
  });
}

// Pick the best installed voice for a target BCP-47 tag like "kn-IN".
// Falls back from exact locale -> same language family -> null (browser
// default), so we always attach the closest voice we actually have.
function _vaPickVoice(bcp47) {
  if (!_vaVoices.length) return null;
  const exact = _vaVoices.find(v => v.lang && v.lang.toLowerCase() === bcp47.toLowerCase());
  if (exact) return exact;
  const family = bcp47.split('-')[0].toLowerCase();
  const sameLang = _vaVoices.find(v => v.lang && v.lang.toLowerCase().startsWith(family));
  return sameLang || null;
}

const VoiceAssistant = {
  supportsTTS() { return 'speechSynthesis' in window; },
  supportsSTT() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); },

  phrase(key, lang) {
    const l = lang || (window.I18n ? I18n.current() : 'en');
    const p = (VA_PHRASES[l] || VA_PHRASES.en)[key] || VA_PHRASES.en[key];
    return p;
  },

  // Returns true if a real installed voice exists for this language
  // (not just a fallback). Lets the UI warn instead of failing silently.
  async hasVoiceFor(lang) {
    await _vaWaitForVoices();
    const bcp47 = VA_LANG_MAP[lang] || 'en-IN';
    return !!_vaPickVoice(bcp47);
  },

  // Speak arbitrary text aloud in the given (or current) language.
  // Returns a Promise that resolves when speech finishes (or fails).
  //
  // Strategy: use the browser's own voice if this device actually has
  // one installed for the target language (fast, fully offline). If not
  // — which is the common case for Kannada/Tamil on most desktop
  // browsers — fall back to the server-side /api/tts route instead of
  // silently producing no sound. This is why "it only worked in
  // English" before: there was no local Kannada/Tamil voice to use, and
  // nothing was catching that.
  async speak(text, lang) {
    if (!text) return;
    const l = lang || (window.I18n ? I18n.current() : 'en');
    const bcp47 = VA_LANG_MAP[l] || 'en-IN';

    if (this.supportsTTS()) {
      await _vaWaitForVoices();
      const v = _vaPickVoice(bcp47);
      if (v) {
        return new Promise((resolve) => {
          try {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = bcp47;
            u.voice = v;
            u.rate = 0.95;
            u.pitch = 1;
            u.onend = () => resolve();
            u.onerror = () => resolve();
            window.speechSynthesis.speak(u);
          } catch (e) { resolve(); }
        });
      }
    }

    // No local voice for this language on this device — use the
    // server-side TTS fallback so the language is still actually heard.
    return VoiceAssistant._speakViaServer(text, l);
  },

  // Server-side fallback: fetches synthesized audio from /api/tts and
  // plays it. Used automatically whenever the browser has no installed
  // voice for the requested language.
  _speakViaServer(text, lang) {
    return new Promise((resolve) => {
      try {
        if (this._currentAudio) { this._currentAudio.pause(); this._currentAudio = null; }
        const url = `/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`;
        const audio = new Audio(url);
        this._currentAudio = audio;
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      } catch (e) { resolve(); }
    });
  },

  // Listen once and resolve with the transcript (or reject on error/unsupported).
  listenOnce(lang) {
    const l = lang || (window.I18n ? I18n.current() : 'en');
    return new Promise((resolve, reject) => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return reject(new Error('unsupported'));
      const r = new SR();
      r.lang = VA_LANG_MAP[l] || 'en-IN';
      r.interimResults = false;
      r.maxAlternatives = 1;
      r.onresult = (e) => resolve(e.results[0][0].transcript);
      r.onerror = (e) => reject(new Error(e.error || 'speech-error'));
      r.start();
    });
  },

  // Match a spoken transcript against known commands, across all languages
  // (users sometimes get transcribed in a different script than expected).
  matchCommand(transcript) {
    const t = (transcript || '').toLowerCase();
    for (const [action, byLang] of Object.entries(VA_COMMANDS)) {
      for (const words of Object.values(byLang)) {
        if (words.some(w => t.includes(w.toLowerCase()))) return action;
      }
    }
    return null;
  },

  // Speak a list of short items aloud, one after another as one utterance.
  speakList(intro, items, lang) {
    const text = [intro, ...items].filter(Boolean).join('. ');
    this.speak(text, lang);
  },

  // Mounts a floating mic button (bottom-right) that, on tap: speaks a
  // short prompt, listens once, then hands the transcript to onCommand.
  mountFloatingButton(onCommand) {
    if (document.getElementById('vaFloatBtn')) return; // already mounted
    const btn = document.createElement('button');
    btn.id = 'vaFloatBtn';
    btn.title = 'Voice Assistant';
    btn.textContent = '🎙️';
    btn.style.cssText = `
      position:fixed; bottom:22px; right:22px; z-index:9999;
      width:60px; height:60px; border-radius:50%; border:none;
      background:#12266b; color:#fff; font-size:26px; cursor:pointer;
      box-shadow:0 4px 16px rgba(0,0,0,.3);
    `;
    document.body.appendChild(btn);

    btn.addEventListener('click', async () => {
      if (!VoiceAssistant.supportsSTT()) {
        VoiceAssistant.speak(VoiceAssistant.phrase('micUnsupported'));
        showToast && showToast(VoiceAssistant.phrase('micUnsupported'));
        return;
      }
      btn.style.background = '#c0392b';
      VoiceAssistant.speak(VoiceAssistant.phrase('listening'));
      try {
        // give the "listening" phrase a moment before opening the mic
        await new Promise(r => setTimeout(r, 900));
        const transcript = await VoiceAssistant.listenOnce();
        const action = VoiceAssistant.matchCommand(transcript);
        if (action && onCommand) {
          onCommand(action, transcript);
        } else {
          VoiceAssistant.speak(VoiceAssistant.phrase('notUnderstood'));
          showToast && showToast(`Heard: "${transcript}"`);
        }
      } catch (e) {
        showToast && showToast('Could not hear you clearly. Please try again.');
      } finally {
        btn.style.background = '#12266b';
      }
    });
  }
};

window.VoiceAssistant = VoiceAssistant;
