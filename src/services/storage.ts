import {
  UserProfile,
  ConsentSettings,
  ConnectedDevice,
  HealthSnapshot,
  MedicalRecord,
  Medication,
  EnvironmentalMeasurement,
  AIInsight,
  Checkup,
  PersonalizedPlan,
  EmergencyAlert,
  AuditLog,
  UserRole,
} from '../types';

const STORAGE_KEYS = {
  USER: 'lifesphere_user',
  ROLE: 'lifesphere_role',
  CONSENT: 'lifesphere_consent',
  DEVICES: 'lifesphere_devices',
  SNAPSHOTS: 'lifesphere_snapshots',
  RECORDS: 'lifesphere_records',
  MEDICATIONS: 'lifesphere_medications',
  ENVIRONMENT: 'lifesphere_environment',
  INSIGHTS: 'lifesphere_insights',
  CHECKUPS: 'lifesphere_checkups',
  PLAN: 'lifesphere_plan',
  ALERTS: 'lifesphere_alerts',
  AUDIT_LOGS: 'lifesphere_audit_logs',
  LAST_SYNC: 'lifesphere_last_sync',
  IS_OFFLINE: 'lifesphere_is_offline',
};

// Seed Data
const initialUser: UserProfile = {
  uid: 'usr_89214736',
  email: 'divya03022005@gmail.com',
  fullName: 'Divya Sharma',
  dateOfBirth: '2005-02-03',
  gender: 'Female',
  bloodGroup: 'B+',
  role: 'USER',
  profileCompletion: 92,
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  phone: '+1 (555) 234-5678',
  emergencyContactName: 'Raj Sharma (Parent)',
  emergencyContactPhone: '+1 (555) 987-6543',
  createdAt: '2026-01-15T09:00:00Z',
  updatedAt: '2026-10-11T08:30:00Z',
};

const initialConsent: ConsentSettings = {
  userId: initialUser.uid,
  wearableData: true,
  medicalRecords: true,
  environmentalData: true,
  aiProcessing: true,
  emergencyEscalation: true,
  doctorAccess: true,
  updatedAt: '2026-10-10T14:20:00Z',
};

const initialDevices: ConnectedDevice[] = [
  {
    id: 'dev_pixel_watch_2',
    name: 'Google Pixel Watch 2',
    brand: 'Google Health Connect',
    model: 'GWT9R Wear OS',
    status: 'connected',
    batteryLevel: 88,
    lastSync: '2 minutes ago',
    enabledMetrics: {
      steps: true,
      heartRate: true,
      restingHeartRate: true,
      sleep: true,
      activity: true,
      calories: true,
      bloodOxygen: true,
      bodyTemperature: true,
    },
  },
  {
    id: 'dev_garmin_965',
    name: 'Garmin Forerunner 965',
    brand: 'Garmin Health',
    model: 'FR-965-GPS',
    status: 'connected',
    batteryLevel: 74,
    lastSync: '14 minutes ago',
    enabledMetrics: {
      steps: true,
      heartRate: true,
      restingHeartRate: true,
      sleep: true,
      activity: true,
      calories: true,
      bloodOxygen: true,
      bodyTemperature: false,
    },
  },
  {
    id: 'dev_oura_gen3',
    name: 'Oura Ring Gen 3 Horizon',
    brand: 'Oura Ring',
    model: 'Oura Heritage 3',
    status: 'connected',
    batteryLevel: 62,
    lastSync: '1 hour ago',
    enabledMetrics: {
      steps: false,
      heartRate: true,
      restingHeartRate: true,
      sleep: true,
      activity: false,
      calories: false,
      bloodOxygen: true,
      bodyTemperature: true,
    },
  },
];

const initialSnapshots: HealthSnapshot[] = [
  {
    id: 'snap_07',
    userId: initialUser.uid,
    date: '2026-10-11',
    restingHeartRate: 64,
    bloodPressureSystolic: 118,
    bloodPressureDiastolic: 76,
    bloodOxygen: 98.4,
    sleepHours: 7.8,
    sleepQualityScore: 86,
    steps: 9420,
    activeMinutes: 48,
    weightKg: 58.2,
    hrv: 54,
    timestamp: '2026-10-11T08:00:00Z',
  },
  {
    id: 'snap_06',
    userId: initialUser.uid,
    date: '2026-10-10',
    restingHeartRate: 66,
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 78,
    bloodOxygen: 98.1,
    sleepHours: 7.2,
    sleepQualityScore: 82,
    steps: 10450,
    activeMinutes: 52,
    weightKg: 58.4,
    hrv: 50,
    timestamp: '2026-10-10T08:00:00Z',
  },
  {
    id: 'snap_05',
    userId: initialUser.uid,
    date: '2026-10-09',
    restingHeartRate: 68,
    bloodPressureSystolic: 122,
    bloodPressureDiastolic: 79,
    bloodOxygen: 97.9,
    sleepHours: 6.5,
    sleepQualityScore: 74,
    steps: 8120,
    activeMinutes: 35,
    weightKg: 58.5,
    hrv: 46,
    timestamp: '2026-10-09T08:00:00Z',
  },
  {
    id: 'snap_04',
    userId: initialUser.uid,
    date: '2026-10-08',
    restingHeartRate: 65,
    bloodPressureSystolic: 119,
    bloodPressureDiastolic: 77,
    bloodOxygen: 98.6,
    sleepHours: 8.1,
    sleepQualityScore: 89,
    steps: 11200,
    activeMinutes: 60,
    weightKg: 58.3,
    hrv: 56,
    timestamp: '2026-10-08T08:00:00Z',
  },
  {
    id: 'snap_03',
    userId: initialUser.uid,
    date: '2026-10-07',
    restingHeartRate: 67,
    bloodPressureSystolic: 121,
    bloodPressureDiastolic: 78,
    bloodOxygen: 98.0,
    sleepHours: 7.0,
    sleepQualityScore: 80,
    steps: 9050,
    activeMinutes: 42,
    weightKg: 58.6,
    hrv: 49,
    timestamp: '2026-10-07T08:00:00Z',
  },
  {
    id: 'snap_02',
    userId: initialUser.uid,
    date: '2026-10-06',
    restingHeartRate: 69,
    bloodPressureSystolic: 124,
    bloodPressureDiastolic: 80,
    bloodOxygen: 97.6,
    sleepHours: 6.3,
    sleepQualityScore: 71,
    steps: 7600,
    activeMinutes: 30,
    weightKg: 58.7,
    hrv: 44,
    timestamp: '2026-10-06T08:00:00Z',
  },
  {
    id: 'snap_01',
    userId: initialUser.uid,
    date: '2026-10-05',
    restingHeartRate: 66,
    bloodPressureSystolic: 119,
    bloodPressureDiastolic: 76,
    bloodOxygen: 98.5,
    sleepHours: 7.9,
    sleepQualityScore: 88,
    steps: 10800,
    activeMinutes: 55,
    weightKg: 58.4,
    hrv: 53,
    timestamp: '2026-10-05T08:00:00Z',
  },
];

