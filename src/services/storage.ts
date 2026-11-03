import {
  UserProfile,
  ConsentSettings,
  ConnectedDevice,
  HealthSnapshot,
  WearableMeasurement,
  MedicalRecord,
  Medication,
  EnvironmentalMeasurement,
  AIInsight,
  Checkup,
  PersonalizedPlan,
  EmergencyAlert,
  EmergencyContact,
  HealthAlertRule,
  AuditLog,
  UserRole,
} from '../types';
import {
  saveWearableMeasurementToFirestore,
  saveWearableDeviceToFirestore,
  saveHealthSnapshotToFirestore,
  saveUserProfileToFirestore,
} from './firebase';

const STORAGE_KEYS = {
  USER: 'lifesphere_user',
  ROLE: 'lifesphere_role',
  CONSENT: 'lifesphere_consent',
  DEVICES: 'lifesphere_devices',
  MEASUREMENTS: 'lifesphere_measurements',
  SNAPSHOTS: 'lifesphere_snapshots',
  RECORDS: 'lifesphere_records',
  MEDICATIONS: 'lifesphere_medications',
  ENVIRONMENT: 'lifesphere_environment',
  INSIGHTS: 'lifesphere_insights',
  CHECKUPS: 'lifesphere_checkups',
  PLAN: 'lifesphere_plan',
  ALERTS: 'lifesphere_alerts',
  AUDIT_LOGS: 'lifesphere_audit_logs',
  CONTACTS: 'lifesphere_contacts',
  RULES: 'lifesphere_rules',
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
  phone: '8610346459',
  emergencyContactName: 'Primary Emergency Contact',
  emergencyContactPhone: '8610346459',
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
    model: 'GWT9R Wear OS 4.0',
    category: 'smartwatch',
    connectionType: 'bluetooth_le',
    bluetoothAddress: '4C:75:A8:92:B1:04',
    rssi: -56,
    status: 'connected',
    batteryLevel: 88,
    lastSync: '1 minute ago',
    lastPacketRawHex: '16 4C 00 24 03 62 1A F2',
    firestoreSynced: true,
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
    id: 'dev_apple_watch_ultra',
    name: 'Apple Watch Ultra 2',
    brand: 'Apple Health',
    model: 'A2986 watchOS 10.4',
    category: 'smartwatch',
    connectionType: 'bluetooth_le',
    bluetoothAddress: 'A4:C3:F0:8D:19:2E',
    rssi: -62,
    status: 'connected',
    batteryLevel: 94,
    lastSync: 'Just now',
    lastPacketRawHex: '10 48 00 1E 02 98 24 3A',
    firestoreSynced: true,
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
    id: 'dev_pixel8_companion',
    name: 'Google Pixel 8 Pro Companion',
    brand: 'Android Companion',
    model: 'Tensor G3 Sensor Hub',
    category: 'smartphone',
    connectionType: 'bluetooth_le',
    bluetoothAddress: 'F2:88:1B:77:3A:90',
    rssi: -48,
    status: 'connected',
    batteryLevel: 82,
    lastSync: 'Just now',
    lastPacketRawHex: '02 01 06 1A FF 4C 00 02',
    firestoreSynced: true,
    enabledMetrics: {
      steps: true,
      heartRate: false,
      restingHeartRate: false,
      sleep: true,
      activity: true,
      calories: true,
      bloodOxygen: false,
      bodyTemperature: false,
    },
  },
  {
    id: 'dev_whoop_strap',
    name: 'Whoop 4.0 Biometric Strap',
    brand: 'Whoop',
    model: 'Whoop BLE 4.0 Sensor',
    category: 'wristband',
    connectionType: 'bluetooth_le',
    bluetoothAddress: 'E8:42:01:DF:7C:15',
    rssi: -64,
    status: 'connected',
    batteryLevel: 71,
    lastSync: '3 minutes ago',
    lastPacketRawHex: '16 4D 02 44 01 70 19 BC',
    firestoreSynced: true,
    enabledMetrics: {
      steps: false,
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
    id: 'dev_fitbit_charge6',
    name: 'Fitbit Charge 6 Band',
    brand: 'Fitbit',
    model: 'FB-423 Continuous ECG/HR',
    category: 'wristband',
    connectionType: 'bluetooth_le',
    bluetoothAddress: 'C0:28:8D:34:E9:12',
    rssi: -59,
    status: 'connected',
    batteryLevel: 65,
    lastSync: '12 minutes ago',
    lastPacketRawHex: '10 46 00 12 01 99 20 AA',
    firestoreSynced: true,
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
];

const initialMeasurements: WearableMeasurement[] = [
  {
    id: 'meas_init_01',
    userId: initialUser.uid,
    metric: 'heart_rate',
    value: 68,
    unit: 'bpm',
    source: 'Google Pixel Watch 2',
    deviceId: 'dev_pixel_watch_2',
    deviceCategory: 'smartwatch',
    rawHex: '16 44 00 24 03',
    firestoreSynced: true,
    cloudDocId: 'fs_meas_001',
    timestamp: '2026-10-11T08:32:00Z',
  },
  {
    id: 'meas_init_02',
    userId: initialUser.uid,
    metric: 'blood_oxygen',
    value: 98.6,
    unit: '%',
    source: 'Apple Watch Ultra 2',
    deviceId: 'dev_apple_watch_ultra',
    deviceCategory: 'smartwatch',
    rawHex: '00 62 03 E8 00',
    firestoreSynced: true,
    cloudDocId: 'fs_meas_002',
    timestamp: '2026-10-11T08:31:45Z',
  },
  {
    id: 'meas_init_03',
    userId: initialUser.uid,
    metric: 'steps',
    value: 9450,
    unit: 'steps',
    source: 'Google Pixel 8 Pro Companion',
    deviceId: 'dev_pixel8_companion',
    deviceCategory: 'smartphone',
    rawHex: '01 00 00 24 EA',
    firestoreSynced: true,
    cloudDocId: 'fs_meas_003',
    timestamp: '2026-10-11T08:31:00Z',
  },
  {
    id: 'meas_init_04',
    userId: initialUser.uid,
    metric: 'hrv',
    value: 62,
    unit: 'ms',
    source: 'Whoop 4.0 Biometric Strap',
    deviceId: 'dev_whoop_strap',
    deviceCategory: 'wristband',
    rawHex: '10 3E 00 00',
    firestoreSynced: true,
    cloudDocId: 'fs_meas_004',
    timestamp: '2026-10-11T08:30:15Z',
  },
  {
    id: 'meas_init_05',
    userId: initialUser.uid,
    metric: 'body_temp',
    value: 36.6,
    unit: '°C',
    source: 'Fitbit Charge 6 Band',
    deviceId: 'dev_fitbit_charge6',
    deviceCategory: 'wristband',
    rawHex: '00 01 6E FE',
    firestoreSynced: true,
    cloudDocId: 'fs_meas_005',
    timestamp: '2026-10-11T08:29:30Z',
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
    remindersEnabled: true,
    dailyIntakeTimes: ['08:00'],
    schedules: [
      {
        id: 'sch_med01_1',
        time: '08:00',
        label: 'Breakfast Dose',
        enabled: true,
        offsetMinutes: 0,
      },
    ],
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
    remindersEnabled: true,
    dailyIntakeTimes: ['19:30'],
    schedules: [
      {
        id: 'sch_med02_1',
        time: '19:30',
        label: 'Evening Dinner Dose',
        enabled: true,
        offsetMinutes: 0,
      },
    ],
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
    remindersEnabled: true,
    dailyIntakeTimes: ['22:15'],
    schedules: [
      {
        id: 'sch_med03_1',
        time: '22:15',
        label: 'Pre-Sleep Recovery Dose',
        enabled: true,
        offsetMinutes: 5,
      },
    ],
  },
];

const initialEnvironment: EnvironmentalMeasurement = {
  id: 'env_live_01',
  userId: initialUser.uid,
  location: 'Salem, Tamil Nadu, India',
  aqi: 35,
  aqiCategory: 'Good',
  pm25: 7.8,
  uvIndex: 5.2,
  pollenLevel: 'Moderate',
  temperatureC: 28.5,
  humidity: 62,
  timestamp: '2026-10-11T08:35:00Z',
  healthAdvisory: 'Air quality in Salem, Tamil Nadu is favorable near the Shevaroy Hills corridors. Conditions are optimal for morning cardiovascular workouts with moderate pollen dispersion.',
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
    deliveryStatus: 'ACKNOWLEDGED',
    contactsNotified: ['Primary Contact (8610346459)'],
  },
];

