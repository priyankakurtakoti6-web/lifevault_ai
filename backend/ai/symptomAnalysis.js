// ============================================================
// AI & INTELLIGENCE LAYER — NLP Symptom Analysis
// Rule/keyword-based NLP engine (deterministic, explainable,
// works fully offline — ideal for rural low-connectivity use).
// Swappable later for a transformer model behind the same
// analyze() interface.
// ============================================================

// Symptom knowledge base: keyword -> { system, severityWeight, urgentFlag }
const SYMPTOM_KB = [
  { keywords: ['chest pain', 'chest tightness', 'chest pressure'], label: 'Chest Pain', system: 'Cardiac', weight: 9, urgent: true },
  { keywords: ['difficulty breathing', 'shortness of breath', 'breathless', 'cant breathe', "can't breathe"], label: 'Breathing Difficulty', system: 'Respiratory', weight: 9, urgent: true },
  { keywords: ['unconscious', 'unresponsive', 'fainted', 'faint', 'blackout'], label: 'Loss of Consciousness', system: 'Neurological', weight: 10, urgent: true },
  { keywords: ['severe bleeding', 'heavy bleeding', 'bleeding a lot', 'hemorrhage'], label: 'Severe Bleeding', system: 'Trauma', weight: 10, urgent: true },
  { keywords: ['seizure', 'convulsion', 'fits'], label: 'Seizure', system: 'Neurological', weight: 10, urgent: true },
  { keywords: ['stroke', 'face drooping', 'slurred speech', 'one side weak'], label: 'Stroke Symptoms', system: 'Neurological', weight: 10, urgent: true },
  { keywords: ['snake bite', 'snakebite'], label: 'Snake Bite', system: 'Trauma', weight: 10, urgent: true },
  { keywords: ['high fever', 'fever above 103', 'very high temperature'], label: 'High Fever', system: 'Infectious', weight: 7, urgent: false },
  { keywords: ['fever', 'temperature', 'chills'], label: 'Fever', system: 'Infectious', weight: 4, urgent: false },
  { keywords: ['severe abdominal pain', 'stomach pain severe', 'belly pain severe'], label: 'Severe Abdominal Pain', system: 'Gastrointestinal', weight: 8, urgent: true },
  { keywords: ['abdominal pain', 'stomach pain', 'belly pain', 'stomach ache'], label: 'Abdominal Pain', system: 'Gastrointestinal', weight: 4, urgent: false },
  { keywords: ['vomiting blood', 'blood in vomit'], label: 'Vomiting Blood', system: 'Gastrointestinal', weight: 9, urgent: true },
  { keywords: ['vomiting', 'nausea', 'throwing up'], label: 'Vomiting', system: 'Gastrointestinal', weight: 3, urgent: false },
  { keywords: ['diarrhea', 'loose motion', 'loose motions'], label: 'Diarrhea', system: 'Gastrointestinal', weight: 3, urgent: false },
  { keywords: ['severe headache', 'worst headache'], label: 'Severe Headache', system: 'Neurological', weight: 7, urgent: false },
  { keywords: ['headache'], label: 'Headache', system: 'Neurological', weight: 2, urgent: false },
  { keywords: ['pregnant', 'pregnancy', 'labor pain', 'labour pain'], label: 'Pregnancy Related', system: 'Obstetric', weight: 6, urgent: false },
  { keywords: ['bleeding during pregnancy', 'pregnant bleeding'], label: 'Pregnancy Bleeding', system: 'Obstetric', weight: 10, urgent: true },
  { keywords: ['broken bone', 'fracture', 'deformed limb'], label: 'Suspected Fracture', system: 'Trauma', weight: 6, urgent: false },
  { keywords: ['burn', 'burnt', 'burns'], label: 'Burn Injury', system: 'Trauma', weight: 5, urgent: false },
  { keywords: ['cough', 'coughing'], label: 'Cough', system: 'Respiratory', weight: 2, urgent: false },
  { keywords: ['cold', 'runny nose', 'sneezing'], label: 'Common Cold', system: 'Respiratory', weight: 1, urgent: false },
  { keywords: ['body pain', 'body ache', 'weakness', 'fatigue', 'tired'], label: 'Body Ache / Fatigue', system: 'General', weight: 2, urgent: false },
  { keywords: ['rash', 'skin rash', 'itching'], label: 'Skin Rash', system: 'Dermatological', weight: 2, urgent: false },
  { keywords: ['dizziness', 'dizzy', 'vertigo'], label: 'Dizziness', system: 'Neurological', weight: 4, urgent: false },
  { keywords: ['blurred vision', 'vision loss', 'cant see'], label: 'Vision Problem', system: 'Neurological', weight: 6, urgent: false },
  { keywords: ['chest injury', 'accident', 'road accident', 'trauma'], label: 'Accident / Trauma', system: 'Trauma', weight: 8, urgent: true },
  { keywords: ['diabetes', 'sugar level', 'blood sugar'], label: 'Diabetes Related', system: 'Endocrine', weight: 4, urgent: false },
  { keywords: ['chest cold', 'wheeze', 'wheezing'], label: 'Wheezing', system: 'Respiratory', weight: 5, urgent: false }
];

