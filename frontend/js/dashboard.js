// ============================================================
// LIFEVAULT AI — Dashboard logic
// ============================================================
const user = Auth.requireAuth();
const STAFF_ROLES = ['doctor', 'admin'];
const REFERRAL_CREATE_ROLES = ['patient', 'health_worker', 'doctor', 'admin'];
let hospitalsCache = [];
// Remembers the most recent AI triage outcome so the "Find Nearest
// Hospitals" button in the Hospitals panel can rank results by the same
// specialty need + urgency, not just raw distance.
let lastTriage = { systemsInvolved: [], riskLevel: 'Low' };

document.addEventListener('DOMContentLoaded', () => {
  if (!user) return;
  // A logged-in user's own saved language preference always wins over
  // whatever was picked on the language-select screen for this device,
  // so the dashboard opens in the language they registered/saved with.
  if (user.language) I18n.set(user.language);
  renderNavbar(document.getElementById('navMount'));
  setupSidebar();
  I18n.applyToPage();
  document.getElementById('ovName').textContent = user.name;
  loadOverview();
  wireSymptomChecker();
  wireRecords();
  wireQr();
  wireHospitals();
  wireNearestHospitals();
  wireReferrals();
  wireProfile();
  loadAlerts('ovAlerts', true);
  wireVoiceAssistant();
});

// ---------------- Global Voice Assistant (two-way, all panels) ----------------
function panelLabel(panel) { return I18n.t('panel_' + panel); }

function wireVoiceAssistant() {
  VoiceAssistant.mountFloatingButton((action, transcript) => {
    if (action === 'logout') {
      VoiceAssistant.speak(VoiceAssistant.phrase('loggedOut'));
      setTimeout(() => Auth.logout(), 1200);
      return;
    }
    const label = panelLabel(action) || action;
    switchPanel(action);
    VoiceAssistant.speak(VoiceAssistant.phrase('goingTo')(label));
    // After navigating by voice, also read out the panel's content once it loads.
    setTimeout(() => speakPanelSummary(action), 1200);
  });

  // On-demand "🔊 Listen" buttons for users who prefer to trigger it manually.
  const ovBtn = document.getElementById('speakOverviewBtn');
  if (ovBtn) ovBtn.addEventListener('click', (e) => { e.stopPropagation(); speakPanelSummary('overview'); });
  const recBtn = document.getElementById('speakRecordsBtn');
  if (recBtn) recBtn.addEventListener('click', () => speakPanelSummary('records'));
  const hospBtn = document.getElementById('speakHospitalsBtn');
  if (hospBtn) hospBtn.addEventListener('click', () => speakPanelSummary('hospitals'));
  const alertBtn = document.getElementById('speakAlertsBtn');
  if (alertBtn) alertBtn.addEventListener('click', () => speakPanelSummary('alerts'));
}

async function speakPanelSummary(panel) {
  const lang = I18n.current();
  const P = (key, ...args) => VoiceAssistant.phrase(key, lang)(...args);
  try {
    if (panel === 'overview') {
      VoiceAssistant.speak(P('overviewWelcome', user.name), lang);
    } else if (panel === 'hospitals') {
      const { hospitals } = await Api.get('/hospitals');
      const top = hospitals.slice(0, 3).map(h => `${h.name}, ${P('bedsAvailable', h.bedsAvailable)}`);
      VoiceAssistant.speakList(P('hospitalsCount', hospitals.length), top, lang);
    } else if (panel === 'alerts') {
      const { alerts } = await Api.get('/alerts');
      const unread = alerts.filter(a => !a.read);
      const top = unread.slice(0, 3).map(a => a.message);
      VoiceAssistant.speakList(P('alertsCount', unread.length), top, lang);
    } else if (panel === 'records') {
      const { records } = await Api.get('/records');
      const top = records.slice(0, 3).map(r => `${r.type}: ${r.title || 'untitled'}`);
      VoiceAssistant.speakList(P('recordsCount', records.length), top, lang);
    } else if (panel === 'referrals') {
      const { referrals } = await Api.get('/referrals');
      const top = referrals.slice(0, 3).map(r => `${r.hospitalName}, status ${r.status}`);
      VoiceAssistant.speakList(P('referralsCount', referrals.length), top, lang);
    } else if (panel === 'qr') {
      VoiceAssistant.speak(VoiceAssistant.phrase('qrHint', lang), lang);
    } else if (panel === 'symptoms') {
      VoiceAssistant.speak(VoiceAssistant.phrase('symptomsHint', lang), lang);
    } else if (panel === 'profile') {
      VoiceAssistant.speak(VoiceAssistant.phrase('profileHint', lang), lang);
    }
  } catch (e) { /* silent — non-critical accessibility feature */ }
}

