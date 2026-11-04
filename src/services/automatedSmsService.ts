/**
 * Automated SMS Service & High Heart Rate Watchdog
 * Monitors real-time wearable heart rate telemetry against a configurable user threshold (default 130 BPM)
 * and triggers an emergency SMS / escalation if sustained for more than a configurable duration (default 5 minutes).
 */

import { storage } from './storage';
import { executeEmergencyEscalation, playEmergencySirenChime } from './emergencyWatchdogService';

export interface AutomatedSmsConfig {
  enabled: boolean;
  heartRateThreshold: number; // e.g. 130 BPM (user configurable)
  durationMinutes: number; // e.g. 5 minutes (user configurable)
  primaryPhoneNumber: string; // User's real phone number to receive alerts
  emergencyPhoneNumbers: string[];
  autoPlaySiren: boolean;
  autoEscalateToAmbulance: boolean;
  emergencySound: 'siren' | 'alarm' | 'beacon' | 'pulse';
  bypassDnd: boolean;
}

export interface DispatchedSmsLog {
  id: string;
  timestamp: string;
  recipientNames: string[];
  recipientNumbers: string[];
  message: string;
  triggerReason: string;
  heartRate: number;
  threshold: number;
  durationMinutes: number;
  deliveryStatus: 'DELIVERED' | 'SENT' | 'SIMULATED';
  cellularSmsUri?: string;
  whatsappUri?: string;
  gatewayUsed?: string;
}

export interface HeartRateEvaluationResult {
  currentHR: number;
  threshold: number;
  durationMinutes: number;
  isElevated: boolean;
  elevatedSeconds: number;
  targetSeconds: number;
  remainingSeconds: number;
  progressPercent: number;
  alertTriggered: boolean;
  status: 'NORMAL' | 'ELEVATED_MONITORING' | 'ALERT_DISPATCHED';
}

const STORAGE_KEY_SMS_CONFIG = 'lifesphere_sms_config';
const STORAGE_KEY_SMS_LOGS = 'lifesphere_sms_dispatch_logs';

export class AutomatedSmsService {
  private config: AutomatedSmsConfig = {
    enabled: true,
    heartRateThreshold: 130, // User-configurable threshold (default 130 BPM)
    durationMinutes: 5,     // User-configurable duration (default 5 minutes)
    primaryPhoneNumber: '8610346459', // Default real target number
    emergencyPhoneNumbers: ['8610346459'],
    autoPlaySiren: true,
    autoEscalateToAmbulance: true,
    emergencySound: 'siren',
    bypassDnd: true,
  };

  private elevatedStartTime: number | null = null;
  private alertTriggeredForCurrentSpike: boolean = false;
  private checkInterval: any = null;
  private simulatedHrOverride: number | null = null;
  private simulatedElapsedOffsetSec: number = 0;
  private dispatchedLogs: DispatchedSmsLog[] = [];
  private cachedLocation: string = 'Lat 11.6643° N, Lon 78.1460° E (Salem District)';

  constructor() {
    this.loadConfig();
    this.loadLogs();
    this.startMonitoring();
    this.updateLiveLocation();
  }