// Multi-language keyword aliases -> normalize to English tokens.
//
// IMPORTANT: these must include the actual native SCRIPT words (Kannada /
// Devanagari / Tamil Unicode), not just romanized spellings. Voice input
// (Web Speech API with lang=kn-IN/hi-IN/ta-IN) and native-language typing
// both produce real script text — e.g. "ಜ್ವರ", not "jwara" — so a
// romanized-only alias list matches nothing a real Kannada speaker says
// or types, and every case silently falls through to "not recognized"
// regardless of severity. Both script and common romanized forms are
// kept below so typed transliterations still work too.
const LANGUAGE_ALIASES = {
  hi: {
    // fever
    'बुखार': 'fever', 'तेज़ बुखार': 'high fever', 'तेज बुखार': 'high fever', 'bukhar': 'fever',
    // headache
    'सिर दर्द': 'headache', 'सरदर्द': 'headache', 'sar dard': 'headache',
    // abdominal / stomach pain
    'पेट दर्द': 'stomach pain', 'पेट में दर्द': 'stomach pain', 'pet dard': 'stomach pain',
    // chest pain
    'सीने में दर्द': 'chest pain', 'छाती में दर्द': 'chest pain',
    // breathing difficulty
    'सांस लेने में तकलीफ': 'breathing difficulty', 'सांस फूलना': 'breathing difficulty', 'saans': 'breathing difficulty',
    // unconscious / fainted
    'बेहोश': 'unconscious', 'behosh': 'unconscious',
    // bleeding
    'खून बहना': 'bleeding', 'ज्यादा खून बहना': 'heavy bleeding', 'खून': 'bleeding', 'khoon': 'bleeding',
    // vomiting
    'उल्टी': 'vomiting', 'ulti': 'vomiting',
    // diarrhea
    'दस्त': 'diarrhea', 'पतले दस्त': 'diarrhea',
    // cough / cold
    'खांसी': 'cough', 'khansi': 'cough', 'जुकाम': 'cold', 'सर्दी': 'cold',
    // body ache / weakness
    'शरीर दर्द': 'body pain', 'कमजोरी': 'weakness', 'थकान': 'fatigue',
    // dizziness
    'चक्कर': 'dizziness', 'चक्कर आना': 'dizziness',
    // accident / trauma
    'दुर्घटना': 'accident', 'चोट': 'accident', 'chot': 'accident',
    // snake bite
    'सांप का काटना': 'snake bite', 'सांप ने काटा': 'snake bite',
    // seizure
    'दौरा': 'seizure', 'मिर्गी का दौरा': 'seizure',
    // burn
    'जलना': 'burn', 'जल गया': 'burn',
    // fracture
    'हड्डी टूटना': 'fracture', 'हड्डी टूट गई': 'fracture',
    // pregnancy
    'गर्भवती': 'pregnant', 'प्रसव पीड़ा': 'labor pain',
    // rash / itching
    'खुजली': 'itching', 'चकत्ते': 'rash',
    // diabetes
    'शुगर': 'blood sugar', 'मधुमेह': 'diabetes'
  },
  kn: {
    // fever
    'ಜ್ವರ': 'fever', 'ತೀವ್ರ ಜ್ವರ': 'high fever', 'jwara': 'fever',
    // headache
    'ತಲೆ ನೋವು': 'headache', 'ತಲೆನೋವು': 'headache', 'thale novu': 'headache',
    // abdominal / stomach pain
    'ಹೊಟ್ಟೆ ನೋವು': 'stomach pain', 'ಹೊಟ್ಟೆನೋವು': 'stomach pain', 'hotte novu': 'stomach pain',
    // chest pain
    'ಎದೆ ನೋವು': 'chest pain', 'ಎದೆನೋವು': 'chest pain',
    // breathing difficulty
    'ಉಸಿರಾಟದ ತೊಂದರೆ': 'breathing difficulty', 'ಉಸಿರಾಟ ತೊಂದರೆ': 'breathing difficulty', 'usiraduva': 'breathing difficulty',
    // unconscious / fainted
    'ಪ್ರಜ್ಞೆ ತಪ್ಪಿದೆ': 'unconscious', 'ಮೂರ್ಛೆ': 'fainted',
    // bleeding
    'ರಕ್ತಸ್ರಾವ': 'bleeding', 'ಭಾರಿ ರಕ್ತಸ್ರಾವ': 'heavy bleeding', 'rakta': 'bleeding',
    // vomiting
    'ವಾಂತಿ': 'vomiting', 'vanti': 'vomiting',
    // diarrhea
    'ಭೇದಿ': 'diarrhea', 'ಅತಿಸಾರ': 'diarrhea',
    // cough / cold
    'ಕೆಮ್ಮು': 'cough', 'kemmu': 'cough', 'ನೆಗಡಿ': 'cold', 'ಶೀತ': 'cold',
    // body ache / weakness
    'ಮೈ ಕೈ ನೋವು': 'body pain', 'ಆಯಾಸ': 'fatigue', 'ಸುಸ್ತು': 'weakness',
    // dizziness
    'ತಲೆ ತಿರುಗುವಿಕೆ': 'dizziness', 'ತಲೆಸುತ್ತು': 'dizziness',
    // accident / trauma
    'ಅಪಘಾತ': 'accident',
    // snake bite
    'ಹಾವು ಕಡಿತ': 'snake bite',
    // seizure
    'ಸೆಳವು': 'seizure', 'ಫಿಟ್ಸ್': 'seizure',
    // burn
    'ಸುಟ್ಟ ಗಾಯ': 'burn', 'ಸುಟ್ಟಿದೆ': 'burn',
    // fracture
    'ಮೂಳೆ ಮುರಿತ': 'fracture',
    // pregnancy
    'ಗರ್ಭಿಣಿ': 'pregnant', 'ಹೆರಿಗೆ ನೋವು': 'labor pain',
    // rash / itching
    'ತುರಿಕೆ': 'itching', 'ದದ್ದು': 'rash',
    // diabetes
    'ಸಕ್ಕರೆ ಕಾಯಿಲೆ': 'diabetes', 'ಮಧುಮೇಹ': 'diabetes'
  },
  ta: {
    // fever
    'காய்ச்சல்': 'fever', 'கடுமையான காய்ச்சல்': 'high fever', 'kaaichal': 'fever',
    // headache
    'தலைவலி': 'headache', 'thalai vali': 'headache',
    // abdominal / stomach pain
    'வயிற்று வலி': 'stomach pain', 'vayitru vali': 'stomach pain',
    // chest pain
    'மார்பு வலி': 'chest pain', 'நெஞ்சு வலி': 'chest pain',
    // breathing difficulty
    'மூச்சு திணறல்': 'breathing difficulty', 'மூச்சு விட சிரமம்': 'breathing difficulty', 'meemoochu': 'breathing difficulty',
    // unconscious / fainted
    'மயக்கம்': 'unconscious', 'மயங்கி விழுதல்': 'fainted',
    // bleeding
    'இரத்தப்போக்கு': 'bleeding', 'அதிக இரத்தப்போக்கு': 'heavy bleeding', 'irathaporital': 'bleeding',
    // vomiting
    'வாந்தி': 'vomiting', 'vandhi': 'vomiting',
    // diarrhea
    'வயிற்றுப்போக்கு': 'diarrhea', 'பேதி': 'diarrhea',
    // cough / cold
    'இருமல்': 'cough', 'irumal': 'cough', 'சளி': 'cold',
    // body ache / weakness
    'உடல் வலி': 'body pain', 'சோர்வு': 'fatigue', 'சோர்வாக': 'weakness',
    // dizziness
    'தலைச்சுற்றல்': 'dizziness',
    // accident / trauma
    'விபத்து': 'accident',
    // snake bite
    'பாம்பு கடி': 'snake bite',
    // seizure
    'வலிப்பு': 'seizure',
    // burn
    'தீக்காயம்': 'burn',
    // fracture
    'எலும்பு முறிவு': 'fracture',
    // pregnancy
    'கர்ப்பிணி': 'pregnant', 'பிரசவ வலி': 'labor pain',
    // rash / itching
    'அரிப்பு': 'itching', 'சொறி': 'rash',
    // diabetes
    'சர்க்கரை நோய்': 'diabetes'
  }
};