const initialRecords: MedicalRecord[] = [
  {
    id: 'rec_lab_101',
    userId: initialUser.uid,
    reportName: 'Comprehensive Metabolic & Lipid Panel',
    reportType: 'Lab Report',
    fileType: 'pdf',
    fileSize: 1845200,
    storagePath: 'gs://lifesphere-vault/patients/usr_89214736/lab_lipid_202609.pdf',
    reportDate: '2026-09-15',
    uploadedAt: '2026-09-16T11:20:00Z',
    uploadedBy: 'Dr. Sarah Mitchell, MD',
    uploaderRole: 'DOCTOR',
    version: 1,
    extractedSummary: 'Total Cholesterol: 188 mg/dL (Desirable < 200). HDL: 62 mg/dL. LDL: 108 mg/dL. Fasting Blood Glucose: 92 mg/dL (Normal). HbA1c: 5.3%. Kidney and liver enzymes within normal physiological limits.',
    doctorNotes: 'Excellent metabolic control. Continue low glycemic diet and maintain active aerobic routine.',
  },
  {
    id: 'rec_ecg_102',
    userId: initialUser.uid,
    reportName: '12-Lead Electrocardiogram (Resting ECG)',
    reportType: 'Cardiology ECG',
    fileType: 'pdf',
    fileSize: 2450000,
    storagePath: 'gs://lifesphere-vault/patients/usr_89214736/ecg_resting_202609.pdf',
    reportDate: '2026-09-15',
    uploadedAt: '2026-09-16T11:45:00Z',
    uploadedBy: 'Metropolitan Heart Center',
    uploaderRole: 'DOCTOR',
    version: 1,
    extractedSummary: 'Normal sinus rhythm at 64 bpm. PR interval: 152 ms, QRS duration: 88 ms, QTc: 412 ms. Normal axis. No ischemic ST-T changes or conduction abnormalities noted.',
    doctorNotes: 'Sinus rhythm normal. Heart sounds clear. No murmurs.',
  },
  {
    id: 'rec_resp_103',
    userId: initialUser.uid,
    reportName: 'Pulmonary Function & Spirometry Baseline',
    reportType: 'Clinical Summary',
    fileType: 'pdf',
    fileSize: 1120400,
    storagePath: 'gs://lifesphere-vault/patients/usr_89214736/spirometry_baseline_202608.pdf',
    reportDate: '2026-08-22',
    uploadedAt: '2026-08-23T14:10:00Z',
    uploadedBy: 'usr_89214736',
    uploaderRole: 'USER',
    version: 1,
    extractedSummary: 'FEV1/FVC ratio: 84% (Normal). Peak Expiratory Flow rate preserved. Correlated with mild seasonal allergen reactivity during peak PM2.5 spikes.',
    doctorNotes: 'Recommend monitoring ambient pollen and AQI; use HEPA air filtration when outdoor AQI exceeds 100.',
  },
];

const initialMedications: Medication[] = [
  {
    id: 'med_01',
    userId: initialUser.uid,
    name: 'Vitamin D3 (Cholecalciferol)',
    dosage: '2000 IU',
    frequency: 'Once daily with breakfast',
    instructions: 'Take with food containing healthy fats for optimal absorption.',
    startDate: '2026-01-20',
    prescribedBy: 'Dr. Sarah Mitchell, MD',
    isActive: true,
    adherenceRate: 96,
    doctorVerified: true,
    category: 'Supplement',
  },
  {
    id: 'med_02',
    userId: initialUser.uid,
    name: 'Omega-3 EPA/DHA Pure Triglyceride',
    dosage: '1000 mg',
    frequency: 'Once daily with dinner',
    instructions: 'Cardiovascular and endothelial membrane support.',
    startDate: '2026-03-10',
    prescribedBy: 'Dr. Sarah Mitchell, MD',
    isActive: true,
    adherenceRate: 92,
    doctorVerified: true,
    category: 'Cardiovascular',
  },
  {
    id: 'med_03',
    userId: initialUser.uid,
    name: 'Magnesium Glycinate',
    dosage: '200 mg',
    frequency: 'Once daily, 45 minutes before sleep',
    instructions: 'Supports autonomic parasympathetic recovery and restorative deep sleep.',
    startDate: '2026-05-01',
    prescribedBy: 'Self-Reported / Wellness Consultant',
    isActive: true,
    adherenceRate: 88,
    doctorVerified: false,
    category: 'Supplement',
  },
];