// ---------------- Sidebar / panel switching ----------------
function setupSidebar() {
  const links = document.querySelectorAll('#sidebar a');
  links.forEach(a => {
    const roles = a.getAttribute('data-roles');
    if (roles && !roles.split(',').includes(user.role)) {
      a.classList.add('hidden');
      return;
    }
    a.addEventListener('click', () => switchPanel(a.getAttribute('data-panel')));
  });
  // Referral dashboard sub text & create-form visibility per role
  const sub = document.getElementById('referralsSub');
  if (user.role === 'patient') sub.textContent = 'Track your referrals from triage to hospital admission.';
  else if (user.role === 'ambulance') sub.textContent = 'Referrals that need ambulance dispatch.';
  else sub.textContent = 'Manage patient referrals, bed availability and ambulance dispatch.';

  if (REFERRAL_CREATE_ROLES.includes(user.role)) {
    document.getElementById('newReferralCard').classList.remove('hidden');
  }
  if (STAFF_ROLES.includes(user.role)) {
    document.getElementById('addHospitalCard').classList.remove('hidden');
  }
}

function switchPanel(name) {
  document.querySelectorAll('#sidebar a').forEach(a => a.classList.toggle('active', a.getAttribute('data-panel') === name));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === `panel-${name}`));
  if (name === 'records') loadRecords();
  if (name === 'hospitals') loadHospitals();
  if (name === 'referrals') loadReferrals();
  if (name === 'alerts') loadAlerts('alertsList', false);
  if (name === 'profile') loadProfile();
}
window.switchPanel = switchPanel;

// ---------------- Overview ----------------
async function loadOverview() {
  const cardsEl = document.getElementById('statCards');
  const actionsEl = document.getElementById('quickActions');
  try {
    const [{ alerts }, { referrals }] = await Promise.all([
      Api.get('/alerts'),
      Api.get('/referrals')
    ]);
    let cards = [];
    if (user.role === 'patient') {
      const { records } = await Api.get('/records');
      cards = [
        { num: records.length, label: 'Health Records' },
        { num: referrals.length, label: 'My Referrals' },
        { num: alerts.filter(a => !a.read).length, label: 'Unread Alerts' },
        { num: '🎙️', label: 'Voice & Multi-language Ready' }
      ];
      actionsEl.innerHTML = `
        <button class="btn btn-primary" onclick="switchPanel('symptoms')">🩺 Check Symptoms</button>
        <button class="btn btn-ghost" onclick="switchPanel('qr')">🔗 Generate Emergency QR</button>
        <button class="btn btn-ghost" onclick="switchPanel('hospitals')">🏥 Find Hospital</button>`;
    } else if (user.role === 'ambulance') {
      const needAmb = referrals.filter(r => r.needsAmbulance);
      cards = [
        { num: needAmb.length, label: 'Ambulance Requests' },
        { num: needAmb.filter(r => r.status === 'In Transit').length, label: 'In Transit' },
        { num: needAmb.filter(r => r.status === 'Pending').length, label: 'Pending Pickup' },
        { num: alerts.filter(a => !a.read).length, label: 'Unread Alerts' }
      ];
      actionsEl.innerHTML = `<button class="btn btn-primary" onclick="switchPanel('referrals')">🚑 View Dispatch List</button>`;
    } else {
      // health_worker, doctor, admin
      const { hospitals } = await Api.get('/hospitals');
      hospitalsCache = hospitals;
      cards = [
        { num: referrals.filter(r => r.status === 'Pending').length, label: 'Pending Referrals' },
        { num: referrals.filter(r => r.riskLevel === 'High').length, label: 'High Risk Cases' },
        { num: hospitals.length, label: 'Facilities in Network' },
        { num: hospitals.reduce((s, h) => s + (h.bedsAvailable || 0), 0), label: 'Total Beds Available' }
      ];
      actionsEl.innerHTML = `
        <button class="btn btn-primary" onclick="switchPanel('referrals')">🚑 Referral Dashboard</button>
        <button class="btn btn-ghost" onclick="switchPanel('symptoms')">🩺 New Triage</button>
        <button class="btn btn-ghost" onclick="switchPanel('hospitals')">🏥 Manage Hospitals</button>`;
    }
    cardsEl.innerHTML = cards.map(c => `
      <div class="card stat-card"><div class="num">${c.num}</div><div class="label">${c.label}</div></div>
    `).join('');
  } catch (e) {
    cardsEl.innerHTML = `<div class="error-box">${escapeHtml(e.message)}</div>`;
  }
}

