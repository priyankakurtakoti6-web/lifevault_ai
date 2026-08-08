const bcrypt = require('bcryptjs');
const store = require('../db/store');
const { genId, nowISO } = require('../utils/helpers');

async function seed() {
  // ---- Sample Hospitals & Facilities ----
  const existingHospitals = store.all('hospitals');
  if (existingHospitals.length === 0) {
    const hospitals = [
      {
        id: genId('hosp'), name: 'Mysuru District Hospital', tier: 'District Hospital',
        specialties: ['general', 'multi-specialty', 'cardiology', 'trauma', 'obstetrics'],
        lat: 12.2958, lng: 76.6394, bedsAvailable: 18, totalBeds: 120,
        hasICU: true, hasEmergency: true, phone: '0821-2450000',
        address: 'Irwin Road, Mysuru, Karnataka', createdAt: nowISO()
      },
      {
        id: genId('hosp'), name: 'Nanjangud PHC', tier: 'PHC',
        specialties: ['general'],
        lat: 12.1194, lng: 76.6819, bedsAvailable: 4, totalBeds: 10,
        hasICU: false, hasEmergency: false, phone: '08221-224444',
        address: 'Nanjangud Taluk, Mysuru District', createdAt: nowISO()
      },
      {
        id: genId('hosp'), name: 'H.D. Kote Community Health Centre', tier: 'CHC',
        specialties: ['general', 'obstetrics', 'gynecology'],
        lat: 12.2107, lng: 76.2621, bedsAvailable: 6, totalBeds: 30,
        hasICU: false, hasEmergency: true, phone: '08228-233333',
        address: 'H.D. Kote, Mysuru District', createdAt: nowISO()
      },
      {
        id: genId('hosp'), name: 'JSS Multi-Specialty Hospital', tier: 'Tertiary Care',
        specialties: ['multi-specialty', 'cardiology', 'neurology', 'pulmonology', 'gastroenterology', 'trauma', 'orthopedics'],
        lat: 12.3051, lng: 76.6551, bedsAvailable: 32, totalBeds: 450,
        hasICU: true, hasEmergency: true, phone: '0821-2548000',
        address: 'MG Road, Mysuru, Karnataka', createdAt: nowISO()
      },
      {
        id: genId('hosp'), name: 'Periyapatna Taluk Hospital', tier: 'Taluk Hospital',
        specialties: ['general', 'trauma'],
        lat: 12.3389, lng: 76.0836, bedsAvailable: 0, totalBeds: 20,
        hasICU: false, hasEmergency: true, phone: '08221-288000',
        address: 'Periyapatna, Mysuru District', createdAt: nowISO()
      },
      {
        id: genId('hosp'), name: 'K.R. Nagar PHC', tier: 'PHC',
        specialties: ['general', 'obstetrics'],
        lat: 12.4272, lng: 76.3742, bedsAvailable: 3, totalBeds: 8,
        hasICU: false, hasEmergency: false, phone: '08221-247777',
        address: 'K.R. Nagar, Mysuru District', createdAt: nowISO()
      }
    ];
    store.replaceAll('hospitals', hospitals);
    console.log(`Seeded ${hospitals.length} hospitals.`);
  } else {
    console.log('Hospitals already seeded, skipping.');
  }

  // ---- Demo accounts ----
  const existingUsers = store.all('users');
  if (existingUsers.length === 0) {
    const demoUsers = [
      { name: 'Demo Patient', phone: '9000000001', password: 'password123', role: 'patient', language: 'en',
        profile: { age: 34, bloodGroup: 'O+', allergies: 'Penicillin', chronicConditions: ['Diabetes'], emergencyContact: '9000000099' } },
      { name: 'Dr. Asha Rao', phone: '9000000002', password: 'password123', role: 'doctor', language: 'en', profile: {} },
      { name: 'Health Worker Priya', phone: '9000000003', password: 'password123', role: 'health_worker', language: 'kn', profile: {} },
      { name: 'Ambulance Unit 4', phone: '9000000004', password: 'password123', role: 'ambulance', language: 'en', profile: {} },
      { name: 'System Admin', phone: '9000000005', password: 'password123', role: 'admin', language: 'en', profile: {} }
    ];
    for (const u of demoUsers) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      store.insert('users', {
        id: genId('user'), name: u.name, phone: u.phone, role: u.role,
        passwordHash, language: u.language, profile: u.profile, createdAt: nowISO()
      });
    }
    console.log(`Seeded ${demoUsers.length} demo users (password for all: password123).`);
  } else {
    console.log('Users already seeded, skipping.');
  }
}

seed().then(() => {
  console.log('Seeding complete.');
  process.exit(0);
}).catch(e => {
  console.error('Seeding failed:', e);
  process.exit(1);
});