const initialEnvironment: EnvironmentalMeasurement = {
  id: 'env_live_01',
  userId: initialUser.uid,
  location: 'San Francisco Metro / Bay Area, CA',
  aqi: 38,
  aqiCategory: 'Good',
  pm25: 8.4,
  uvIndex: 4.8,
  pollenLevel: 'Moderate',
  temperatureC: 19.5,
  humidity: 58,
  timestamp: '2026-10-11T08:35:00Z',
  healthAdvisory: 'Air quality is satisfactory. Atmospheric conditions are favorable for outdoor cardiovascular activity. Moderate tree pollen detected; sensitive individuals should consider protective sunglasses.',
};

const initialInsights: AIInsight[] = [
  {
    id: 'ins_01',
    userId: initialUser.uid,
    title: 'Autonomic Recovery & Restful Sleep Correlation',
    category: 'SLEEP',
    severity: 'LOW',
    dataUsed: ['Wearable Sleep Architecture (Pixel Watch 2)', 'Heart Rate Variability (Oura Ring)', 'Daily Active Minutes'],
    timePeriod: 'Last 14 Days (Sep 27 – Oct 10, 2026)',
    observation: 'Deep sleep proportion increased from 14% to 21% following days with >45 minutes of daytime aerobic activity.',
    evidence: 'Average nightly HRV rose from 44 ms to 54 ms on nights preceded by workouts completed before 6:00 PM. No sleep fragmentation detected.',
    uncertainty: '12% uncertainty factor due to variable ambient bedroom temperature and self-reported bedtimes.',
    explanation: 'Daytime aerobic exertion augments adenosine accumulation, facilitating deeper non-REM Stage 3 restorative sleep and enhanced nocturnal vagal tone.',
    recommendation: 'Maintain afternoon training schedule between 2:00 PM and 5:00 PM; avoid high-intensity workouts within 3 hours of sleep onset.',
    timestamp: '2026-10-11T06:00:00Z',
  },
  {
    id: 'ins_02',
    userId: initialUser.uid,
    title: 'Environmental AQI Variance & Resting Heart Rate Pattern',
    category: 'RESPIRATORY',
    severity: 'MODERATE',
    dataUsed: ['Ambient AQI / PM2.5 Telemetry', 'Garmin Continuous Resting Heart Rate', 'Daily Step Volume'],
    timePeriod: 'Last 30 Days (Sep 11 – Oct 10, 2026)',
    observation: 'Resting heart rate demonstrated a transient +3 to +4 bpm elevation during the 3 days when local PM2.5 exceeded 35 ug/m3.',
    evidence: 'On Sep 21-23 (AQI peaked at 112), resting HR averaged 71 bpm compared to baseline 65 bpm. SpO2 remained normal at 97.8%.',
    uncertainty: '18% uncertainty factor; transient dehydration or work-related mental stress could have contributed to autonomic fluctuations.',
    explanation: 'Inhaled particulate matter stimulates pulmonary sensory receptors and mild systemic autonomic sympathetic reflex, transiently increasing heart rate.',
    recommendation: 'On days when AQI exceeds 100, transition high-intensity aerobic runs to indoor HEPA-filtered treadmill workouts.',
    timestamp: '2026-10-10T19:30:00Z',
  },
  {
    id: 'ins_03',
    userId: initialUser.uid,
    title: 'Longitudinal Metabolic Stability Across Checkup Cycles',
    category: 'METABOLIC',
    severity: 'LOW',
    dataUsed: ['Clinical Lab Panel (Sep 15, 2026)', 'Previous Lab Panel (Jun 12, 2026)', 'Wearable Weight Trend'],
    timePeriod: 'Last 90 Days (Jul – Sep 2026)',
    observation: 'Fasting glucose and total cholesterol maintained consistent optimal alignment with stable body mass index (BMI 20.8).',
    evidence: 'Fasting glucose shifted from 94 mg/dL to 92 mg/dL (-2.1%); HDL cholesterol increased from 58 mg/dL to 62 mg/dL (+6.9%).',
    uncertainty: '8% uncertainty factor; high clinical laboratory analytical precision confirmed by certified lab equipment.',
    explanation: 'Consistent Mediterranean dietary pattern paired with regular physical activity sustains insulin sensitivity and favorable lipid fractions.',
    recommendation: 'Continue current nutritional regimen. Schedule the upcoming October monthly clinical review to review biomarker continuity.',
    timestamp: '2026-10-09T14:15:00Z',
  },
];