// ---------------- Symptom Checker (Application Layer -> AI Layer) ----------------
function wireSymptomChecker() {
  const log = document.getElementById('chatLog');
  const input = document.getElementById('symptomInput');
  const sendBtn = document.getElementById('sendSymptomBtn');
  const riskWrap = document.getElementById('riskResultWrap');

  addChatMsg(log, 'bot', `Hi ${user.name}, tell me what symptoms you're experiencing and I'll help assess the urgency.`);

  attachVoiceInput(document.getElementById('micBtn'), input);

  async function send() {
    const text = input.value.trim();
    if (!text) return;
    addChatMsg(log, 'user', text);
    input.value = '';
    sendBtn.disabled = true;
    const thinkingId = addChatMsg(log, 'bot', '<span class="loader" style="border-top-color:#12266b;border-color:rgba(18,38,107,.3)"></span> Analyzing...');
    try {
      // Grab the patient's current GPS position (if the browser/user allows
      // it) so hospital suggestions can be ranked by real distance, not
      // just specialty/bed availability. Geo.getCurrentLocation() resolves
      // to null on denial/timeout, so this never blocks the triage itself.
      const location = await Geo.getCurrentLocation();
      const data = await Api.post('/symptoms/analyze', {
        text, language: I18n.current(), vitals: {}, patientFactors: {}, location
      });
      lastTriage = {
        systemsInvolved: data.symptomResult.systemsInvolved || [],
        riskLevel: data.riskResult.riskLevel || 'Low'
      };
      const replyText = (data.voiceReply && data.voiceReply.text) || data.symptomResult.summary;
      document.getElementById(thinkingId).outerHTML = `<div class="msg bot">${escapeHtml(replyText)}</div>`;
      renderRiskPanel(riskWrap, data);
      // Speak the AI's triage reply aloud — this is the core two-way voice conversation.
      VoiceAssistant.speak(replyText, I18n.current());
      if (data.hospitalSuggestions && data.hospitalSuggestions.length) {
        setTimeout(() => {
          const names = data.hospitalSuggestions.slice(0, 2).map(h => h.name);
          VoiceAssistant.speakList('Suggested hospitals:', names, I18n.current());
        }, 3500);
      }
    } catch (e) {
      document.getElementById(thinkingId).outerHTML = `<div class="msg bot">⚠️ ${escapeHtml(e.message)}</div>`;
    } finally {
      sendBtn.disabled = false;
    }
  }
  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
}

function addChatMsg(log, who, html) {
  const id = 'm' + Math.random().toString(36).slice(2);
  const div = document.createElement('div');
  div.className = `msg ${who}`;
  div.id = id;
  div.innerHTML = html;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
  return id;
}

