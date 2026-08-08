// ============================================================
// LIFEVAULT AI — Shared frontend helpers
// API client | Auth/session | Multi-language | Voice input
// ============================================================
const API_BASE = '/api';

// ---------------- API client ----------------
const Api = {
  token() { return localStorage.getItem('lv_token'); },
  headers(extra = {}) {
    const h = { 'Content-Type': 'application/json', ...extra };
    const t = Api.token();
    if (t) h['Authorization'] = `Bearer ${t}`;
    return h;
  },
  async request(method, path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: Api.headers(),
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    let data;
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  },
  get(path) { return Api.request('GET', path); },
  post(path, body) { return Api.request('POST', path, body); },
  put(path, body) { return Api.request('PUT', path, body); },
  del(path) { return Api.request('DELETE', path); }
};

// ---------------- Auth / session ----------------
const Auth = {
  setSession(user, token) {
    localStorage.setItem('lv_token', token);
    localStorage.setItem('lv_user', JSON.stringify(user));
  },
  getUser() {
    try { return JSON.parse(localStorage.getItem('lv_user') || 'null'); } catch (e) { return null; }
  },
  logout() {
    localStorage.removeItem('lv_token');
    localStorage.removeItem('lv_user');
    window.location.href = '/index.html';
  },
  requireAuth() {
    if (!Api.token() || !Auth.getUser()) {
      window.location.href = '/index.html';
      return null;
    }
    return Auth.getUser();
  },
  redirectIfLoggedIn() {
    if (Api.token() && Auth.getUser()) {
      window.location.href = '/pages/dashboard.html';
    }
  }
};

// ---------------- Multi-language (basic UI translation) ----------------
const LANGS = {
  en: { name: 'English' },
  hi: { name: 'हिन्दी' },
  kn: { name: 'ಕನ್ನಡ' },
  ta: { name: 'தமிழ்' }
};