const initialCheckups: Checkup[] = [
  {
    id: 'chk_upcoming_202610',
    userId: initialUser.uid,
    checkupDate: '2026-10-18',
    clinicOrDoctor: 'Dr. Sarah Mitchell, MD — Pacific Integrative Health Clinic',
    status: 'UPCOMING',
    doctorVerified: true,
  },
  {
    id: 'chk_completed_202609',
    userId: initialUser.uid,
    checkupDate: '2026-09-15',
    clinicOrDoctor: 'Dr. Sarah Mitchell, MD — Pacific Integrative Health Clinic',
    status: 'COMPLETED',
    systolicBP: 118,
    diastolicBP: 76,
    fastingGlucose: 92,
    cholesterolTotal: 188,
    hdl: 62,
    ldl: 108,
    weightKg: 58.4,
    doctorNotes: 'Patient exhibits excellent overall health metrics. Blood pressure is optimal (118/76 mmHg). Cardiovascular examination unremarkable. Recommended continuation of active lifestyle, omega-3, and vitamin D3.',
    doctorRecommendations: [
      'Maintain 150+ minutes of weekly moderate-to-vigorous cardiovascular activity.',
      'Sustain balanced hydration and monitor local air quality during outdoor workouts.',
      'Continue current supplement regimen; next comprehensive panel in 6 months.',
      'Upload updated biometric reports following any external lab visits.',
    ],
    doctorVerified: true,
    completedAt: '2026-09-15T15:30:00Z',
    previousComparisonDelta: {
      systolicBPChange: -3,
      glucoseChange: -2,
      cholesterolChange: -6,
      weightChange: -0.3,
      summary: 'Improved cardiovascular and glycemic indicators compared to June baseline. Systolic blood pressure reduced by 3 mmHg with stabilized HDL/LDL ratio.',
    },
  },
];

const initialPlan: PersonalizedPlan = {
  userId: initialUser.uid,
  updatedAt: '2026-10-11T08:00:00Z',
  healthGoals: [
    {
      target: 'Sustain Resting Heart Rate <= 65 bpm',
      progress: 94,
      action: 'Cardiovascular endurance training 4x weekly with recovery zones',
    },
    {
      target: 'Attain >= 7.5 Hours Restorative Sleep Nightly',
      progress: 88,
      action: 'Maintain consistent 10:30 PM sleep schedule and avoid screens 45 mins prior',
    },
    {
      target: 'Aerobic Activity Adaptation to Air Quality',
      progress: 100,
      action: 'Shift to indoor training when ambient PM2.5 > 25 ug/m3',
    },
  ],
  dietPlan: [
    {
      mealCategory: 'Breakfast',
      recommendation: 'Steel-cut oats with chia seeds, wild blueberries, and raw walnuts; unsweetened green tea',
      rationale: 'Provides slow-burning complex carbohydrates, polyphenols, and omega-3 fatty acids for cognitive vitality.',
      nutritionalFocus: 'Low glycemic index, rich in prebiotic fiber and antioxidants',
    },
    {
      mealCategory: 'Lunch',
      recommendation: 'Mediterranean grilled wild salmon with quinoa, baby spinach, roasted bell peppers, and extra virgin olive oil',
      rationale: 'Promotes lean muscle maintenance, vascular endothelial support, and lipid stability.',
      nutritionalFocus: 'High bioavailability protein, EPA/DHA, micronutrient density',
    },
    {
      mealCategory: 'Dinner',
      recommendation: 'Lentil turmeric stew with steamed broccoli, roasted sweet potato, and organic pumpkin seeds',
      rationale: 'Supports nighttime cellular repair without overburdening digestive metabolic pathways before sleep.',
      nutritionalFocus: 'Plant phytonutrients, magnesium, potassium, clean complex carbs',
    },
    {
      mealCategory: 'Snacks',
      recommendation: 'Handful of raw almonds, fresh sliced cucumber with hummus, or 85% dark chocolate (15g)',
      rationale: 'Steady blood sugar balance without glycemic spikes or crashes.',
      nutritionalFocus: 'Flavonoids, monounsaturated fats',
    },
  ],
  lifestyleGuidance: [
    'Morning sunlight exposure: 10–15 minutes within 30 minutes of waking to anchor circadian rhythm.',
    'Hydration target: 2.4 liters of filtered water daily, supplemented with electrolytes on training days.',
    'Post-prandial movement: 10-minute light walk after lunch and dinner to blunten blood glucose excursions.',
  ],
  cautionaryNotes: [
    'All guidance is algorithmically synthesized for preventive wellness optimization and does not replace professional medical diagnosis or clinical treatment.',
    'Do not adjust, alter, or discontinue prescribed medications without explicit physician consultation.',
  ],
};

const initialAlerts: EmergencyAlert[] = [
  {
    alertId: 'alt_sim_01',
    userId: initialUser.uid,
    trigger: 'Elevated Sustained Heart Rate with Drop in Peripheral Oxygen (Simulated)',
    evidence: 'Wearable reported sustained 132 bpm resting HR for 18 minutes while stationary, accompanied by SpO2 reading of 91.2%.',
    uncertainty: 'Sensor motion artifact, sensor misplacement, or cold extremity vasoconstriction can produce false positive readings (Est. 30% sensor variance).',
    status: 'SAFE',
    createdAt: '2026-10-05T18:22:00Z',
    shownAt: '2026-10-05T18:22:10Z',
    confirmedAt: '2026-10-05T18:24:05Z',
    actionResult: 'User tapped [I\'m Safe]. User noted: Sensor band was loose during sauna recovery.',
  },
];