function renderRiskPanel(wrap, data) {
  const { symptomResult, riskResult, hospitalSuggestions, recordId } = data;
  const riskClass = `risk-${riskResult.riskLevel}`;
  wrap.innerHTML = `
    <div class="card">
      <div class="section-title">AI Triage Result</div>
      <div class="risk-panel ${riskClass}">
        <div class="flex-between">
          <strong>Risk Level</strong>
          <span class="badge badge-${riskResult.riskLevel}">${riskResult.riskLevel}</span>
        </div>
        <p class="muted mt-8">${escapeHtml(riskResult.explanation || '')}</p>
        <p class="muted"><strong>Detected systems:</strong> ${(symptomResult.systemsInvolved || []).join(', ') || 'General'}</p>
        <p class="muted"><strong>Urgency score:</strong> ${riskResult.riskScore ?? '-'}</p>
      </div>
      ${hospitalSuggestions && hospitalSuggestions.length ? `
        <div class="section-title mt-16">Suggested Hospitals</div>
        ${hospitalSuggestions.map(h => `
          <div class="flex-between mt-8" style="border:1px solid var(--gray-200);border-radius:8px;padding:10px 12px">
            <div>
              <strong>${escapeHtml(h.name)}</strong> ${h.isRegistered === false ? '<span class="badge badge-info" style="margin-left:6px">Live · OpenStreetMap</span>' : ''}
              ${h.distanceKm != null ? `<div class="muted">${h.distanceKm.toFixed(1)} km away</div>` : ''}
              ${h.isRegistered === false ? `<div class="muted">${h.phone ? '📞 ' + escapeHtml(h.phone) + ' — call ahead to confirm beds' : 'Not in referral network — call ahead to confirm beds'}</div>` : ''}
            </div>
            ${h.isRegistered !== false && REFERRAL_CREATE_ROLES.includes(user.role) ? `<button class="btn btn-primary btn-sm" onclick="quickRefer('${h.id}','${riskResult.riskLevel}','${recordId}')">Refer</button>` : ''}
          </div>
        `).join('')}
      ` : ''}
    </div>`;
}

async function quickRefer(hospitalId, riskLevel, triageRecordId) {
  try {
    await Api.post('/referrals', {
      hospitalId, riskLevel, triageRecordId,
      reason: 'AI triage referral',
      needsAmbulance: riskLevel === 'High'
    });
    showToast('Referral created successfully.');
  } catch (e) {
    showToast('Failed to create referral: ' + e.message);
  }
}
window.quickRefer = quickRefer;

// ---------------- Health Records ----------------
function wireRecords() {
  document.getElementById('addRecordBtn').addEventListener('click', async () => {
    const type = document.getElementById('recType').value;
    const title = document.getElementById('recTitle').value.trim();
    const description = document.getElementById('recDesc').value.trim();
    if (!title) return showToast('Please enter a title.');
    try {
      await Api.post('/records', { type, title, description, documentText: description });
      document.getElementById('recTitle').value = '';
      document.getElementById('recDesc').value = '';
      showToast('Record added.');
      loadRecords();
    } catch (e) { showToast(e.message); }
  });

  document.getElementById('explainRecordBtn').addEventListener('click', async () => {
    const documentText = document.getElementById('recDesc').value.trim();
    if (!documentText) return showToast('Paste some report text first.');
    const box = document.getElementById('ocrExplainBox');
    box.classList.remove('hidden');
    box.innerHTML = '<span class="loader" style="border-top-color:#12266b;border-color:rgba(18,38,107,.3)"></span> Explaining...';
    try {
      const { explanation } = await Api.post('/records/ocr', { documentText });
      box.innerHTML = `<div class="card" style="background:var(--purple-light);border:none"><strong>Plain-language explanation:</strong><p class="mt-8">${escapeHtml(explanation.plainSummary || JSON.stringify(explanation))}</p></div>`;
    } catch (e) {
      box.innerHTML = `<div class="error-box">${escapeHtml(e.message)}</div>`;
    }
  });
}

async function loadRecords() {
  const list = document.getElementById('recordsList');
  list.innerHTML = '<div class="empty-state">Loading...</div>';
  try {
    const { records } = await Api.get('/records');
    if (!records.length) { list.innerHTML = '<div class="empty-state">No records yet.</div>'; return; }
    list.innerHTML = `<table><thead><tr><th>Type</th><th>Title</th><th>Date</th><th></th></tr></thead><tbody>
      ${records.map(r => `
        <tr>
          <td><span class="badge badge-info">${escapeHtml(r.type || (r.symptomResult ? 'triage' : ''))}</span></td>
          <td>${escapeHtml(r.title || (r.symptomResult ? r.symptomResult.summary : '') || '-')}</td>
          <td>${fmtDate(r.createdAt)}</td>
          <td><button class="btn btn-ghost btn-sm" onclick="deleteRecord('${r.id}')">Delete</button></td>
        </tr>`).join('')}
    </tbody></table>`;
  } catch (e) {
    list.innerHTML = `<div class="error-box">${escapeHtml(e.message)}</div>`;
  }
}