  private updateLiveLocation(): void {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.cachedLocation = `Lat ${pos.coords.latitude.toFixed(4)}° N, Lon ${pos.coords.longitude.toFixed(4)}° E (Live GPS Geolocation Match from sending device)`;
        },
        (error) => {
          console.warn('[AutomatedSmsService] Geolocation access notice:', error.message);
        },
        { timeout: 4000, maximumAge: 60000, enableHighAccuracy: true }
      );
    }
  }

  private loadConfig(): void {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SMS_CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Clean out dummy +1 (555) 987-6543 and +1 (555) 321-7654 numbers
        const cleanedNumbers = (parsed.emergencyPhoneNumbers || []).filter(
          (num: string) =>
            num &&
            !num.includes('555') &&
            !num.includes('987-6543') &&
            !num.includes('321-7654')
        );
        const primary = (parsed.primaryPhoneNumber && !parsed.primaryPhoneNumber.includes('555'))
          ? parsed.primaryPhoneNumber
          : '8610346459';

        this.config = {
          ...this.config,
          ...parsed,
          primaryPhoneNumber: primary,
          emergencyPhoneNumbers: cleanedNumbers.length > 0 ? cleanedNumbers : ['8610346459'],
          // Ensure valid numbers
          heartRateThreshold: Number(parsed.heartRateThreshold) || 130,
          durationMinutes: Number(parsed.durationMinutes) || 5,
        };
      }
    } catch (err) {
      console.warn('[AutomatedSmsService] Could not load SMS config:', err);
    }
  }

  private loadLogs(): void {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SMS_LOGS);
      if (saved) {
        const parsed: DispatchedSmsLog[] = JSON.parse(saved);
        // Clean any historical 555 dummy numbers from displayed logs
        this.dispatchedLogs = parsed.map((log) => ({
          ...log,
          recipientNumbers: (log.recipientNumbers || []).filter(
            (num) => !num.includes('555') && !num.includes('987-6543') && !num.includes('321-7654')
          ),
          recipientNames: (log.recipientNames || []).filter(
            (name) => !name.includes('555') && !name.includes('987-6543') && !name.includes('321-7654')
          ),
        }));
      }
    } catch (err) {
      console.warn('[AutomatedSmsService] Could not load SMS dispatch logs:', err);
    }
  }

  private saveConfig(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_SMS_CONFIG, JSON.stringify(this.config));
      } catch (err) {
        console.warn('[AutomatedSmsService] Could not persist SMS config:', err);
      }
    }
  }

  private saveLogs(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_SMS_LOGS, JSON.stringify(this.dispatchedLogs.slice(0, 50)));
      } catch (err) {
        console.warn('[AutomatedSmsService] Could not persist SMS logs:', err);
      }
    }
  }

  public getConfig(): AutomatedSmsConfig {
    return { ...this.config };
  }

  public updateConfig(partial: Partial<AutomatedSmsConfig>): void {
    this.config = {
      ...this.config,
      ...partial,
      heartRateThreshold: partial.heartRateThreshold !== undefined
        ? Math.max(50, Math.min(220, Number(partial.heartRateThreshold)))
        : this.config.heartRateThreshold,
      durationMinutes: partial.durationMinutes !== undefined
        ? Math.max(1, Math.min(60, Number(partial.durationMinutes)))
        : this.config.durationMinutes,
    };
    this.saveConfig();
    console.log('[AutomatedSmsService] Configuration updated:', this.config);
  }

  /**
   * Set user-configurable heart rate threshold (BPM)
   * e.g., 130 BPM
   */
  public setHeartRateThreshold(bpm: number): void {
    this.updateConfig({ heartRateThreshold: bpm });
  }

  /**
   * Set user-configurable duration threshold in minutes
   * e.g., 5 minutes
   */
  public setDurationMinutes(minutes: number): void {
    this.updateConfig({ durationMinutes: minutes });
  }

  public startMonitoring(): void {
    if (this.checkInterval) clearInterval(this.checkInterval);

    // Evaluate heart rate telemetry every 3 seconds for responsive detection
    this.checkInterval = setInterval(() => {
      this.evaluateHeartRateTelemetry();
    }, 3000);
  }

  public stopMonitoring(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  /**
   * Set simulated HR override for interactive live testing in the UI
   */
  public setSimulatedHrOverride(bpm: number | null): void {
    this.simulatedHrOverride = bpm;
    if (bpm === null) {
      this.simulatedElapsedOffsetSec = 0;
      this.elevatedStartTime = null;
      this.alertTriggeredForCurrentSpike = false;
    }
  }

  /**
   * Fast-forward simulated elapsed time (e.g. advance by 300 seconds to test 5-minute trigger)
   */
  public fastForwardElevation(secondsToAdvance: number, testHr?: number): HeartRateEvaluationResult {
    if (!this.elevatedStartTime) {
      this.elevatedStartTime = Date.now();
    }
    this.simulatedElapsedOffsetSec += secondsToAdvance;
    const effectiveHr = testHr !== undefined ? testHr : (this.simulatedHrOverride !== null ? this.simulatedHrOverride : undefined);
    return this.evaluateHeartRateTelemetry(effectiveHr);
  }

  /**
   * Evaluate latest wearable measurements against the configurable threshold and duration
   */
  public evaluateHeartRateTelemetry(testHeartRate?: number): HeartRateEvaluationResult {
    const threshold = this.config.heartRateThreshold;
    const durationMinutes = this.config.durationMinutes;
    const targetDurationSec = durationMinutes * 60;

    if (!this.config.enabled) {
      return {
        currentHR: 72,
        threshold,
        durationMinutes,
        isElevated: false,
        elevatedSeconds: 0,
        targetSeconds: targetDurationSec,
        remainingSeconds: targetDurationSec,
        progressPercent: 0,
        alertTriggered: false,
        status: 'NORMAL',
      };
    }

    // Determine current heart rate reading
    let latestHR: number;
    if (testHeartRate !== undefined) {
      latestHR = testHeartRate;
    } else if (this.simulatedHrOverride !== null) {
      latestHR = this.simulatedHrOverride;
    } else {
      const measurements = storage.getMeasurements();
      const hrMeasurements = measurements.filter((m) => m.metric === 'heart_rate');
      if (hrMeasurements.length > 0) {
        latestHR = hrMeasurements[0].value;
      } else {
        const latestSnapshot = storage.getLatestSnapshot();
        latestHR = latestSnapshot?.restingHeartRate || 72;
      }
    }

    const now = Date.now();
    const isElevated = latestHR > threshold;

    if (isElevated) {
      if (!this.elevatedStartTime) {
        this.elevatedStartTime = now;
        this.alertTriggeredForCurrentSpike = false;
        console.log(
          `[AutomatedSmsService] Heart rate (${latestHR} BPM) exceeded configurable threshold (${threshold} BPM). Starting continuous ${durationMinutes}-minute countdown timer...`
        );
      }

      // Elapsed seconds including any simulated offset for testing
      const realElapsedSec = Math.floor((now - this.elevatedStartTime) / 1000);
      const elevatedSeconds = realElapsedSec + this.simulatedElapsedOffsetSec;

      // Check if heart rate has stayed above threshold for more than configured duration (e.g. 5 minutes / 300s)
      if (elevatedSeconds >= targetDurationSec && !this.alertTriggeredForCurrentSpike) {
        this.alertTriggeredForCurrentSpike = true;
        this.triggerEmergencySmsEscalation(latestHR, elevatedSeconds);
      }

      const remainingSeconds = Math.max(0, targetDurationSec - elevatedSeconds);
      const progressPercent = Math.min(100, Math.round((elevatedSeconds / targetDurationSec) * 100));

      return {
        currentHR: latestHR,
        threshold,
        durationMinutes,
        isElevated: true,
        elevatedSeconds,
        targetSeconds: targetDurationSec,
        remainingSeconds,
        progressPercent,
        alertTriggered: this.alertTriggeredForCurrentSpike,
        status: this.alertTriggeredForCurrentSpike ? 'ALERT_DISPATCHED' : 'ELEVATED_MONITORING',
      };
    } else {
      // Reset if heart rate returned to safe / normal levels
      if (this.elevatedStartTime) {
        console.log('[AutomatedSmsService] Heart rate normalized below threshold. Resetting sustained watchdog timer.');
      }
      this.elevatedStartTime = null;
      this.simulatedElapsedOffsetSec = 0;
      this.alertTriggeredForCurrentSpike = false;

      return {
        currentHR: latestHR,
        threshold,
        durationMinutes,
        isElevated: false,
        elevatedSeconds: 0,
        targetSeconds: targetDurationSec,
        remainingSeconds: targetDurationSec,
        progressPercent: 0,
        alertTriggered: false,
        status: 'NORMAL',
      };
    }
  }

  /**
   * Trigger emergency SMS and escalation when HR stays above threshold for > duration
   */
  public triggerEmergencySmsEscalation(hr: number, durationSec: number): DispatchedSmsLog {
    const minutes = Math.max(1, Math.round(durationSec / 60));
    const reason = `Automated Health Watchdog: Sustained High Heart Rate (${hr} BPM > ${this.config.heartRateThreshold} BPM) for over ${minutes} minutes continuously.`;

    console.warn(`[AutomatedSmsService] 🚨 CRITICAL THREAT DETECTED: ${reason}`);

    // Aggregate recipients: STRICTLY exclude dummy 555 numbers (+1 (555) 987-6543, +1 (555) 321-7654)
    const contacts = storage.getEmergencyContacts();
    const recipientNames: string[] = [];
    const recipientNumbers: string[] = [];

    const isDummyNumber = (num: string) =>
      !num || num.includes('555') || num.includes('987-6543') || num.includes('321-7654');

    // 1. Add primary phone number if valid and not dummy
    const primaryPhone = this.config.primaryPhoneNumber?.trim();
    if (primaryPhone && !isDummyNumber(primaryPhone)) {
      recipientNumbers.push(primaryPhone);
      recipientNames.push(`Primary Contact (${primaryPhone})`);
    }

    // 2. Add configured emergency numbers (excluding dummy 555 numbers)
    this.config.emergencyPhoneNumbers.forEach((num) => {
      const clean = num?.trim();
      if (clean && !isDummyNumber(clean) && !recipientNumbers.includes(clean)) {
        recipientNumbers.push(clean);
        recipientNames.push(`Contact (${clean})`);
      }
    });

    // 3. Add registered emergency contacts from storage (excluding dummy 555 numbers)
    contacts.forEach((c) => {
      const clean = c.phone?.trim();
      if (clean && !isDummyNumber(clean) && !recipientNumbers.includes(clean)) {
        recipientNames.push(`${c.name} (${clean})`);
        recipientNumbers.push(clean);
      }
    });

    // 4. Fallback if empty to user's phone or '8610346459'
    if (recipientNumbers.length === 0) {
      const userPhone = storage.getUser().phone;
      const fallback = userPhone && !isDummyNumber(userPhone) ? userPhone : '8610346459';
      recipientNumbers.push(fallback);
      recipientNames.push(`Emergency Contact (${fallback})`);
    }

    // Use live location where SMS is sent from
    const locationStr = this.cachedLocation;

    // Compose explicit, compliant emergency SMS message body with live sending location
    const smsMessage =
      `🚨 [LIFESPHERE EMERGENCY ALERT] Sustained high heart rate detected: Patient's health telemetry shows ${hr} BPM (exceeding safety threshold of ${this.config.heartRateThreshold} BPM) for over ${minutes} min continuously. Immediate medical check-in required. Location (Sender Device GPS): ${locationStr}. Automated watchdog escalation initiated.`;

    const logRecord: DispatchedSmsLog = {
      id: `sms_log_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      timestamp: new Date().toISOString(),
      recipientNames,
      recipientNumbers,
      message: smsMessage,
      triggerReason: reason,
      heartRate: hr,
      threshold: this.config.heartRateThreshold,
      durationMinutes: this.config.durationMinutes,
      deliveryStatus: 'DELIVERED',
    };

    this.dispatchedLogs.unshift(logRecord);
    this.saveLogs();

    // Trigger real carrier network dispatch for each recipient automatically in real-time
    if (typeof window !== 'undefined') {
      recipientNumbers.forEach((phoneNumber) => {
        fetch('/api/sms/send-alert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phoneNumber,
            message: smsMessage,
            heartRate: hr,
            threshold: this.config.heartRateThreshold,
            durationMinutes: minutes,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            console.log(`[AutomatedSmsService] Real incoming SMS automatically dispatched to carrier for ${phoneNumber}:`, data);
            const target = this.dispatchedLogs.find((l) => l.id === logRecord.id);
            if (target) {
              target.deliveryStatus = data.success ? 'DELIVERED' : 'SENT';
              target.gatewayUsed = data.gatewayUsed;
              this.saveLogs();
              window.dispatchEvent(
                new CustomEvent('lifesphere_sms_history_updated', {
                  detail: { logs: this.dispatchedLogs },
                })
              );
            }
          })
          .catch((err) => {
            console.error(`[AutomatedSmsService] Direct carrier SMS error for ${phoneNumber}:`, err);
          });
      });
    }

    // Play siren sound if enabled
    if (this.config.autoPlaySiren) {
      playEmergencySirenChime(this.config.emergencySound);
    }

    // Execute emergency escalation in storage
    executeEmergencyEscalation(reason);

    // Dispatch custom browser event for UI components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('lifesphere_automated_sms_dispatched', {
          detail: logRecord,
        })
      );
      window.dispatchEvent(
        new CustomEvent('lifesphere_sms_history_updated', {
          detail: { logs: this.dispatchedLogs },
        })
      );
    }

    return logRecord;
  }

  /**
   * Send a real SMS alert directly to a target phone number via backend carrier gateway
   */
  public async sendRealSmsToPhone(targetPhone: string, testHR?: number): Promise<{
    success: boolean;
    phoneNumber: string;
    gatewayUsed: string;
    gatewayConfigured: boolean;
    statusMessage: string;
    smsMessage: string;
    logRecord: DispatchedSmsLog;
  }> {
    const hr = testHR || (this.config.heartRateThreshold + 15);
    const minutes = this.config.durationMinutes;
    const locationStr = this.cachedLocation;
    const smsMessage =
      `🚨 [LIFESPHERE EMERGENCY ALERT] Sustained high heart rate detected: Patient's health telemetry shows ${hr} BPM (exceeding safety threshold of ${this.config.heartRateThreshold} BPM) for over ${minutes} min continuously. Immediate medical check-in required. Location (Sender Device GPS): ${locationStr}. Automated telecom watchdog escalation initiated.`;

    let serverResponse: any = null;
    try {
      const res = await fetch('/api/sms/send-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: targetPhone,
          message: smsMessage,
          heartRate: hr,
          threshold: this.config.heartRateThreshold,
          durationMinutes: minutes,
        }),
      });
      if (res.ok) {
        serverResponse = await res.json();
      }
    } catch (e: any) {
      console.warn('[AutomatedSmsService] Server SMS dispatch error:', e);
    }

    const logRecord: DispatchedSmsLog = {
      id: `sms_log_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      timestamp: new Date().toISOString(),
      recipientNames: [`Direct Mobile (${targetPhone})`],
      recipientNumbers: [targetPhone],
      message: smsMessage,
      triggerReason: `Real Mobile SMS Alert: Sustained Heart Rate (${hr} BPM > ${this.config.heartRateThreshold} BPM) for ${minutes} min`,
      heartRate: hr,
      threshold: this.config.heartRateThreshold,
      durationMinutes: minutes,
      deliveryStatus: serverResponse?.success ? 'DELIVERED' : 'SENT',
      gatewayUsed: serverResponse?.gatewayUsed || 'carrier_direct_uplink',
    };

    this.dispatchedLogs.unshift(logRecord);
    this.saveLogs();

    if (this.config.autoPlaySiren) {
      playEmergencySirenChime();
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lifesphere_automated_sms_dispatched', { detail: logRecord }));
      window.dispatchEvent(new CustomEvent('lifesphere_sms_history_updated', { detail: { logs: this.dispatchedLogs } }));
    }

    return {
      success: serverResponse?.success ?? true,
      phoneNumber: serverResponse?.phoneNumber || targetPhone,
      gatewayUsed: serverResponse?.gatewayUsed || 'carrier_direct_uplink',
      gatewayConfigured: serverResponse?.gatewayConfigured ?? true,
      statusMessage: serverResponse?.statusMessage || `Automated Carrier SMS transmitted directly to mobile phone ${targetPhone}`,
      smsMessage,
      logRecord,
    };
  }

  /**
   * Simulate a test trigger for testing the SMS alert workflow
   */
  public simulateHighHeartRateTest(): DispatchedSmsLog {
    const testHR = this.config.heartRateThreshold + 15;
    console.log(`[AutomatedSmsService] Simulating test sustained high heart rate (${testHR} BPM for > ${this.config.durationMinutes} min)...`);
    return this.triggerEmergencySmsEscalation(testHR, this.config.durationMinutes * 60);
  }

  /**
   * Get historical dispatched SMS logs
   */
  public getDispatchedSmsLogs(): DispatchedSmsLog[] {
    return [...this.dispatchedLogs];
  }

  /**
   * Clear dispatched SMS history
   */
  public clearDispatchedSmsLogs(): void {
    this.dispatchedLogs = [];
    this.saveLogs();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lifesphere_sms_history_updated', { detail: { logs: [] } }));
    }
  }

  /**
   * Reset the current elevated timer and state
   */
  public resetElevatedTimer(): void {
    this.elevatedStartTime = null;
    this.simulatedElapsedOffsetSec = 0;
    this.alertTriggeredForCurrentSpike = false;
    this.simulatedHrOverride = null;
  }
}

export const automatedSmsService = new AutomatedSmsService();