const I18N = {
  en: {
    tagline: 'AI-Powered Rural Healthcare Triage and Referral System',
    login: 'Login', register: 'Register', logout: 'Logout',
    name: 'Full Name', phone: 'Phone Number', password: 'Password', role: 'I am a',
    getStarted: 'Get Started', welcome: 'Welcome back',
    describeSymptoms: 'Describe your symptoms...', send: 'Send',
    dashboard: 'Dashboard',
    // Sidebar / panel titles
    panel_overview: 'Overview', panel_symptoms: 'Symptom Checker', panel_records: 'Health Records',
    panel_qr: 'QR Emergency Access', panel_hospitals: 'Hospitals', panel_referrals: 'Referral Dashboard',
    panel_alerts: 'Alerts', panel_profile: 'Profile',
    // Overview
    welcomeComma: 'Welcome,', appTagline: 'LifeVault AI — Rural Healthcare Triage and Referral System',
    quickActions: 'Quick Actions', recentAlerts: 'Recent Alerts', viewAll: 'View all →',
    loading: 'Loading...', listen: 'Listen',
    // Symptom checker
    symptomInputTitle: 'Symptom Input & AI Chat',
    symptomInputSub: 'Describe symptoms in your own words. Our AI performs NLP analysis, risk scoring, and suggests nearby hospitals.',
    // Records
    healthRecords: 'Health Records', healthRecordsSub: 'Medical history, reports, prescriptions and vaccination records.',
    addRecord: 'Add a Record', type: 'Type', title: 'Title', descDocText: 'Description / Document Text',
    addRecordBtn: 'Add Record', explainOcr: 'Explain with OCR & NLP', history: 'History',
    // QR
    qrSub: 'Generate a QR code that first responders can scan for instant access to your critical health information — no login required.',
    genQrBtn: 'Generate Emergency QR Code', generating: 'Generating...',
    qrScanHint: 'Scan this code to view emergency medical info. Share or print for wallet/phone lock screen.',
    regenerate: 'Regenerate', tryAgain: 'Try Again',
    // Hospitals
    hospitalDashboard: 'Hospital Referral Dashboard', hospitalDashboardSub: 'Facilities, specialties, bed availability, and emergency capability.',
    registerHospitalTitle: 'Register / Update Hospital', saveHospitalBtn: 'Save Hospital',
    findNearestBtn: '📍 Find Nearest Hospitals (GPS)', locatingYou: 'Getting your location...',
    nearestHospitalsTitle: 'Nearest Hospitals For You', locationUnavailable: 'Could not get your location. Please allow location access and try again.',
    noNearbyHospitals: 'No matching hospitals found nearby.', kmAway: 'km away', bedsAvailableLabel: 'beds available',
    basedOnTriage: 'Ranked by distance, matching specialty and current risk level.',
    // Referrals
    referralsTitle: 'Referrals', createReferralTitle: 'Create Referral', hospitalLabel: 'Hospital',
    riskLevelLabel: 'Risk Level', reasonLabel: 'Reason', needsAmbulanceLabel: 'Needs ambulance',
    createReferralBtn: 'Create Referral', selectHospitalOpt: 'Select hospital...',
    filterAll: 'All', filterPending: 'Pending', filterAccepted: 'Accepted', filterInTransit: 'In Transit',
    filterAdmitted: 'Admitted', filterCompleted: 'Completed',
    colHospital: 'Hospital', colRisk: 'Risk', colReason: 'Reason', colAmbulance: 'Ambulance', colStatus: 'Status', colDate: 'Date',
    // Alerts
    alertsTitle: 'Alerts & Notifications', alertsSub: 'Real-time updates on triage, referrals and bed availability.',
    // Profile
    preferredLanguage: 'Language', age: 'Age', bloodGroup: 'Blood Group', allergies: 'Allergies',
    chronicConditions: 'Chronic Conditions (comma-separated)', emergencyContact: 'Emergency Contact',
    saveProfile: 'Save Profile', profileUpdated: 'Profile updated.'
  },
  hi: {
    tagline: 'एआई-संचालित ग्रामीण स्वास्थ्य ट्राइएज और रेफरल प्रणाली',
    login: 'लॉगिन', register: 'पंजीकरण', logout: 'लॉगआउट',
    name: 'पूरा नाम', phone: 'फ़ोन नंबर', password: 'पासवर्ड', role: 'मैं हूँ',
    getStarted: 'शुरू करें', welcome: 'वापसी पर स्वागत है',
    describeSymptoms: 'अपने लक्षण बताएं...', send: 'भेजें',
    dashboard: 'डैशबोर्ड',
    panel_overview: 'ओवरव्यू', panel_symptoms: 'लक्षण जांच', panel_records: 'स्वास्थ्य रिकॉर्ड',
    panel_qr: 'क्यूआर इमरजेंसी एक्सेस', panel_hospitals: 'अस्पताल', panel_referrals: 'रेफरल डैशबोर्ड',
    panel_alerts: 'अलर्ट', panel_profile: 'प्रोफाइल',
    welcomeComma: 'स्वागत है,', appTagline: 'लाइफवॉल्ट एआई — ग्रामीण स्वास्थ्य ट्राइएज और रेफरल प्रणाली',
    quickActions: 'त्वरित कार्य', recentAlerts: 'हाल के अलर्ट', viewAll: 'सभी देखें →',
    loading: 'लोड हो रहा है...', listen: 'सुनें',
    symptomInputTitle: 'लक्षण इनपुट और एआई चैट',
    symptomInputSub: 'अपने शब्दों में लक्षण बताएं। हमारा एआई एनएलपी विश्लेषण, जोखिम स्कोरिंग करता है और पास के अस्पताल सुझाता है।',
    healthRecords: 'स्वास्थ्य रिकॉर्ड', healthRecordsSub: 'चिकित्सा इतिहास, रिपोर्ट, प्रिस्क्रिप्शन और टीकाकरण रिकॉर्ड।',
    addRecord: 'रिकॉर्ड जोड़ें', type: 'प्रकार', title: 'शीर्षक', descDocText: 'विवरण / दस्तावेज़ पाठ',
    addRecordBtn: 'रिकॉर्ड जोड़ें', explainOcr: 'ओसीआर और एनएलपी से समझाएं', history: 'इतिहास',
    qrSub: 'एक क्यूआर कोड बनाएं जिसे फर्स्ट रिस्पॉन्डर स्कैन करके आपकी जरूरी स्वास्थ्य जानकारी तुरंत देख सकें — लॉगिन की आवश्यकता नहीं।',
    genQrBtn: 'इमरजेंसी क्यूआर कोड बनाएं', generating: 'बन रहा है...',
    qrScanHint: 'इमरजेंसी मेडिकल जानकारी देखने के लिए इस कोड को स्कैन करें। वॉलेट/फोन लॉक स्क्रीन के लिए शेयर या प्रिंट करें।',
    regenerate: 'फिर से बनाएं', tryAgain: 'फिर कोशिश करें',
    hospitalDashboard: 'अस्पताल रेफरल डैशबोर्ड', hospitalDashboardSub: 'सुविधाएं, विशेषज्ञताएं, बेड उपलब्धता और इमरजेंसी क्षमता।',
    registerHospitalTitle: 'अस्पताल पंजीकृत / अपडेट करें', saveHospitalBtn: 'अस्पताल सहेजें',
    findNearestBtn: '📍 निकटतम अस्पताल खोजें (जीपीएस)', locatingYou: 'आपका स्थान प्राप्त किया जा रहा है...',
    nearestHospitalsTitle: 'आपके लिए निकटतम अस्पताल', locationUnavailable: 'आपका स्थान प्राप्त नहीं हो सका। कृपया लोकेशन एक्सेस की अनुमति दें और फिर कोशिश करें।',
    noNearbyHospitals: 'आस-पास कोई उपयुक्त अस्पताल नहीं मिला।', kmAway: 'किमी दूर', bedsAvailableLabel: 'बेड उपलब्ध',
    basedOnTriage: 'दूरी, विशेषज्ञता मिलान और वर्तमान जोखिम स्तर के अनुसार क्रमबद्ध।',
    referralsTitle: 'रेफरल', createReferralTitle: 'रेफरल बनाएं', hospitalLabel: 'अस्पताल',
    riskLevelLabel: 'जोखिम स्तर', reasonLabel: 'कारण', needsAmbulanceLabel: 'एम्बुलेंस चाहिए',
    createReferralBtn: 'रेफरल बनाएं', selectHospitalOpt: 'अस्पताल चुनें...',
    filterAll: 'सभी', filterPending: 'लंबित', filterAccepted: 'स्वीकृत', filterInTransit: 'रास्ते में',
    filterAdmitted: 'भर्ती', filterCompleted: 'पूर्ण',
    colHospital: 'अस्पताल', colRisk: 'जोखिम', colReason: 'कारण', colAmbulance: 'एम्बुलेंस', colStatus: 'स्थिति', colDate: 'तारीख',
    alertsTitle: 'अलर्ट और सूचनाएं', alertsSub: 'ट्राइएज, रेफरल और बेड उपलब्धता पर रीयल-टाइम अपडेट।',
    preferredLanguage: 'भाषा', age: 'आयु', bloodGroup: 'ब्लड ग्रुप', allergies: 'एलर्जी',
    chronicConditions: 'पुरानी बीमारियां (कॉमा से अलग करें)', emergencyContact: 'इमरजेंसी संपर्क',
    saveProfile: 'प्रोफाइल सहेजें', profileUpdated: 'प्रोफाइल अपडेट हो गई।'
  },
  kn: {
    tagline: 'ಎಐ ಆಧಾರಿತ ಗ್ರಾಮೀಣ ಆರೋಗ್ಯ ಟ್ರಯಾಜ್ ಮತ್ತು ರೆಫರಲ್ ವ್ಯವಸ್ಥೆ',
    login: 'ಲಾಗಿನ್', register: 'ನೋಂದಣಿ', logout: 'ಲಾಗ್ಔಟ್',
    name: 'ಪೂರ್ಣ ಹೆಸರು', phone: 'ಫೋನ್ ಸಂಖ್ಯೆ', password: 'ಪಾಸ್‌ವರ್ಡ್', role: 'ನಾನು',
    getStarted: 'ಪ್ರಾರಂಭಿಸಿ', welcome: 'ಮತ್ತೆ ಸ್ವಾಗತ',
    describeSymptoms: 'ನಿಮ್ಮ ರೋಗಲಕ್ಷಣಗಳನ್ನು ವಿವರಿಸಿ...', send: 'ಕಳುಹಿಸಿ',
    dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    panel_overview: 'ಅವಲೋಕನ', panel_symptoms: 'ರೋಗಲಕ್ಷಣ ಪರೀಕ್ಷೆ', panel_records: 'ಆರೋಗ್ಯ ರೆಕಾರ್ಡ್‌ಗಳು',
    panel_qr: 'ಕ್ಯೂಆರ್ ಎಮರ್ಜೆನ್ಸಿ ಆಕ್ಸೆಸ್', panel_hospitals: 'ಆಸ್ಪತ್ರೆಗಳು', panel_referrals: 'ರೆಫರಲ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    panel_alerts: 'ಅಲರ್ಟ್‌ಗಳು', panel_profile: 'ಪ್ರೊಫೈಲ್',
    welcomeComma: 'ಸ್ವಾಗತ,', appTagline: 'ಲೈಫ್‌ವಾಲ್ಟ್ ಎಐ — ಗ್ರಾಮೀಣ ಆರೋಗ್ಯ ಟ್ರಯಾಜ್ ಮತ್ತು ರೆಫರಲ್ ವ್ಯವಸ್ಥೆ',
    quickActions: 'ತ್ವರಿತ ಕ್ರಿಯೆಗಳು', recentAlerts: 'ಇತ್ತೀಚಿನ ಅಲರ್ಟ್‌ಗಳು', viewAll: 'ಎಲ್ಲಾ ನೋಡಿ →',
    loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...', listen: 'ಕೇಳಿ',
    symptomInputTitle: 'ರೋಗಲಕ್ಷಣ ಇನ್‌ಪುಟ್ ಮತ್ತು ಎಐ ಚಾಟ್',
    symptomInputSub: 'ನಿಮ್ಮ ಸ್ವಂತ ಮಾತುಗಳಲ್ಲಿ ರೋಗಲಕ್ಷಣಗಳನ್ನು ವಿವರಿಸಿ. ನಮ್ಮ ಎಐ ಎನ್‌ಎಲ್‌ಪಿ ವಿಶ್ಲೇಷಣೆ, ಅಪಾಯದ ಸ್ಕೋರಿಂಗ್ ಮಾಡಿ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳನ್ನು ಸೂಚಿಸುತ್ತದೆ.',
    healthRecords: 'ಆರೋಗ್ಯ ರೆಕಾರ್ಡ್‌ಗಳು', healthRecordsSub: 'ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ, ವರದಿಗಳು, ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಮತ್ತು ಲಸಿಕಾ ದಾಖಲೆಗಳು.',
    addRecord: 'ರೆಕಾರ್ಡ್ ಸೇರಿಸಿ', type: 'ಪ್ರಕಾರ', title: 'ಶೀರ್ಷಿಕೆ', descDocText: 'ವಿವರಣೆ / ದಾಖಲೆ ಪಠ್ಯ',
    addRecordBtn: 'ರೆಕಾರ್ಡ್ ಸೇರಿಸಿ', explainOcr: 'ಒಸಿಆರ್ ಮತ್ತು ಎನ್‌ಎಲ್‌ಪಿ ಮೂಲಕ ವಿವರಿಸಿ', history: 'ಇತಿಹಾಸ',
    qrSub: 'ಫಸ್ಟ್ ರೆಸ್ಪಾಂಡರ್‌ಗಳು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ನಿಮ್ಮ ಅಗತ್ಯ ಆರೋಗ್ಯ ಮಾಹಿತಿಯನ್ನು ತಕ್ಷಣ ಪಡೆಯುವಂತೆ ಕ್ಯೂಆರ್ ಕೋಡ್ ರಚಿಸಿ — ಲಾಗಿನ್ ಅಗತ್ಯವಿಲ್ಲ.',
    genQrBtn: 'ಎಮರ್ಜೆನ್ಸಿ ಕ್ಯೂಆರ್ ಕೋಡ್ ರಚಿಸಿ', generating: 'ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    qrScanHint: 'ಎಮರ್ಜೆನ್ಸಿ ವೈದ್ಯಕೀಯ ಮಾಹಿತಿ ನೋಡಲು ಈ ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ. ವಾಲೆಟ್/ಫೋನ್ ಲಾಕ್ ಸ್ಕ್ರೀನ್‌ಗಾಗಿ ಶೇರ್ ಅಥವಾ ಪ್ರಿಂಟ್ ಮಾಡಿ.',
    regenerate: 'ಮತ್ತೆ ರಚಿಸಿ', tryAgain: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    hospitalDashboard: 'ಆಸ್ಪತ್ರೆ ರೆಫರಲ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', hospitalDashboardSub: 'ಸೌಲಭ್ಯಗಳು, ವಿಶೇಷತೆಗಳು, ಬೆಡ್ ಲಭ್ಯತೆ ಮತ್ತು ಎಮರ್ಜೆನ್ಸಿ ಸಾಮರ್ಥ್ಯ.',
    registerHospitalTitle: 'ಆಸ್ಪತ್ರೆ ನೋಂದಣಿ / ಅಪ್‌ಡೇಟ್', saveHospitalBtn: 'ಆಸ್ಪತ್ರೆ ಉಳಿಸಿ',
    findNearestBtn: '📍 ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳನ್ನು ಹುಡುಕಿ (ಜಿಪಿಎಸ್)', locatingYou: 'ನಿಮ್ಮ ಸ್ಥಳ ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
    nearestHospitalsTitle: 'ನಿಮಗಾಗಿ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳು', locationUnavailable: 'ನಿಮ್ಮ ಸ್ಥಳ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಲೊಕೇಶನ್ ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    noNearbyHospitals: 'ಹತ್ತಿರದಲ್ಲಿ ಹೊಂದಾಣಿಕೆಯಾಗುವ ಆಸ್ಪತ್ರೆ ಸಿಗಲಿಲ್ಲ.', kmAway: 'ಕಿಮೀ ದೂರ', bedsAvailableLabel: 'ಬೆಡ್‌ಗಳು ಲಭ್ಯ',
    basedOnTriage: 'ದೂರ, ವಿಶೇಷತೆ ಹೊಂದಾಣಿಕೆ ಮತ್ತು ಪ್ರಸ್ತುತ ಅಪಾಯದ ಮಟ್ಟದ ಆಧಾರದ ಮೇಲೆ ಕ್ರಮಬದ್ಧ.',
    referralsTitle: 'ರೆಫರಲ್‌ಗಳು', createReferralTitle: 'ರೆಫರಲ್ ರಚಿಸಿ', hospitalLabel: 'ಆಸ್ಪತ್ರೆ',
    riskLevelLabel: 'ಅಪಾಯದ ಮಟ್ಟ', reasonLabel: 'ಕಾರಣ', needsAmbulanceLabel: 'ಆಂಬ್ಯುಲೆನ್ಸ್ ಬೇಕು',
    createReferralBtn: 'ರೆಫರಲ್ ರಚಿಸಿ', selectHospitalOpt: 'ಆಸ್ಪತ್ರೆ ಆಯ್ಕೆಮಾಡಿ...',
    filterAll: 'ಎಲ್ಲಾ', filterPending: 'ಬಾಕಿ', filterAccepted: 'ಅಂಗೀಕರಿಸಲಾಗಿದೆ', filterInTransit: 'ಹಾದಿಯಲ್ಲಿ',
    filterAdmitted: 'ದಾಖಲಾಗಿದೆ', filterCompleted: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    colHospital: 'ಆಸ್ಪತ್ರೆ', colRisk: 'ಅಪಾಯ', colReason: 'ಕಾರಣ', colAmbulance: 'ಆಂಬ್ಯುಲೆನ್ಸ್', colStatus: 'ಸ್ಥಿತಿ', colDate: 'ದಿನಾಂಕ',
    alertsTitle: 'ಅಲರ್ಟ್‌ಗಳು ಮತ್ತು ಸೂಚನೆಗಳು', alertsSub: 'ಟ್ರಯಾಜ್, ರೆಫರಲ್ ಮತ್ತು ಬೆಡ್ ಲಭ್ಯತೆಯ ಬಗ್ಗೆ ರಿಯಲ್-ಟೈಮ್ ಅಪ್‌ಡೇಟ್‌ಗಳು.',
    preferredLanguage: 'ಭಾಷೆ', age: 'ವಯಸ್ಸು', bloodGroup: 'ಬ್ಲಡ್ ಗ್ರೂಪ್', allergies: 'ಅಲರ್ಜಿಗಳು',
    chronicConditions: 'ದೀರ್ಘಕಾಲಿಕ ಸ್ಥಿತಿಗಳು (ಕಾಮಾದಿಂದ ಬೇರ್ಪಡಿಸಿ)', emergencyContact: 'ಎಮರ್ಜೆನ್ಸಿ ಸಂಪರ್ಕ',
    saveProfile: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ', profileUpdated: 'ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲಾಗಿದೆ.'
  },
  ta: {
    tagline: 'ஏஐ-இயங்கும் கிராமப்புற சுகாதார முன்கூட்டல் மற்றும் பரிந்துரை அமைப்பு',
    login: 'உள்நுழைவு', register: 'பதிவு', logout: 'வெளியேறு',
    name: 'முழு பெயர்', phone: 'தொலைபேசி எண்', password: 'கடவுச்சொல்', role: 'நான்',
    getStarted: 'தொடங்கு', welcome: 'மீண்டும் வரவேற்கிறோம்',
    describeSymptoms: 'உங்கள் அறிகுறிகளை விவரிக்கவும்...', send: 'அனுப்பு',
    dashboard: 'டாஷ்போர்டு',
    panel_overview: 'மேலோட்டம்', panel_symptoms: 'அறிகுறி பரிசோதனை', panel_records: 'சுகாதார பதிவுகள்',
    panel_qr: 'க்யூஆர் அவசர அணுகல்', panel_hospitals: 'மருத்துவமனைகள்', panel_referrals: 'பரிந்துரை டாஷ்போர்டு',
    panel_alerts: 'எச்சரிக்கைகள்', panel_profile: 'சுயவிவரம்',
    welcomeComma: 'வரவேற்கிறோம்,', appTagline: 'லைஃப்வால்ட் ஏஐ — கிராமப்புற சுகாதார முன்கூட்டல் மற்றும் பரிந்துரை அமைப்பு',
    quickActions: 'விரைவு செயல்கள்', recentAlerts: 'சமீபத்திய எச்சரிக்கைகள்', viewAll: 'அனைத்தையும் காண →',
    loading: 'ஏற்றுகிறது...', listen: 'கேளுங்கள்',
    symptomInputTitle: 'அறிகுறி உள்ளீடு மற்றும் ஏஐ அரட்டை',
    symptomInputSub: 'உங்கள் சொந்த வார்த்தைகளில் அறிகுறிகளை விவரிக்கவும். எங்கள் ஏஐ என்எல்பி பகுப்பாய்வு, ஆபத்து மதிப்பீடு செய்து அருகிலுள்ள மருத்துவமனைகளை பரிந்துரைக்கும்.',
    healthRecords: 'சுகாதார பதிவுகள்', healthRecordsSub: 'மருத்துவ வரலாறு, அறிக்கைகள், மருந்துச்சீட்டு மற்றும் தடுப்பூசி பதிவுகள்.',
    addRecord: 'பதிவைச் சேர்க்கவும்', type: 'வகை', title: 'தலைப்பு', descDocText: 'விவரம் / ஆவண உரை',
    addRecordBtn: 'பதிவைச் சேர்க்கவும்', explainOcr: 'ஓசிஆர் & என்எல்பி மூலம் விளக்கவும்', history: 'வரலாறு',
    qrSub: 'முதலுதவியாளர்கள் ஸ்கேன் செய்து உங்கள் அவசர சுகாதாரத் தகவலை உடனடியாகப் பெற க்யூஆர் குறியீட்டை உருவாக்கவும் — உள்நுழைவு தேவையில்லை.',
    genQrBtn: 'அவசர க்யூஆர் குறியீடு உருவாக்கு', generating: 'உருவாக்குகிறது...',
    qrScanHint: 'அவசர மருத்துவத் தகவலைக் காண இந்தக் குறியீட்டை ஸ்கேன் செய்யவும். பணப்பை/ஃபோன் லாக் திரைக்கு பகிரவும் அல்லது அச்சிடவும்.',
    regenerate: 'மீண்டும் உருவாக்கு', tryAgain: 'மீண்டும் முயற்சி செய்',
    hospitalDashboard: 'மருத்துவமனை பரிந்துரை டாஷ்போர்டு', hospitalDashboardSub: 'வசதிகள், சிறப்புகள், படுக்கை இருப்பு மற்றும் அவசர திறன்.',
    registerHospitalTitle: 'மருத்துவமனையை பதிவு / புதுப்பிக்கவும்', saveHospitalBtn: 'மருத்துவமனையை சேமி',
    findNearestBtn: '📍 அருகிலுள்ள மருத்துவமனைகளைக் கண்டறியவும் (ஜிபிஎஸ்)', locatingYou: 'உங்கள் இருப்பிடத்தைப் பெறுகிறது...',
    nearestHospitalsTitle: 'உங்களுக்கு அருகிலுள்ள மருத்துவமனைகள்', locationUnavailable: 'உங்கள் இருப்பிடத்தைப் பெற முடியவில்லை. இருப்பிட அணுகலை அனுமதித்து மீண்டும் முயற்சிக்கவும்.',
    noNearbyHospitals: 'அருகில் பொருந்தும் மருத்துவமனை இல்லை.', kmAway: 'கிமீ தொலைவில்', bedsAvailableLabel: 'படுக்கைகள் உள்ளன',
    basedOnTriage: 'தூரம், சிறப்பு பொருத்தம் மற்றும் தற்போதைய ஆபத்து நிலையின் அடிப்படையில் வரிசைப்படுத்தப்பட்டது.',
    referralsTitle: 'பரிந்துரைகள்', createReferralTitle: 'பரிந்துரையை உருவாக்கு', hospitalLabel: 'மருத்துவமனை',
    riskLevelLabel: 'ஆபத்து நிலை', reasonLabel: 'காரணம்', needsAmbulanceLabel: 'ஆம்புலன்ஸ் தேவை',
    createReferralBtn: 'பரிந்துரையை உருவாக்கு', selectHospitalOpt: 'மருத்துவமனையை தேர்ந்தெடுக்கவும்...',
    filterAll: 'அனைத்தும்', filterPending: 'நிலுவையில்', filterAccepted: 'ஏற்கப்பட்டது', filterInTransit: 'வழியில்',
    filterAdmitted: 'சேர்க்கப்பட்டது', filterCompleted: 'முடிந்தது',
    colHospital: 'மருத்துவமனை', colRisk: 'ஆபத்து', colReason: 'காரணம்', colAmbulance: 'ஆம்புலன்ஸ்', colStatus: 'நிலை', colDate: 'தேதி',
    alertsTitle: 'எச்சரிக்கைகள் & அறிவிப்புகள்', alertsSub: 'முன்கூட்டல், பரிந்துரைகள் மற்றும் படுக்கை இருப்பு பற்றிய நேரடி புதுப்பிப்புகள்.',
    preferredLanguage: 'மொழி', age: 'வயது', bloodGroup: 'இரத்த வகை', allergies: 'ஒவ்வாமைகள்',
    chronicConditions: 'நீண்டகால நோய்கள் (காற்புள்ளியால் பிரிக்கவும்)', emergencyContact: 'அவசர தொடர்பு',
    saveProfile: 'சுயவிவரத்தை சேமி', profileUpdated: 'சுயவிவரம் புதுப்பிக்கப்பட்டது.'
  }
};