async function deleteRecord(id) {
  try { await Api.del(`/records/${id}`); loadRecords(); } catch (e) { showToast(e.message); }
}
window.deleteRecord = deleteRecord;

// ---------------- QR Emergency Access ----------------
// NOTE: previously the "Regenerate" button called wireQr() again, which
// tried to attach a listener to #genQrBtn — but that element no longer
// existed in the DOM at that point (it had been replaced by the QR image
// markup), so the click silently failed with no listener attached. This
// was the "QR code doesn't work properly" bug. Fixed by using a single
// generateQr() function wired to the card via event delegation, so it
// keeps working no matter what's currently inside #qrCard.
async function generateQr() {
  const lang = I18n.current();
  const card = document.getElementById('qrCard');
  card.innerHTML = `<span class="loader" style="border-top-color:#12266b;border-color:rgba(18,38,107,.3)"></span> ${I18n.t('generating')}`;
  VoiceAssistant.speak(VoiceAssistant.phrase('qrGenerating'), lang);
  try {
    const { qrDataUrl, emergencyUrl } = await Api.post('/qr/generate', {});
    card.innerHTML = `
      <img src="${qrDataUrl}" alt="Emergency QR Code" />
      <p class="mt-16 muted">${I18n.t('qrScanHint')}</p>
      <p class="help-text"><a href="${emergencyUrl}" target="_blank">${emergencyUrl}</a></p>
      <button class="btn btn-ghost btn-sm mt-8" data-qr-action="regenerate">${I18n.t('regenerate')}</button>
    `;
    VoiceAssistant.speak(VoiceAssistant.phrase('qrReady'), lang);
  } catch (e) {
    card.innerHTML = `<div class="error-box">${escapeHtml(e.message)}</div><button class="btn btn-primary mt-8" data-qr-action="generate">${I18n.t('tryAgain')}</button>`;
  }
}

function wireQr() {
  const card = document.getElementById('qrCard');
  // Event delegation on the card container: works for the initial
  // "Generate" button AND any button rendered later inside the card
  // (Regenerate / Try Again), since we never re-query a stale id.
  card.addEventListener('click', (e) => {
    const btn = e.target.closest('[id="genQrBtn"], [data-qr-action]');
    if (btn) generateQr();
  });
}

// ---------------- Hospitals ----------------
function wireHospitals() {
  const saveBtn = document.getElementById('saveHospitalBtn');
  if (saveBtn) saveBtn.addEventListener('click', async () => {
    const payload = {
      name: document.getElementById('hName').value.trim(),
      tier: document.getElementById('hTier').value,
      phone: document.getElementById('hPhone').value.trim(),
      address: document.getElementById('hAddress').value.trim(),
      bedsAvailable: Number(document.getElementById('hBeds').value) || 0,
      totalBeds: Number(document.getElementById('hTotalBeds').value) || 0,
      specialties: document.getElementById('hSpecialties').value.split(',').map(s => s.trim()).filter(Boolean),
      hasICU: document.getElementById('hICU').checked,
      hasEmergency: document.getElementById('hEmergency').checked
    };
    if (!payload.name) return showToast('Hospital name required.');
    try {
      await Api.post('/hospitals', payload);
      showToast('Hospital saved.');
      loadHospitals();
    } catch (e) { showToast(e.message); }
  });
}