function normalizeText(text, language) {
  let t = text.toLowerCase().trim();
  const aliases = LANGUAGE_ALIASES[language] || {};
  Object.entries(aliases).forEach(([local, eng]) => {
    if (t.includes(local)) t += ` ${eng}`;
  });
  return t;
}

function analyze(rawText, language = 'en') {
  const text = normalizeText(rawText || '', language);
  const matches = [];
  for (const entry of SYMPTOM_KB) {
    for (const kw of entry.keywords) {
      if (text.includes(kw)) {
        matches.push(entry);
        break;
      }
    }
  }
  // de-duplicate by label, keep highest weight
  const seen = new Map();
  matches.forEach(m => {
    if (!seen.has(m.label) || seen.get(m.label).weight < m.weight) seen.set(m.label, m);
  });
  const uniqueMatches = Array.from(seen.values());

  if (uniqueMatches.length === 0) {
    return {
      recognized: false,
      symptoms: [],
      systemsInvolved: [],
      maxWeight: 1,
      anyUrgent: false,
      summary: 'No specific symptoms recognized. Please describe symptoms in more detail, or consult a health worker directly.'
    };
  }

  const systemsInvolved = [...new Set(uniqueMatches.map(m => m.system))];
  const maxWeight = Math.max(...uniqueMatches.map(m => m.weight));
  const anyUrgent = uniqueMatches.some(m => m.urgent);

  return {
    recognized: true,
    symptoms: uniqueMatches.map(m => ({ label: m.label, system: m.system, weight: m.weight, urgent: m.urgent })),
    systemsInvolved,
    maxWeight,
    anyUrgent,
    summary: `Detected ${uniqueMatches.length} symptom(s): ${uniqueMatches.map(m => m.label).join(', ')}.`
  };
}

module.exports = { analyze, SYMPTOM_KB };