const initialAuditLogs: AuditLog[] = [
  {
    id: 'log_01',
    userId: initialUser.uid,
    actorId: initialUser.uid,
    actorRole: 'USER',
    action: 'USER_LOGIN',
    resourceType: 'auth_session',
    resourceId: 'sess_99182',
    timestamp: '2026-10-11T08:15:00Z',
    ipAddress: '192.168.1.104',
    details: 'User authenticated successfully via biometric session credentials.',
  },
  {
    id: 'log_02',
    userId: initialUser.uid,
    actorId: 'Dr. Sarah Mitchell, MD',
    actorRole: 'DOCTOR',
    action: 'CLINICAL_TIMELINE_VIEW',
    resourceType: 'patient_timeline',
    resourceId: initialUser.uid,
    timestamp: '2026-10-10T16:45:00Z',
    ipAddress: '172.56.21.8',
    details: 'Authorized physician reviewed longitudinal vital snapshot and lab panel.',
  },
  {
    id: 'log_03',
    userId: initialUser.uid,
    actorId: initialUser.uid,
    actorRole: 'USER',
    action: 'CONSENT_UPDATE',
    resourceType: 'consents',
    resourceId: initialUser.uid,
    timestamp: '2026-10-10T14:20:00Z',
    ipAddress: '192.168.1.104',
    details: 'User re-verified consent permissions for wearable telemetry and environmental tracking.',
  },
  {
    id: 'log_04',
    userId: initialUser.uid,
    actorId: initialUser.uid,
    actorRole: 'USER',
    action: 'WEARABLE_SYNC',
    resourceType: 'wearable_measurements',
    resourceId: 'dev_pixel_watch_2',
    timestamp: '2026-10-11T08:33:00Z',
    ipAddress: '192.168.1.104',
    details: 'Synchronized 14,400 sensor data points across heart rate, SpO2, and sleep stages.',
  },
];