async function loadHospitals() {
  const list = document.getElementById('hospitalsList');
  list.innerHTML = '<div class="empty-state">Loading...</div>';
  try {
    const { hospitals } = await Api.get('/hospitals');
    hospitalsCache = hospitals;
    if (!hospitals.length) { list.innerHTML = '<div class="empty-state">No hospitals registered yet.</div>'; return; }
    list.innerHTML = hospitals.map(h => `
      <div class="card">
        <div class="flex-between">
          <strong>${escapeHtml(h.name)}</strong>
          <span class="badge badge-info">${escapeHtml(h.tier)}</span>
        </div>
        <p class="muted mt-8">${escapeHtml(h.address || '')}</p>
        <p class="muted">📞 ${escapeHtml(h.phone || '-')}</p>
        <p class="muted">🛏️ ${h.bedsAvailable}/${h.totalBeds} beds available</p>
        <p class="muted">${h.hasICU ? '✅ ICU' : '—'} &nbsp; ${h.hasEmergency ? '✅ Emergency' : '—'}</p>
        <div class="mt-8">${(h.specialties || []).map(s => `<span class="badge badge-info" style="margin:2px">${escapeHtml(s)}</span>`).join('')}</div>
        ${STAFF_ROLES.includes(user.role) ? `
          <div class="flex gap-8 mt-16">
            <input type="number" style="width:70px" id="beds-${h.id}" value="${h.bedsAvailable}" />
            <button class="btn btn-ghost btn-sm" onclick="updateBeds('${h.id}')">Update Beds</button>
          </div>` : ''}
      </div>
    `).join('');
  } catch (e) {
    list.innerHTML = `<div class="error-box">${escapeHtml(e.message)}</div>`;
  }
}

// ---------------- Nearest Hospitals (GPS + triage-aware) ----------------
// Uses the browser's GPS location plus the patient's most recent AI triage
// (risk level + body systems involved) to rank hospitals by real distance,
// matching specialty, bed availability and ICU/emergency readiness for
// high-risk cases — via the same backend engine the symptom checker uses.
function wireNearestHospitals() {
  const btn = document.getElementById('findNearestBtn');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const resultEl = document.getElementById('nearestHospitalsResult');
    const lang = I18n.current();
    btn.disabled = true;
    resultEl.innerHTML = `<div class="empty-state"><span class="loader" style="border-top-color:#12266b;border-color:rgba(18,38,107,.3)"></span> ${I18n.t('locatingYou')}</div>`;
    VoiceAssistant.speak(I18n.t('locatingYou'), lang);
    try {
      const location = await Geo.getCurrentLocation();
      if (!location) {
        resultEl.innerHTML = `<div class="error-box">${I18n.t('locationUnavailable')}</div>`;
        VoiceAssistant.speak(I18n.t('locationUnavailable'), lang);
        return;
      }
      const { recommendations } = await Api.post('/hospitals/recommend', {
        location,
        systemsInvolved: lastTriage.systemsInvolved,
        riskLevel: lastTriage.riskLevel,
        limit: 6
      });
      if (!recommendations.length) {
        resultEl.innerHTML = `<div class="empty-state">${I18n.t('noNearbyHospitals')}</div>`;
        return;
      }
      resultEl.innerHTML = `
        <div class="section-title">${I18n.t('nearestHospitalsTitle')}</div>
        <div class="grid grid-3">
          ${recommendations.map(h => `
            <div class="card">
              <div class="flex-between">
                <strong>${escapeHtml(h.name)}</strong>
                <span class="badge badge-info">${escapeHtml(h.tier || '')}</span>
              </div>
              ${h.isRegistered === false ? '<span class="badge badge-info">Live · OpenStreetMap</span>' : ''}
              ${h.distanceKm != null ? `<p class="muted mt-8">📍 ${h.distanceKm.toFixed(1)} ${I18n.t('kmAway')}</p>` : ''}
              ${h.bedsAvailable != null ? `<p class="muted">🛏️ ${h.bedsAvailable}/${h.totalBeds} ${I18n.t('bedsAvailableLabel')}</p>` : `<p class="muted">🛏️ Bed data not published — call ahead</p>`}
              <p class="muted">${h.hasICU ? '✅ ICU' : '—'} &nbsp; ${h.hasEmergency ? '✅ Emergency' : '—'}</p>
              ${h.phone ? `<p class="muted">📞 ${escapeHtml(h.phone)}</p>` : ''}
              <div class="mt-8">${(h.specialties || []).map(s => `<span class="badge badge-info" style="margin:2px">${escapeHtml(s)}</span>`).join('')}</div>
              ${h.isRegistered !== false && REFERRAL_CREATE_ROLES.includes(user.role) ? `<button class="btn btn-primary btn-sm mt-8" onclick="quickRefer('${h.id}','${lastTriage.riskLevel}','')">${I18n.t('createReferralBtn')}</button>` : ''}
            </div>
          `).join('')}
        </div>`;
      const names = recommendations.slice(0, 3).map(h => `${h.name}${h.distanceKm != null ? ', ' + h.distanceKm.toFixed(1) + ' ' + I18n.t('kmAway') : ''}`);
      VoiceAssistant.speakList(I18n.t('nearestHospitalsTitle'), names, lang);
    } catch (e) {
      resultEl.innerHTML = `<div class="error-box">${escapeHtml(e.message)}</div>`;
    } finally {
      btn.disabled = false;
    }
  });
}