const I18n = {
  current() { return localStorage.getItem('lv_lang') || 'en'; },
  set(lang) { localStorage.setItem('lv_lang', lang); },
  t(key) {
    const lang = I18n.current();
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  },
  applyToPage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = I18n.t(el.getAttribute('data-i18n'));
    });
  }
};

function populateLangSelect(sel) {
  if (!sel) return;
  sel.innerHTML = Object.entries(LANGS).map(([code, l]) =>
    `<option value="${code}">${l.name}</option>`).join('');
  sel.value = I18n.current();
  sel.addEventListener('change', () => { I18n.set(sel.value); I18n.applyToPage(); });
}

// ---------------- Voice input (Web Speech API) ----------------
// Human-readable messages per Web Speech API error code, per UI language.
// Without this the mic used to fail completely silently — the button would
// just reset and the user had no idea whether it heard nothing, was denied
// mic permission, doesn't support the selected language, or lost the
// network — so it looked like "voice does nothing" with no way to tell why.
const VOICE_INPUT_ERROR_MSGS = {
  en: {
    'no-speech': "Didn't catch that — please try speaking again.",
    'audio-capture': 'No microphone found. Please check your device.',
    'not-allowed': 'Microphone access was blocked. Please allow microphone permission in your browser settings.',
    'language-not-supported': "Voice input isn't available for this language on your device. Please type instead.",
    'network': 'Voice recognition needs an internet connection. Please check your network.',
    'aborted': '',
    default: 'Voice input failed. Please try again or type instead.'
  },
  hi: {
    'no-speech': 'आवाज़ नहीं सुनाई दी — कृपया फिर से बोलें।',
    'audio-capture': 'माइक्रोफ़ोन नहीं मिला। कृपया अपने डिवाइस की जांच करें।',
    'not-allowed': 'माइक्रोफ़ोन एक्सेस अवरुद्ध है। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।',
    'language-not-supported': 'इस भाषा के लिए वॉइस इनपुट उपलब्ध नहीं है। कृपया टाइप करें।',
    'network': 'वॉइस पहचान के लिए इंटरनेट कनेक्शन चाहिए।',
    'aborted': '',
    default: 'वॉइस इनपुट विफल रहा। कृपया फिर कोशिश करें या टाइप करें।'
  },
  kn: {
    'no-speech': 'ಧ್ವನಿ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ — ದಯವಿಟ್ಟು ಮತ್ತೆ ಮಾತನಾಡಿ.',
    'audio-capture': 'ಮೈಕ್ರೋಫೋನ್ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಾಧನವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    'not-allowed': 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ.',
    'language-not-supported': 'ಈ ಸಾಧನದಲ್ಲಿ ಈ ಭಾಷೆಗೆ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ.',
    'network': 'ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಗೆ ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಬೇಕು.',
    'aborted': '',
    default: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.'
  },
  ta: {
    'no-speech': 'குரல் கேட்கவில்லை — மீண்டும் பேசவும்.',
    'audio-capture': 'மைக்ரோஃபோன் கிடைக்கவில்லை. உங்கள் சாதனத்தை சரிபார்க்கவும்.',
    'not-allowed': 'மைக்ரோஃபோன் அணுகல் தடுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதி வழங்கவும்.',
    'language-not-supported': 'இந்த மொழிக்கு குரல் உள்ளீடு இந்த சாதனத்தில் இல்லை. தயவுசெய்து தட்டச்சு செய்யவும்.',
    'network': 'குரல் அடையாளத்திற்கு இணைய இணைப்பு தேவை.',
    'aborted': '',
    default: 'குரல் உள்ளீடு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.'
  }
};