const initialEmergencyContacts: EmergencyContact[] = [
  {
    id: 'contact_01',
    userId: initialUser.uid,
    name: 'Primary Emergency Contact',
    relationship: 'Family / Immediate Caregiver',
    phone: '8610346459',
    email: 'contact@example.com',
    notifyOnSos: true,
    notifyOnCriticalAlert: true,
  },
];

const initialHealthAlertRules: HealthAlertRule[] = [
  {
    id: 'rule_01',
    userId: initialUser.uid,
    metric: 'heart_rate',
    condition: 'above',
    threshold: 140,
    enabled: true,
    severity: 'CRITICAL',
  },
  {
    id: 'rule_02',
    userId: initialUser.uid,
    metric: 'heart_rate',
    condition: 'below',
    threshold: 42,
    enabled: true,
    severity: 'CRITICAL',
  },
  {
    id: 'rule_03',
    userId: initialUser.uid,
    metric: 'blood_oxygen',
    condition: 'below',
    threshold: 91,
    enabled: true,
    severity: 'CRITICAL',
  },
  {
    id: 'rule_04',
    userId: initialUser.uid,
    metric: 'systolic_bp',
    condition: 'above',
    threshold: 170,
    enabled: true,
    severity: 'WARNING',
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
  private measurements: WearableMeasurement[] = initialMeasurements;
  private snapshots: HealthSnapshot[] = initialSnapshots;
  private records: MedicalRecord[] = initialRecords;
  private medications: Medication[] = initialMedications;
  private environment: EnvironmentalMeasurement = initialEnvironment;
  private insights: AIInsight[] = initialInsights;
  private checkups: Checkup[] = initialCheckups;
  private plan: PersonalizedPlan = initialPlan;
  private alerts: EmergencyAlert[] = initialAlerts;
  private auditLogs: AuditLog[] = initialAuditLogs;
  private emergencyContacts: EmergencyContact[] = initialEmergencyContacts;
  private healthAlertRules: HealthAlertRule[] = initialHealthAlertRules;
  private lastSync: string = new Date().toISOString();
  private isOffline: boolean = false;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;
    try {
      const r = localStorage.getItem(STORAGE_KEYS.ROLE);
      if (r) this.currentRole = r as UserRole;

      const c = localStorage.getItem(STORAGE_KEYS.CONSENT);
      if (c) this.consent = JSON.parse(c);

      const d = localStorage.getItem(STORAGE_KEYS.DEVICES);
      if (d) this.devices = JSON.parse(d);

      const meas = localStorage.getItem(STORAGE_KEYS.MEASUREMENTS);
      if (meas) this.measurements = JSON.parse(meas);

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

      const u = localStorage.getItem(STORAGE_KEYS.USER);
      if (u) {
        this.user = { ...this.user, ...JSON.parse(u) };
        if (this.user.phone && this.user.phone.includes('555')) {
          this.user.phone = '8610346459';
        }
        if (this.user.emergencyContactPhone && this.user.emergencyContactPhone.includes('555')) {
          this.user.emergencyContactPhone = '8610346459';
        }
      }

      const alt = localStorage.getItem(STORAGE_KEYS.ALERTS);
      if (alt) this.alerts = JSON.parse(alt);

      const al = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      if (al) this.auditLogs = JSON.parse(al);

      const cont = localStorage.getItem(STORAGE_KEYS.CONTACTS);
      if (cont) {
        try {
          const parsed: EmergencyContact[] = JSON.parse(cont);
          // Purge dummy numbers: +1 (555) 987-6543 and +1 (555) 321-7654
          const cleaned = parsed.filter(
            (c) => !c.phone.includes('555') && !c.phone.includes('987-6543') && !c.phone.includes('321-7654')
          );
          if (cleaned.length > 0) {
            this.emergencyContacts = cleaned;
          } else {
            this.emergencyContacts = initialEmergencyContacts;
          }
        } catch {
          this.emergencyContacts = initialEmergencyContacts;
        }
      } else {
        this.emergencyContacts = initialEmergencyContacts;
      }

      const rules = localStorage.getItem(STORAGE_KEYS.RULES);
      if (rules) this.healthAlertRules = JSON.parse(rules);

      const ls = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      if (ls) this.lastSync = ls;

      const off = localStorage.getItem(STORAGE_KEYS.IS_OFFLINE);
      if (off) this.isOffline = off === 'true';
    } catch (err) {
      console.warn('Could not load LifeSphere storage from localStorage, using defaults', err);
    }
  }

  private saveToStorage(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(this.user));
        localStorage.setItem(STORAGE_KEYS.ROLE, this.currentRole);
        localStorage.setItem(STORAGE_KEYS.CONSENT, JSON.stringify(this.consent));
        localStorage.setItem(STORAGE_KEYS.DEVICES, JSON.stringify(this.devices));
        localStorage.setItem(STORAGE_KEYS.MEASUREMENTS, JSON.stringify(this.measurements.slice(0, 100)));
        localStorage.setItem(STORAGE_KEYS.SNAPSHOTS, JSON.stringify(this.snapshots));
        localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(this.records));
        localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(this.medications));
        localStorage.setItem(STORAGE_KEYS.ENVIRONMENT, JSON.stringify(this.environment));
        localStorage.setItem(STORAGE_KEYS.INSIGHTS, JSON.stringify(this.insights));
        localStorage.setItem(STORAGE_KEYS.CHECKUPS, JSON.stringify(this.checkups));
        localStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(this.plan));
        localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(this.alerts));
        localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(this.auditLogs));
        localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(this.emergencyContacts));
        localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(this.healthAlertRules));
        localStorage.setItem(STORAGE_KEYS.LAST_SYNC, this.lastSync);
        localStorage.setItem(STORAGE_KEYS.IS_OFFLINE, String(this.isOffline));
      } catch (err) {
        console.warn('Could not persist to localStorage', err);
      }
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
    const dev = this.devices.find((d) => d.id === deviceId);
    if (dev) {
      saveWearableDeviceToFirestore(dev);
    }
  }

  public addDevice(device: ConnectedDevice): void {
    this.devices = [device, ...this.devices.filter((d) => d.id !== device.id)];
    this.logAction('DEVICE_PAIRED', 'wearable_devices', device.id, `Paired new ${device.category}: ${device.name}`);
    this.touchSync();
    this.saveToStorage();
    saveWearableDeviceToFirestore(device);
  }

  public removeDevice(deviceId: string): void {
    const target = this.devices.find((d) => d.id === deviceId);
    this.devices = this.devices.filter((d) => d.id !== deviceId);
    this.logAction('DEVICE_UNPAIRED', 'wearable_devices', deviceId, `Unpaired ${target?.name || deviceId}`);
    this.touchSync();
    this.saveToStorage();
  }

  public updateDevice(deviceId: string, partial: Partial<ConnectedDevice>): void {
    this.devices = this.devices.map((d) => (d.id === deviceId ? { ...d, ...partial } : d));
    const updated = this.devices.find((d) => d.id === deviceId);
    if (updated) {
      saveWearableDeviceToFirestore(updated);
    }
    this.saveToStorage();
  }

  // Telemetry Measurements (Live Bluetooth stream + Backend persistence)
  public getMeasurements(): WearableMeasurement[] {
    return this.measurements;
  }

  public addWearableMeasurement(meas: WearableMeasurement): void {
    this.measurements = [meas, ...this.measurements.slice(0, 199)];
    this.touchSync();
    this.saveToStorage();

    // Persist to Firebase Firestore
    saveWearableMeasurementToFirestore(meas).then((res) => {
      if (res.success && res.docId) {
        this.measurements = this.measurements.map((m) =>
          m.id === meas.id ? { ...m, firestoreSynced: true, cloudDocId: res.docId } : m
        );
        this.notify();
      }
    });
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

  public logDoseTaken(medId: string, scheduleId?: string): void {
    const today = new Date().toISOString().split('T')[0];
    this.medications = this.medications.map((m) => {
      if (m.id !== medId) return m;
      const updatedSchedules = m.schedules?.map((s) =>
        scheduleId && s.id === scheduleId ? { ...s, lastTakenDate: today, snoozedUntil: undefined } : s
      );
      return {
        ...m,
        adherenceRate: Math.min(100, m.adherenceRate + 2),
        schedules: updatedSchedules || m.schedules,
      };
    });
    this.logAction('DOSE_LOGGED', 'medications', medId, 'User marked scheduled dose taken');
    this.touchSync();
    this.saveToStorage();
  }

  public updateMedication(medId: string, updates: Partial<Medication>): void {
    this.medications = this.medications.map((m) =>
      m.id === medId ? { ...m, ...updates } : m
    );
    this.logAction('MEDICATION_UPDATED', 'medications', medId, 'Updated medication schedule details');
    this.touchSync();
    this.saveToStorage();
  }

  public updateMedicationSchedule(
    medId: string,
    dailyIntakeTimes: string[],
    remindersEnabled: boolean,
    schedules?: Medication['schedules']
  ): void {
    this.medications = this.medications.map((m) => {
      if (m.id !== medId) return m;
      const newSchedules = schedules || dailyIntakeTimes.map((time, idx) => ({
        id: `sch_${medId}_${idx}_${Date.now()}`,
        time,
        label: idx === 0 ? 'Primary Dose' : `Dose ${idx + 1}`,
        enabled: true,
        offsetMinutes: 0,
      }));
      return {
        ...m,
        dailyIntakeTimes,
        remindersEnabled,
        schedules: newSchedules,
      };
    });
    this.logAction('MEDICATION_SCHEDULE_CONFIGURED', 'medications', medId, `Configured daily intake schedule: ${dailyIntakeTimes.join(', ')}`);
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

  public getEmergencyContacts(): EmergencyContact[] {
    return this.emergencyContacts;
  }

  public setEmergencyContacts(contacts: EmergencyContact[]): void {
    this.emergencyContacts = contacts;
    this.logAction('CONTACTS_UPDATED', 'emergency_contacts', this.user.uid, 'Updated emergency contacts list');
    this.saveToStorage();
  }

  public addEmergencyContact(contact: Omit<EmergencyContact, 'id' | 'userId'>): void {
    const newContact: EmergencyContact = {
      ...contact,
      id: `contact_${Date.now()}`,
      userId: this.user.uid,
    };
    this.emergencyContacts = [...this.emergencyContacts, newContact];
    this.logAction('CONTACT_ADDED', 'emergency_contacts', newContact.id, `Added emergency contact: ${newContact.name}`);
    this.saveToStorage();
  }

  public deleteEmergencyContact(id: string): void {
    this.emergencyContacts = this.emergencyContacts.filter((c) => c.id !== id);
    this.logAction('CONTACT_DELETED', 'emergency_contacts', id, 'Deleted emergency contact');
    this.saveToStorage();
  }

  public getHealthAlertRules(): HealthAlertRule[] {
    return this.healthAlertRules;
  }

  public updateHealthAlertRule(id: string, updates: Partial<HealthAlertRule>): void {
    this.healthAlertRules = this.healthAlertRules.map((r) => (r.id === id ? { ...r, ...updates } : r));
    this.logAction('RULE_UPDATED', 'health_alert_rules', id, 'Updated health alert rule threshold/status');
    this.saveToStorage();
  }

  public triggerManualSos(reason?: string): EmergencyAlert {
    const newAlert: EmergencyAlert = {
      alertId: `alt_sos_${Date.now()}`,
      userId: this.user.uid,
      trigger: reason || 'Manual User SOS Trigger (Emergency Help Requested)',
      evidence: 'User manually activated emergency SOS button. Immediate geolocation and biometric telemetry packaged for dispatch.',
      uncertainty: 'None (Explicit manual user trigger).',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      shownAt: new Date().toISOString(),
      deliveryStatus: 'PENDING',
      contactsNotified: this.emergencyContacts.map((c) => c.name),
    };
    this.alerts = [newAlert, ...this.alerts];
    this.logAction('MANUAL_SOS_TRIGGERED', 'emergency_alerts', newAlert.alertId, 'Manual SOS panic button activated by user');
    this.touchSync();
    this.saveToStorage();
    return newAlert;
  }

  public acknowledgeDelivery(alertId: string): void {
    this.alerts = this.alerts.map((a) =>
      a.alertId === alertId
        ? {
            ...a,
            deliveryStatus: 'ACKNOWLEDGED',
            actionResult: (a.actionResult || '') + ' Push notifications delivered and acknowledged by registered emergency contacts.',
          }
        : a
    );
    this.logAction('DELIVERY_ACKNOWLEDGED', 'emergency_alerts', alertId, 'Emergency push notification delivery acknowledged by contacts');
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