async function updateBeds(id) {
  const val = Number(document.getElementById(`beds-${id}`).value);
  try { await Api.put(`/hospitals/${id}`, { bedsAvailable: val }); showToast('Bed availability updated.'); loadHospitals(); }
  catch (e) { showToast(e.message); }
}
window.updateBeds = updateBeds;

// ---------------- Referrals ----------------
let currentReferralFilter = '';

function wireReferrals() {
  const createBtn = document.getElementById('createReferralBtn');
  if (createBtn) createBtn.addEventListener('click', async () => {
    const hospitalId = document.getElementById('refHospital').value;
    if (!hospitalId) return showToast('Select a hospital first.');
    try {
      await Api.post('/referrals', {
        hospitalId,
        riskLevel: document.getElementById('refRisk').value,
        reason: document.getElementById('refReason').value.trim(),
        needsAmbulance: document.getElementById('refAmbulance').checked
      });
      showToast('Referral created.');
      document.getElementById('refReason').value = '';
      loadReferrals();
    } catch (e) { showToast(e.message); }
  });

  document.querySelectorAll('#referralFilters button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#referralFilters button').forEach(b => b.classList.remove('btn-primary'));
      btn.classList.add('btn-primary');
      currentReferralFilter = btn.getAttribute('data-status');
      loadReferrals();
    });
  });
}

async function populateHospitalSelect() {
  const sel = document.getElementById('refHospital');
  if (!sel) return;
  if (!hospitalsCache.length) {
    try { const { hospitals } = await Api.get('/hospitals'); hospitalsCache = hospitals; } catch (e) { /* ignore */ }
  }
  sel.innerHTML = `<option value="">${I18n.t('selectHospitalOpt')}</option>` + hospitalsCache.map(h => `<option value="${h.id}">${escapeHtml(h.name)} (${h.bedsAvailable} beds)</option>`).join('');
}