function attachVoiceInput(btnEl, targetInputEl, lang) {
  if (!btnEl || !targetInputEl) return;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    btnEl.title = 'Voice input not supported in this browser';
    btnEl.addEventListener('click', () => showToast('Voice input is not supported in this browser. Please type instead.'));
    return;
  }
  // The Web Speech API requires a secure context (https:// or localhost).
  // On plain http:// it fails instantly and silently on many browsers.
  if (location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
    btnEl.title = 'Voice input requires a secure (https) connection';
    btnEl.addEventListener('click', () => showToast('Voice input needs a secure (https) connection to work. Please type instead.'));
    return;
  }
  let recognizing = false;
  let recognition;
  btnEl.addEventListener('click', () => {
    if (recognizing) {
      // Tapping again while listening lets the user cancel a stuck session
      // instead of the button being unresponsive until it times out.
      recognition && recognition.abort();
      return;
    }
    recognition = new SpeechRecognition();
    const langMap = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', ta: 'ta-IN' };
    const currentLang = lang ? lang() : I18n.current();
    recognition.lang = langMap[currentLang] || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    let gotResult = false;
    let hadError = false;
    recognition.onstart = () => { recognizing = true; btnEl.classList.add('listening'); };
    recognition.onerror = (event) => {
      recognizing = false;
      hadError = true;
      btnEl.classList.remove('listening');
      const msgs = VOICE_INPUT_ERROR_MSGS[currentLang] || VOICE_INPUT_ERROR_MSGS.en;
      const msg = msgs[event.error] ?? msgs.default;
      if (msg) showToast(msg);
    };
    recognition.onend = () => {
      recognizing = false;
      btnEl.classList.remove('listening');
      // onend fires even after onerror/onresult — only warn here for the
      // silent case: mic opened, nothing was heard, no error was raised.
      if (!gotResult && !hadError) {
        const msgs = VOICE_INPUT_ERROR_MSGS[currentLang] || VOICE_INPUT_ERROR_MSGS.en;
        showToast(msgs['no-speech']);
      }
    };
    recognition.onresult = (event) => {
      gotResult = true;
      const transcript = event.results[0][0].transcript;
      if (targetInputEl.tagName === 'TEXTAREA' || targetInputEl.tagName === 'INPUT') {
        targetInputEl.value = (targetInputEl.value ? targetInputEl.value + ' ' : '') + transcript;
      }
      targetInputEl.dispatchEvent(new Event('input'));
      targetInputEl.focus();
    };
    try {
      recognition.start();
    } catch (e) {
      recognizing = false;
      btnEl.classList.remove('listening');
      showToast((VOICE_INPUT_ERROR_MSGS[currentLang] || VOICE_INPUT_ERROR_MSGS.en).default);
    }
  });
}

