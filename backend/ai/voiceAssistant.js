// ============================================================
// AI & INTELLIGENCE LAYER — Voice Assistant
// Produces short, speakable health guidance responses in the
// selected language, meant to be read aloud by the frontend's
// Web Speech API (SpeechSynthesis). Combines outputs from the
// other AI engines into one conversational reply.
// ============================================================

const TEMPLATES = {
  en: {
    greeting: 'Hello, I am your LifeVault health assistant. Please tell me your symptoms.',
    riskHigh: 'This looks serious. Please go to the nearest hospital immediately or call an ambulance.',
    riskMedium: 'Please visit your nearest health center within 24 hours.',
    riskLow: 'Your symptoms seem mild. Rest and monitor. Contact a health worker if it gets worse.',
    notUnderstood: 'I could not understand the symptoms clearly. Could you describe how you are feeling?'
  },
  hi: {
    greeting: 'नमस्ते, मैं आपका लाइफवॉल्ट स्वास्थ्य सहायक हूं। कृपया अपने लक्षण बताएं।',
    riskHigh: 'यह गंभीर लग रहा है। कृपया तुरंत नज़दीकी अस्पताल जाएं या एम्बुलेंस बुलाएं।',
    riskMedium: 'कृपया 24 घंटे के भीतर अपने नज़दीकी स्वास्थ्य केंद्र जाएं।',
    riskLow: 'आपके लक्षण हल्के लगते हैं। आराम करें और निगरानी रखें।',
    notUnderstood: 'मुझे लक्षण स्पष्ट रूप से समझ नहीं आए। कृपया फिर से बताएं।'
  },
  kn: {
    greeting: 'ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮ ಲೈಫ್‌ವಾಲ್ಟ್ ಆರೋಗ್ಯ ಸಹಾಯಕ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಲಕ್ಷಣಗಳನ್ನು ತಿಳಿಸಿ.',
    riskHigh: 'ಇದು ಗಂಭೀರವಾಗಿ ಕಾಣುತ್ತದೆ. ದಯವಿಟ್ಟು ತಕ್ಷಣ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗಿ ಅಥವಾ ಆಂಬ್ಯುಲೆನ್ಸ್ ಕರೆಯಿರಿ.',
    riskMedium: 'ದಯವಿಟ್ಟು 24 ಗಂಟೆಗಳ ಒಳಗೆ ಹತ್ತಿರದ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.',
    riskLow: 'ನಿಮ್ಮ ಲಕ್ಷಣಗಳು ಸೌಮ್ಯವಾಗಿ ಕಾಣುತ್ತವೆ. ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ ಮತ್ತು ಗಮನಿಸಿ.',
    notUnderstood: 'ಲಕ್ಷಣಗಳು ಸ್ಪಷ್ಟವಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ತಿಳಿಸಿ.'
  },
  ta: {
    greeting: 'வணக்கம், நான் உங்கள் லைஃப்வால்ட் சுகாதார உதவியாளர். உங்கள் அறிகுறிகளை தெரிவிக்கவும்.',
    riskHigh: 'இது கடுமையாகத் தெரிகிறது. உடனடியாக அருகிலுள்ள மருத்துவமனைக்குச் செல்லவும் அல்லது ஆம்புலன்ஸை அழைக்கவும்.',
    riskMedium: 'தயவுசெய்து 24 மணி நேரத்திற்குள் அருகிலுள்ள சுகாதார நிலையத்திற்குச் செல்லவும்.',
    riskLow: 'உங்கள் அறிகுறிகள் லேசானதாகத் தெரிகிறது. ஓய்வு எடுத்து கண்காணிக்கவும்.',
    notUnderstood: 'அறிகுறிகள் தெளிவாகப் புரியவில்லை. மீண்டும் தெரிவிக்கவும்.'
  }
};

function getGreeting(language = 'en') {
  return (TEMPLATES[language] || TEMPLATES.en).greeting;
}

function buildVoiceReply({ symptomResult, riskResult, language = 'en' }) {
  const t = TEMPLATES[language] || TEMPLATES.en;
  if (!symptomResult.recognized) {
    return { text: t.notUnderstood, language };
  }
  let riskText = t.riskLow;
  if (riskResult.riskLevel === 'High') riskText = t.riskHigh;
  else if (riskResult.riskLevel === 'Medium') riskText = t.riskMedium;

  return {
    text: `${symptomResult.summary} ${riskText}`,
    language,
    riskLevel: riskResult.riskLevel
  };
}

module.exports = { getGreeting, buildVoiceReply, TEMPLATES };
