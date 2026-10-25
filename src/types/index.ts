export type UserRole = 'USER' | 'DOCTOR' | 'ADMIN';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'Female' | 'Male' | 'Non-Binary' | 'Prefer not to say';
  bloodGroup: string;
  role: UserRole;
  profileCompletion: number;
  avatarUrl?: string;
  phone?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConsentSettings {
  userId: string;
  wearableData: boolean;
  medicalRecords: boolean;
  environmentalData: boolean;
  aiProcessing: boolean;
  emergencyEscalation: boolean;
  doctorAccess: boolean;
  updatedAt: string;
}

export type WearableDeviceCategory = 'smartwatch' | 'smartphone' | 'wristband';

export type WearableBrand =
  | 'Apple Health'
  | 'Garmin Health'
  | 'Google Health Connect'
  | 'Fitbit'
  | 'Oura Ring'
  | 'Samsung Galaxy'
  | 'Whoop'
  | 'Polar'
  | 'Xiaomi Band'
  | 'Generic Bluetooth LE'
  | 'Android Companion';

export interface ConnectedDevice {
  id: string;
  name: string;
  brand: WearableBrand;
  model: string;
  category: WearableDeviceCategory;
  connectionType: 'bluetooth_le' | 'bluetooth_classic' | 'health_connect' | 'cloud_api';
  status: 'connected' | 'disconnected' | 'syncing';
  batteryLevel: number;
  lastSync: string;
  bluetoothAddress?: string;
  rssi?: number; // e.g. -64 dBm
  isRealBle?: boolean;
  lastPacketRawHex?: string;
  firestoreSynced?: boolean;
  enabledMetrics: {
    steps: boolean;
    heartRate: boolean;
    restingHeartRate: boolean;
    sleep: boolean;
    activity: boolean;
    calories: boolean;
    bloodOxygen: boolean;
    bodyTemperature: boolean;
  };
}

export interface WearableMeasurement {
  id: string;
  userId: string;
  metric: 'heart_rate' | 'resting_hr' | 'steps' | 'sleep_hours' | 'blood_oxygen' | 'calories' | 'hrv' | 'body_temp';
  value: number;
  unit: string;
  source: string;
  deviceId: string;
  deviceCategory?: WearableDeviceCategory;
  rawHex?: string;
  firestoreSynced?: boolean;
  cloudDocId?: string;
  timestamp: string;
}

export interface HealthSnapshot {
  id: string;
  userId: string;
  date: string;
  restingHeartRate: number;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  bloodOxygen: number;
  sleepHours: number;
  sleepQualityScore: number;
  steps: number;
  activeMinutes: number;
  weightKg: number;
  hrv: number;
  timestamp: string;
}

export interface MedicalRecord {
  id: string;
  userId: string;
  reportName: string;
  reportType: 'Lab Report' | 'Imaging / Radiology' | 'Prescription' | 'Clinical Summary' | 'Cardiology ECG';
  fileType: 'pdf' | 'png' | 'jpg' | 'jpeg';
  fileSize: number; // bytes
  fileUrl?: string;
  storagePath: string;
  reportDate: string;
  uploadedAt: string;
  uploadedBy: string;
  uploaderRole: UserRole;
  version: number;
  extractedSummary: string;
  doctorNotes?: string;
}

export interface MedicationDoseSchedule {
  id: string;
  time: string; // "HH:MM" 24h format, e.g. "08:00", "13:00", "20:00"
  label?: string; // e.g. "Breakfast", "Lunch", "Dinner", "Bedtime", "Morning Dose"
  enabled: boolean;
  offsetMinutes?: number; // Reminder timing: 0 (at time of dose), 5, 10, 15 min before
  lastTakenDate?: string; // YYYY-MM-DD
  snoozedUntil?: string; // ISO string if currently snoozed
}

export interface Medication {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
  startDate: string;
  endDate?: string;
  prescribedBy: string;
  isActive: boolean;
  adherenceRate: number; // 0 - 100%
  doctorVerified: boolean;
  category: 'Cardiovascular' | 'Metabolic' | 'Respiratory' | 'Supplement' | 'Other';
  dailyIntakeTimes?: string[]; // e.g. ['08:00', '20:00']
  schedules?: MedicationDoseSchedule[];
  remindersEnabled?: boolean;
}

export interface EnvironmentalMeasurement {
  id: string;
  userId: string;
  location: string;
  aqi: number; // 0 - 500
  aqiCategory: 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  pm25: number; // ug/m3
  uvIndex: number; // 0 - 12
  pollenLevel: 'Low' | 'Moderate' | 'High' | 'Extreme';
  temperatureC: number;
  humidity: number; // %
  timestamp: string;
  healthAdvisory: string;
}

export interface AIInsight {
  id: string;
  userId: string;
  title: string;
  category: 'CARDIOVASCULAR' | 'SLEEP' | 'RESPIRATORY' | 'METABOLIC' | 'LIFESTYLE';
  severity: 'LOW' | 'MODERATE' | 'ATTENTION' | 'HIGH';
  dataUsed: string[];
  timePeriod: string;
  observation: string;
  evidence: string;
  uncertainty: string;
  explanation: string;
  recommendation: string;
  timestamp: string;
  insufficientData?: boolean;
}