// ---------------- GPS Geolocation ----------------
// Wraps the browser Geolocation API in a Promise. Never rejects — on any
// failure (permission denied, no support, timeout) it resolves `null` so
// callers can fall back to a location-less experience instead of throwing.
const Geo = {
  supported() { return !!(navigator && navigator.geolocation); },
  getCurrentLocation(opts = {}) {
    return new Promise((resolve) => {
      if (!Geo.supported()) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        }),
        () => resolve(null), // permission denied / unavailable / timeout — degrade gracefully
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000, ...opts }
      );
    });
  }
};

// ---------------- Toast ----------------
function showToast(message, ms = 3500) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

// ---------------- Nav bar builder ----------------
function renderNavbar(mountEl, opts = {}) {
  const user = Auth.getUser();
  mountEl.innerHTML = `
    <div class="navbar">
      <div class="brand"><span class="heart">❤️</span> LifeVault AI</div>
      <div class="nav-right">
        <select id="langSelect"></select>
        ${user ? `
          <span class="user-chip">👤 ${user.name} <span style="opacity:.7">(${user.role.replace('_',' ')})</span></span>
          <button class="btn btn-outline btn-sm" id="logoutBtn" data-i18n="logout">Logout</button>
        ` : `
          <a href="/index.html" class="btn btn-outline btn-sm" data-i18n="login">Login</a>
        `}
      </div>
    </div>`;
  populateLangSelect(mountEl.querySelector('#langSelect'));
  const logoutBtn = mountEl.querySelector('#logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', Auth.logout);
  I18n.applyToPage();
}

function fmtDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(s) {
  if (s === null || s === undefined) return '';
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