async function loadReferrals() {
  await populateHospitalSelect();
  const list = document.getElementById('referralsList');
  list.innerHTML = '<div class="empty-state">Loading...</div>';
  try {
    const qs = currentReferralFilter ? `?status=${encodeURIComponent(currentReferralFilter)}` : '';
    const { referrals } = await Api.get(`/referrals${qs}`);
    if (!referrals.length) { list.innerHTML = '<div class="empty-state">No referrals found.</div>'; return; }
    const canUpdate = ['doctor', 'admin', 'ambulance', 'health_worker'].includes(user.role);
    const statusOptions = ['Pending', 'Accepted', 'In Transit', 'Admitted', 'Completed', 'Cancelled'];
    list.innerHTML = `<table><thead><tr><th>${I18n.t('colHospital')}</th><th>${I18n.t('colRisk')}</th><th>${I18n.t('colReason')}</th><th>${I18n.t('colAmbulance')}</th><th>${I18n.t('colStatus')}</th><th>${I18n.t('colDate')}</th>${canUpdate ? '<th></th>' : ''}</tr></thead><tbody>
      ${referrals.map(r => `
        <tr>
          <td>${escapeHtml(r.hospitalName)}</td>
          <td><span class="badge badge-${r.riskLevel}">${r.riskLevel}</span></td>
          <td>${escapeHtml(r.reason || '-')}</td>
          <td>${r.needsAmbulance ? '🚑 Yes' : '—'}</td>
          <td><span class="badge badge-${r.status.replace(' ', '.')}">${r.status}</span></td>
          <td>${fmtDate(r.createdAt)}</td>
          ${canUpdate ? `<td>
            <select onchange="updateReferralStatus('${r.id}', this.value)" style="font-size:12.5px;padding:4px">
              ${statusOptions.map(s => `<option value="${s}" ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </td>` : ''}
        </tr>
      `).join('')}
    </tbody></table>`;
  } catch (e) {
    list.innerHTML = `<div class="error-box">${escapeHtml(e.message)}</div>`;
  }
}

async function updateReferralStatus(id, status) {
  try { await Api.put(`/referrals/${id}/status`, { status }); showToast('Status updated: ' + status); loadReferrals(); }
  catch (e) { showToast(e.message); loadReferrals(); }
}
window.updateReferralStatus = updateReferralStatus;

// ---------------- Alerts ----------------
async function loadAlerts(targetId, limitToFive) {
  const el = document.getElementById(targetId);
  try {
    const { alerts } = await Api.get('/alerts');
    const shown = limitToFive ? alerts.slice(0, 5) : alerts;
    if (!shown.length) { el.innerHTML = '<div class="empty-state">No alerts.</div>'; return; }
    el.innerHTML = shown.map(a => `
      <div class="flex-between" style="padding:10px 0;border-bottom:1px solid var(--gray-200)">
        <div>
          <span class="badge badge-${a.severity}">${a.severity}</span>
          <span style="margin-left:8px">${escapeHtml(a.message)}</span>
          <div class="muted" style="font-size:12px;margin-top:4px">${fmtDate(a.createdAt)}</div>
        </div>
        ${!a.read ? `<button class="btn btn-ghost btn-sm" onclick="markAlertRead('${a.id}','${targetId}',${!!limitToFive})">Mark read</button>` : ''}
      </div>
    `).join('');
  } catch (e) {
    el.innerHTML = `<div class="error-box">${escapeHtml(e.message)}</div>`;
  }
}

async function markAlertRead(id, targetId, limitToFive) {
  try { await Api.put(`/alerts/${id}/read`); loadAlerts(targetId, limitToFive); } catch (e) { showToast(e.message); }
}
window.markAlertRead = markAlertRead;

// ---------------- Profile ----------------
function wireProfile() {
  document.getElementById('saveProfileBtn').addEventListener('click', async () => {
    try {
      const profile = {
        age: document.getElementById('profAge').value ? Number(document.getElementById('profAge').value) : undefined,
        bloodGroup: document.getElementById('profBlood').value.trim(),
        allergies: document.getElementById('profAllergies').value.trim(),
        chronicConditions: document.getElementById('profConditions').value.split(',').map(s => s.trim()).filter(Boolean),
        emergencyContact: document.getElementById('profEmergencyContact').value.trim()
      };
      const data = await Api.put('/auth/profile', {
        name: document.getElementById('profName').value.trim(),
        language: document.getElementById('profLang').value,
        profile
      });
      Auth.setSession(data.user, Api.token());
      I18n.set(data.user.language);
      I18n.applyToPage(); // re-render all data-i18n text immediately in the new language
      showToast(I18n.t('profileUpdated'));
      VoiceAssistant.speak(I18n.t('profileUpdated'), data.user.language);
    } catch (e) { showToast(e.message); }
  });
}

async function loadProfile() {
  try {
    const { user: u } = await Api.get('/auth/me');
    document.getElementById('profName').value = u.name || '';
    document.getElementById('profLang').value = u.language || 'en';
    const p = u.profile || {};
    document.getElementById('profAge').value = p.age || '';
    document.getElementById('profBlood').value = p.bloodGroup || '';
    document.getElementById('profAllergies').value = p.allergies || '';
    document.getElementById('profConditions').value = (p.chronicConditions || []).join(', ');
    document.getElementById('profEmergencyContact').value = p.emergencyContact || '';
  } catch (e) { showToast(e.message); }
}