export interface Checkup {
  id: string;
  userId: string;
  checkupDate: string;
  clinicOrDoctor: string;
  status: 'UPCOMING' | 'COMPLETED' | 'OVERDUE';
  systolicBP?: number;
  diastolicBP?: number;
  fastingGlucose?: number;
  cholesterolTotal?: number;
  hdl?: number;
  ldl?: number;
  weightKg?: number;
  doctorNotes?: string;
  doctorRecommendations?: string[];
  doctorVerified: boolean;
  completedAt?: string;
  previousComparisonDelta?: {
    systolicBPChange?: number;
    glucoseChange?: number;
    cholesterolChange?: number;
    weightChange?: number;
    summary: string;
  };
}

export interface PersonalizedPlan {
  userId: string;
  updatedAt: string;
  healthGoals: {
    target: string;
    progress: number;
    action: string;
  }[];
  dietPlan: {
    mealCategory: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
    recommendation: string;
    rationale: string;
    nutritionalFocus: string;
  }[];
  lifestyleGuidance: string[];
  cautionaryNotes: string[];
}

export interface EmergencyContact {
  id: string;
  userId: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  notifyOnSos: boolean;
  notifyOnCriticalAlert: boolean;
}

export interface HealthAlertRule {
  id: string;
  userId: string;
  metric: 'heart_rate' | 'blood_oxygen' | 'systolic_bp' | 'diastolic_bp' | 'fall_detected';
  condition: 'above' | 'below' | 'equals';
  threshold: number;
  enabled: boolean;
  severity: 'CRITICAL' | 'WARNING';
}

export interface EmergencyAlert {
  alertId: string;
  userId: string;
  trigger: string;
  evidence: string;
  uncertainty: string;
  status: 'ACTIVE' | 'CONFIRMED' | 'CANCELLED' | 'SAFE';
  createdAt: string;
  shownAt?: string;
  confirmedAt?: string;
  cancelledAt?: string;
  actionResult?: string;
  deliveryStatus?: 'PENDING' | 'DELIVERED' | 'ACKNOWLEDGED';
  contactsNotified?: string[];
}

export interface AuditLog {
  id: string;
  userId: string;
  actorId: string;
  actorRole: UserRole;
  action: string;
  resourceType: string;
  resourceId: string;
  timestamp: string;
  ipAddress: string;
  details: string;
}

export interface PatientSummary {
  profile: UserProfile;
  consent: ConsentSettings;
  latestSnapshot: HealthSnapshot;
  activeMedicationsCount: number;
  upcomingCheckupDate: string;
  alertCount: number;
}

export interface DigitalTwinState {
  biologicalAge: number;
  chronologicalAge: number;
  cardiovascularResilience: number; // 0-100
  respiratoryEfficiency: number; // 0-100
  hydrationReserve: number; // 0-100
  thermoregulationBalance: number; // 0-100
  metabolicEfficiency: number; // 0-100
  circadianAlignment: number; // 0-100
  compositeStabilityScore: number; // 0-100
  currentTwinStatus: 'OPTIMAL' | 'ELEVATED_STRAIN' | 'COMPENSATING' | 'RECOVERY';
  systemResponses: {
    system: string;
    organ: string;
    healthScore: number;
    environmentalImpact: string;
    trend: 'STABLE' | 'OPTIMAL' | 'STRAINED';
  }[];
}

export interface LifeRiskScoreData {
  overallScore: number; // 0-100 (Health-Environment Fusion)
  riskCategory: 'OPTIMAL' | 'LOW' | 'MODERATE' | 'ELEVATED' | 'CRITICAL';
  vitalFusionContribution: number;
  environmentalExposureContribution: number;
  lifestyleMobilityContribution: number;
  fusionFormula: string;
  explainableFactors: {
    factor: string;
    contribution: string;
    description: string;
    isProtective: boolean;
  }[];
}

export interface MLRiskForecast {
  horizonHours: 1 | 6 | 12 | 24;
  heatStressProbability: number; // 0-100%
  dehydrationProbability: number; // 0-100%
  respiratoryIrritationProbability: number; // 0-100%
  cardiacSurgeProbability: number; // 0-100%
  mlModelDetails: string;
  predictedAqiPeak: number;
  predictedTemperaturePeakC: number;
  preventiveActionNotice: string;
  recommendedPreventions: string[];
}

export interface CityAnalyticsHotspot {
  id: string;
  zoneName: string;
  district: string;
  aqi: number;
  temperatureC: number;
  humidityPct: number;
  riskSeverity: 'CRITICAL' | 'ELEVATED' | 'MODERATE' | 'LOW';
  primaryHazard: string;
  estimatedVulnerablePopulation: number;
  satelliteObservationSummary: string;
}

export interface CommunityHazardReport {
  id: string;
  title: string;
  hazardType: 'AIR_POLLUTION' | 'SMOKE_FLARE' | 'CHEMICAL_ODOR' | 'EXTREME_HEAT' | 'FLOOD_STAGNATION';
  location: string;
  reportedTime: string;
  description: string;
  verificationStatus: 'SATELLITE_VERIFIED' | 'IOT_STATION_CONFIRMED' | 'AWAITING_TRIAGE' | 'DUPLICATE_FILTERED';
  verificationConfidencePct: number;
  verifiedBySatellite: string;
  upvotesCount: number;
}