// In-Memory cache with LocalStorage synchronization
class LifeSphereStorageService {
  private user: UserProfile = initialUser;
  private currentRole: UserRole = 'USER';
  private consent: ConsentSettings = initialConsent;
  private devices: ConnectedDevice[] = initialDevices;
  private snapshots: HealthSnapshot[] = initialSnapshots;
  private records: MedicalRecord[] = initialRecords;
  private medications: Medication[] = initialMedications;
  private environment: EnvironmentalMeasurement = initialEnvironment;
  private insights: AIInsight[] = initialInsights;
  private checkups: Checkup[] = initialCheckups;
  private plan: PersonalizedPlan = initialPlan;
  private alerts: EmergencyAlert[] = initialAlerts;
  private auditLogs: AuditLog[] = initialAuditLogs;
  private lastSync: string = new Date().toISOString();
  private isOffline: boolean = false;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;
    try {
      const u = localStorage.getItem(STORAGE_KEYS.USER);
      if (u) this.user = JSON.parse(u);

      const r = localStorage.getItem(STORAGE_KEYS.ROLE);
      if (r) this.currentRole = r as UserRole;

      const c = localStorage.getItem(STORAGE_KEYS.CONSENT);
      if (c) this.consent = JSON.parse(c);

      const d = localStorage.getItem(STORAGE_KEYS.DEVICES);
      if (d) this.devices = JSON.parse(d);

      const s = localStorage.getItem(STORAGE_KEYS.SNAPSHOTS);
      if (s) this.snapshots = JSON.parse(s);

      const rec = localStorage.getItem(STORAGE_KEYS.RECORDS);
      if (rec) this.records = JSON.parse(rec);

      const m = localStorage.getItem(STORAGE_KEYS.MEDICATIONS);
      if (m) this.medications = JSON.parse(m);

      const env = localStorage.getItem(STORAGE_KEYS.ENVIRONMENT);
      if (env) this.environment = JSON.parse(env);

      const ins = localStorage.getItem(STORAGE_KEYS.INSIGHTS);
      if (ins) this.insights = JSON.parse(ins);

      const chk = localStorage.getItem(STORAGE_KEYS.CHECKUPS);
      if (chk) this.checkups = JSON.parse(chk);

      const p = localStorage.getItem(STORAGE_KEYS.PLAN);
      if (p) this.plan = JSON.parse(p);

      const alt = localStorage.getItem(STORAGE_KEYS.ALERTS);
      if (alt) this.alerts = JSON.parse(alt);

      const al = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      if (al) this.auditLogs = JSON.parse(al);

      const ls = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      if (ls) this.lastSync = ls;

      const off = localStorage.getItem(STORAGE_KEYS.IS_OFFLINE);
      if (off) this.isOffline = off === 'true';
    } catch (err) {
      console.warn('Could not load LifeSphere storage from localStorage, using defaults', err);
    }
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(this.user));
      localStorage.setItem(STORAGE_KEYS.ROLE, this.currentRole);
      localStorage.setItem(STORAGE_KEYS.CONSENT, JSON.stringify(this.consent));
      localStorage.setItem(STORAGE_KEYS.DEVICES, JSON.stringify(this.devices));
      localStorage.setItem(STORAGE_KEYS.SNAPSHOTS, JSON.stringify(this.snapshots));
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(this.records));
      localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(this.medications));
      localStorage.setItem(STORAGE_KEYS.ENVIRONMENT, JSON.stringify(this.environment));
      localStorage.setItem(STORAGE_KEYS.INSIGHTS, JSON.stringify(this.insights));
      localStorage.setItem(STORAGE_KEYS.CHECKUPS, JSON.stringify(this.checkups));
      localStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(this.plan));
      localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(this.alerts));
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(this.auditLogs));
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, this.lastSync);
      localStorage.setItem(STORAGE_KEYS.IS_OFFLINE, String(this.isOffline));
    } catch (err) {
      console.warn('Could not persist to localStorage', err);
    }
    this.notify();
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notify(): void {
    this.listeners.forEach((cb) => cb());
  }

  // User & Roles
  public getUser(): UserProfile {
    return this.user;
  }

  public updateUser(partial: Partial<UserProfile>): void {
    this.user = {
      ...this.user,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    this.logAction('USER_PROFILE_UPDATE', 'users', this.user.uid, 'User profile updated');
    this.saveToStorage();
  }

  public getCurrentRole(): UserRole {
    return this.currentRole;
  }

  public setCurrentRole(role: UserRole): void {
    this.currentRole = role;
    this.logAction('ROLE_SWITCH', 'auth_session', this.user.uid, `Switched interface view to ${role}`);
    this.saveToStorage();
  }

  // Consent
  public getConsent(): ConsentSettings {
    return this.consent;
  }

  public updateConsent(partial: Partial<ConsentSettings>): void {
    this.consent = {
      ...this.consent,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    this.logAction('CONSENT_UPDATE', 'consents', this.user.uid, 'User modified privacy & processing consent permissions');
    this.saveToStorage();
  }

  // Devices & Wearables
  public getDevices(): ConnectedDevice[] {
    return this.devices;
  }

  public toggleDeviceConnection(deviceId: string): void {
    this.devices = this.devices.map((d) =>
      d.id === deviceId
        ? {
            ...d,
            status: d.status === 'connected' ? 'disconnected' : 'connected',
            lastSync: d.status === 'disconnected' ? 'Just now' : d.lastSync,
          }
        : d
    );
    this.logAction('DEVICE_CONNECTION_TOGGLE', 'wearable_devices', deviceId, 'Toggled connection status');
    this.touchSync();
    this.saveToStorage();
  }

  public toggleDeviceMetric(deviceId: string, metric: keyof ConnectedDevice['enabledMetrics']): void {
    this.devices = this.devices.map((d) =>
      d.id === deviceId
        ? {
            ...d,
            enabledMetrics: {
              ...d.enabledMetrics,
              [metric]: !d.enabledMetrics[metric],
            },
          }
        : d
    );
    this.logAction('DEVICE_METRIC_PERMISSION', 'wearable_devices', deviceId, `Toggled metric permission: ${metric}`);
    this.saveToStorage();
  }

  public syncDeviceNow(deviceId: string): void {
    this.devices = this.devices.map((d) =>
      d.id === deviceId ? { ...d, lastSync: 'Just now', status: 'connected' } : d
    );
    this.touchSync();
    this.logAction('WEARABLE_SYNC', 'wearable_devices', deviceId, 'Manual wearable synchronization triggered');
    this.saveToStorage();
  }

  // Snapshots
  public getSnapshots(): HealthSnapshot[] {
    return this.snapshots;
  }

  public getLatestSnapshot(): HealthSnapshot {
    return this.snapshots[0];
  }

  public addSnapshot(snapshot: Omit<HealthSnapshot, 'id' | 'timestamp'>): void {
    const newSnap: HealthSnapshot = {
      ...snapshot,
      id: `snap_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    this.snapshots = [newSnap, ...this.snapshots];
    this.logAction('SNAPSHOT_RECORDED', 'health_snapshots', newSnap.id, 'New daily health snapshot added');
    this.touchSync();
    this.saveToStorage();
  }

  // Medical Records & Lab Reports
  public getRecords(): MedicalRecord[] {
    return this.records;
  }

  public addRecord(record: Omit<MedicalRecord, 'id' | 'uploadedAt' | 'version'>): MedicalRecord {
    const newRec: MedicalRecord = {
      ...record,
      id: `rec_${Date.now()}`,
      uploadedAt: new Date().toISOString(),
      version: 1,
    };
    this.records = [newRec, ...this.records];
    this.logAction('MEDICAL_REPORT_UPLOAD', 'medical_records', newRec.id, `Uploaded ${newRec.reportName} (${newRec.fileType.toUpperCase()})`);
    this.touchSync();
    this.saveToStorage();
    return newRec;
  }

  public deleteRecord(recordId: string): void {
    const target = this.records.find((r) => r.id === recordId);
    this.records = this.records.filter((r) => r.id !== recordId);
    this.logAction('MEDICAL_REPORT_DELETE', 'medical_records', recordId, `Deleted ${target?.reportName || recordId}`);
    this.touchSync();
    this.saveToStorage();
  }

  // Medications
  public getMedications(): Medication[] {
    return this.medications;
  }

  public addMedication(med: Omit<Medication, 'id'>): void {
    const newMed: Medication = {
      ...med,
      id: `med_${Date.now()}`,
    };
    this.medications = [newMed, ...this.medications];
    this.logAction('MEDICATION_ADDED', 'medications', newMed.id, `Added medication ${newMed.name}`);
    this.touchSync();
    this.saveToStorage();
  }

  public toggleMedicationActive(medId: string): void {
    this.medications = this.medications.map((m) =>
      m.id === medId ? { ...m, isActive: !m.isActive } : m
    );
    this.logAction('MEDICATION_TOGGLE', 'medications', medId, 'Toggled medication status');
    this.touchSync();
    this.saveToStorage();
  }

  public logDoseTaken(medId: string): void {
    this.medications = this.medications.map((m) =>
      m.id === medId ? { ...m, adherenceRate: Math.min(100, m.adherenceRate + 2) } : m
    );
    this.logAction('DOSE_LOGGED', 'medications', medId, 'User marked scheduled dose taken');
    this.touchSync();
    this.saveToStorage();
  }

  // Environment
  public getEnvironment(): EnvironmentalMeasurement {
    return this.environment;
  }

  public updateEnvironment(env: Partial<EnvironmentalMeasurement>): void {
    this.environment = {
      ...this.environment,
      ...env,
      timestamp: new Date().toISOString(),
    };
    this.logAction('ENVIRONMENT_UPDATE', 'environmental_measurements', this.environment.id, 'Updated ambient environmental conditions');
    this.saveToStorage();
  }

  // AI Insights
  public getInsights(): AIInsight[] {
    // If AI processing consent is revoked, return empty or notice
    if (!this.consent.aiProcessing) {
      return [];
    }
    return this.insights;
  }

  public addInsight(insight: Omit<AIInsight, 'id' | 'timestamp'>): void {
    const newInsight: AIInsight = {
      ...insight,
      id: `ins_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    this.insights = [newInsight, ...this.insights];
    this.logAction('AI_INSIGHT_GENERATED', 'ai_insights', newInsight.id, `Generated explainable insight: ${newInsight.title}`);
    this.saveToStorage();
  }

  // Checkups & Post Checkup Update
  public getCheckups(): Checkup[] {
    return this.checkups;
  }

  public completeCheckup(
    checkupId: string,
    data: {
      systolicBP: number;
      diastolicBP: number;
      fastingGlucose: number;
      cholesterolTotal: number;
      weightKg: number;
      doctorNotes: string;
      doctorRecommendations: string[];
    }
  ): void {
    const prevCompleted = this.checkups.find((c) => c.status === 'COMPLETED' && c.systolicBP);
    const systolicChange = prevCompleted && prevCompleted.systolicBP ? data.systolicBP - prevCompleted.systolicBP : 0;
    const glucoseChange = prevCompleted && prevCompleted.fastingGlucose ? data.fastingGlucose - prevCompleted.fastingGlucose : 0;
    const cholChange = prevCompleted && prevCompleted.cholesterolTotal ? data.cholesterolTotal - prevCompleted.cholesterolTotal : 0;
    const weightChange = prevCompleted && prevCompleted.weightKg ? data.weightKg - prevCompleted.weightKg : 0;

    const deltaSummary = `Compared to previous visit: Systolic BP ${systolicChange >= 0 ? '+' : ''}${systolicChange} mmHg, Fasting Glucose ${glucoseChange >= 0 ? '+' : ''}${glucoseChange} mg/dL, Total Cholesterol ${cholChange >= 0 ? '+' : ''}${cholChange} mg/dL.`;

    this.checkups = this.checkups.map((c) =>
      c.id === checkupId
        ? {
            ...c,
            ...data,
            status: 'COMPLETED',
            doctorVerified: true,
            completedAt: new Date().toISOString(),
            previousComparisonDelta: {
              systolicBPChange: systolicChange,
              glucoseChange,
              cholesterolChange: cholChange,
              weightChange,
              summary: deltaSummary,
            },
          }
        : c
    );

    // Schedule next upcoming checkup 30 days from now
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 30);
    const newUpcoming: Checkup = {
      id: `chk_upcoming_${Date.now()}`,
      userId: this.user.uid,
      checkupDate: nextDate.toISOString().split('T')[0],
      clinicOrDoctor: 'Dr. Sarah Mitchell, MD — Pacific Integrative Health Clinic',
      status: 'UPCOMING',
      doctorVerified: true,
    };
    this.checkups = [newUpcoming, ...this.checkups];

    // Also update health snapshot for today
    this.addSnapshot({
      userId: this.user.uid,
      date: new Date().toISOString().split('T')[0],
      restingHeartRate: 63,
      bloodPressureSystolic: data.systolicBP,
      bloodPressureDiastolic: data.diastolicBP,
      bloodOxygen: 98.8,
      sleepHours: 7.7,
      sleepQualityScore: 88,
      steps: 9800,
      activeMinutes: 50,
      weightKg: data.weightKg,
      hrv: 58,
    });

    this.logAction('CHECKUP_COMPLETED', 'checkups', checkupId, 'Monthly check-up workflow completed and comparison updated');
    this.touchSync();
    this.saveToStorage();
  }

  // Personalized Plan
  public getPlan(): PersonalizedPlan {
    return this.plan;
  }

  public updatePlan(newPlan: PersonalizedPlan): void {
    this.plan = newPlan;
    this.logAction('PLAN_UPDATED', 'personalized_plans', this.user.uid, 'Updated personalized health and diet plan');
    this.saveToStorage();
  }

  // Emergency Alerts
  public getAlerts(): EmergencyAlert[] {
    return this.alerts;
  }

  public getActiveAlert(): EmergencyAlert | undefined {
    return this.alerts.find((a) => a.status === 'ACTIVE');
  }

  public triggerSimulatedEmergency(triggerReason?: string): EmergencyAlert {
    const newAlert: EmergencyAlert = {
      alertId: `alt_${Date.now()}`,
      userId: this.user.uid,
      trigger: triggerReason || 'Critical Tachycardia (>135 bpm) combined with Sudden Desaturation (<89%)',
      evidence: 'Continuous photoplethysmography sensor detected 138 bpm resting pulse for >12 min. SpO2 sensor registered 88.6%. Ambient temperature normal.',
      uncertainty: 'Sensor motion artifacts, perspiration, or sensor detachment may produce synthetic anomalies (Confidence ~78%). Requires user verification.',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      shownAt: new Date().toISOString(),
    };
    this.alerts = [newAlert, ...this.alerts];
    this.logAction('EMERGENCY_ALERT_TRIGGERED', 'emergency_alerts', newAlert.alertId, 'Potential critical pattern surfaced in UI');
    this.touchSync();
    this.saveToStorage();
    return newAlert;
  }

  public confirmEmergencyAction(alertId: string): void {
    this.alerts = this.alerts.map((a) =>
      a.alertId === alertId
        ? {
            ...a,
            status: 'CONFIRMED',
            confirmedAt: new Date().toISOString(),
            actionResult: 'User confirmed emergency escalation. Primary emergency contact notified via SMS API. Telehealth rapid triage link dispatched.',
          }
        : a
    );
    this.logAction('EMERGENCY_CONFIRMED', 'emergency_alerts', alertId, 'User explicitly confirmed emergency escalation action');
    this.saveToStorage();
  }

  public markAlertSafe(alertId: string, reason?: string): void {
    this.alerts = this.alerts.map((a) =>
      a.alertId === alertId
        ? {
            ...a,
            status: 'SAFE',
            cancelledAt: new Date().toISOString(),
            actionResult: reason || 'User tapped [I\'m Safe]. Confirmed false positive reading or resolved activity artifact.',
          }
        : a
    );
    this.logAction('EMERGENCY_MARKED_SAFE', 'emergency_alerts', alertId, 'User marked alert as safe');
    this.saveToStorage();
  }

  public cancelAlert(alertId: string): void {
    this.alerts = this.alerts.map((a) =>
      a.alertId === alertId
        ? {
            ...a,
            status: 'CANCELLED',
            cancelledAt: new Date().toISOString(),
            actionResult: 'User cancelled alert dialog without escalation.',
          }
        : a
    );
    this.logAction('EMERGENCY_CANCELLED', 'emergency_alerts', alertId, 'User cancelled alert modal');
    this.saveToStorage();
  }

  // Audit Logs
  public getAuditLogs(): AuditLog[] {
    return this.auditLogs;
  }

  public logAction(
    action: string,
    resourceType: string,
    resourceId: string,
    details: string,
    actorId?: string,
    actorRole?: UserRole
  ): void {
    const newLog: AuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      userId: this.user.uid,
      actorId: actorId || this.user.uid,
      actorRole: actorRole || this.currentRole,
      action,
      resourceType,
      resourceId,
      timestamp: new Date().toISOString(),
      ipAddress: '192.168.1.104 (Authenticated Session)',
      details,
    };
    this.auditLogs = [newLog, ...this.auditLogs];
    if (this.auditLogs.length > 200) {
      this.auditLogs = this.auditLogs.slice(0, 200);
    }
  }

  // Synchronization
  public getLastSync(): string {
    return this.lastSync;
  }

  public touchSync(): void {
    this.lastSync = new Date().toISOString();
    this.saveToStorage();
  }

  public getIsOffline(): boolean {
    return this.isOffline;
  }

  public toggleOfflineMode(): void {
    this.isOffline = !this.isOffline;
    if (!this.isOffline) {
      this.touchSync();
    }
    this.logAction('NETWORK_STATE_CHANGE', 'system', 'network', `Offline mode set to ${this.isOffline}`);
    this.saveToStorage();
  }

  // Data Export & Account Deletion
  public exportAllData(): string {
    const fullExport = {
      exportVersion: '1.0.0',
      exportedAt: new Date().toISOString(),
      disclaimer: 'LifeSphere AI Continuous Personal Health Data Archive. For clinical review and personal backup only.',
      user: this.user,
      consent: this.consent,
      devices: this.devices,
      snapshots: this.snapshots,
      records: this.records,
      medications: this.medications,
      environment: this.environment,
      insights: this.insights,
      checkups: this.checkups,
      plan: this.plan,
      alerts: this.alerts,
      auditLogs: this.auditLogs,
    };
    this.logAction('DATA_EXPORT_REQUEST', 'user_data', this.user.uid, 'Complete health archive downloaded');
    this.saveToStorage();
    return JSON.stringify(fullExport, null, 2);
  }

  public resetAllData(): void {
    if (typeof window !== 'undefined') {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    }
    this.user = initialUser;
    this.currentRole = 'USER';
    this.consent = initialConsent;
    this.devices = initialDevices;
    this.snapshots = initialSnapshots;
    this.records = initialRecords;
    this.medications = initialMedications;
    this.environment = initialEnvironment;
    this.insights = initialInsights;
    this.checkups = initialCheckups;
    this.plan = initialPlan;
    this.alerts = initialAlerts;
    this.auditLogs = initialAuditLogs;
    this.lastSync = new Date().toISOString();
    this.isOffline = false;
    this.notify();
  }
}

export const storage = new LifeSphereStorageService();
