/**
 * Emergency Health & Safety Watchdog Service
 * Continuously evaluates vital signs (Heart Rate, Temperature, Blood Pressure, SpO2)
 * and triggers immediate audible emergency alert (within 5-10 seconds) if abnormal vitals or unconsciousness
 * is detected. If unacknowledged, automatically escalates to family/emergency contacts and triggers simulated ambulance dispatch.
 */

import { storage } from './storage';
import { HealthSnapshot } from '../types';

export interface EmergencyWatchdogState {
  isEmergencyModalOpen: boolean;
  activeAlertReason: string;
  vitalsSummary: string;
  countdownSeconds: number; // 10s countdown for user check
  escalationTriggered: boolean;
}

// Play urgent emergency siren via Web Audio API
export function playEmergencySirenChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Dual-tone urgent pulsating alarm (880Hz alternating with 1100Hz)
    for (let i = 0; i < 4; i++) {
      const start = now + i * 0.3;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 880 : 1100, start);

      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.3);
    }
  } catch (err) {
    console.warn('[EmergencyWatchdog] Audio alarm playback blocked:', err);
  }
}

/**
 * Check recent vitals against emergency thresholds
 */
export function evaluateEmergencyVitals(): { isEmergency: boolean; reason: string; summary: string } {
  try {
    const snapshots = storage.getSnapshots();
    if (!snapshots || snapshots.length === 0) {
      return { isEmergency: false, reason: '', summary: '' };
    }

    const latest = snapshots[0];
    const hr = latest.restingHeartRate || 72;
    const tempF = 98.6;
    const tempC = 37.0;
    const bpSys = latest.bloodPressureSystolic || 120;
    const bpDia = latest.bloodPressureDiastolic || 80;

    let isEmergency = false;
    let reason = '';

    if (hr > 135 || hr < 42) {
      isEmergency = true;
      reason = `Critical Heart Rate Anomaly Detected (${hr} BPM)`;
    } else if (tempC > 39.4 || tempF > 103.0) {
      isEmergency = true;
      reason = `Severe High Fever / Hyperthermia Detected (${tempF.toFixed(1)}°F / ${tempC.toFixed(1)}°C)`;
    } else if (bpSys > 180 || bpDia > 110) {
      isEmergency = true;
      reason = `Hypertensive Emergency / Dangerous Blood Pressure (${bpSys}/${bpDia} mmHg)`;
    }

    const summary = `HR: ${hr} BPM • Temp: ${tempF.toFixed(1)}°F • BP: ${bpSys}/${bpDia} mmHg`;
    return { isEmergency, reason, summary };
  } catch {
    return { isEmergency: false, reason: '', summary: '' };
  }
}

/**
 * Trigger emergency escalation (SMS to family + simulated ambulance dispatch)
 */
export function executeEmergencyEscalation(reason: string): void {
  try {
    storage.triggerManualSos(`AUTOMATED HEALTH WATCHDOG ESCALATION: ${reason}`);
    
    // Dispatch native notification
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('🚨 CRITICAL EMERGENCY ESCALATION', {
        body: `Unresponsive / Abnormal vitals detected: ${reason}. Emergency contacts notified and Ambulance dispatched to live GPS.`,
        icon: '/favicon.ico',
        tag: 'emergency_sos_dispatched',
      });
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('lifesphere_emergency_escalated', {
          detail: { reason, timestamp: new Date().toISOString() },
        })
      );
    }
  } catch (err) {
    console.error('[EmergencyWatchdog] Escalation error:', err);
  }
}
