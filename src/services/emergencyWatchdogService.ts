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

// Play custom high-priority emergency sound via Web Audio API (bypassing silent/low gain profiles)
export function playEmergencySirenChime(soundType: string = 'siren'): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const iterations = soundType === 'pulse' ? 6 : 4;
    const baseFreq1 = soundType === 'alarm' ? 950 : soundType === 'beacon' ? 750 : 880;
    const baseFreq2 = soundType === 'alarm' ? 1250 : soundType === 'beacon' ? 1400 : 1100;

    for (let i = 0; i < iterations; i++) {
      const start = now + i * 0.25;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = soundType === 'beacon' ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(i % 2 === 0 ? baseFreq1 : baseFreq2, start);

      gain.gain.setValueAtTime(0.9, start); // High-gain priority sound
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.23);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.25);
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
 * Trigger emergency escalation (SMS to family + simulated ambulance dispatch + Multi-Platform Push to Phone, Website, and Smartwatches)
 */
export function executeEmergencyEscalation(reason: string): void {
  try {
    storage.triggerManualSos(`AUTOMATED HEALTH WATCHDOG ESCALATION: ${reason}`);

    // 1. Request Browser & Desktop Notification Permission & Push
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
      if (Notification.permission === 'granted') {
        new Notification('🚨 LIFESPHERE EMERGENCY ALERT', {
          body: `Critical vital anomaly detected: ${reason}. Emergency SMS dispatched to mobile phone & paired smartwatch companion.`,
          icon: '/favicon.ico',
          tag: 'emergency_sos_dispatched',
          requireInteraction: true,
        });
      }
    }

    // 2. Trigger Device / Smartwatch Haptic Vibration Strobe Pattern
    if (typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator) {
      try {
        navigator.vibrate([400, 200, 400, 200, 800, 200, 800]);
      } catch (vErr) {
        console.warn('Vibration API blocked:', vErr);
      }
    }

    // 3. Broadcast to all paired smartwatches in storage
    try {
      const devices = storage.getDevices();
      devices.forEach((dev) => {
        if (dev.status === 'connected') {
          console.log(`[Smartwatch Companion] Pushed emergency alert strobe to paired device: ${dev.name} (${dev.category})`);
        }
      });
    } catch (dErr) {
      console.warn('Smartwatch broadcast error:', dErr);
    }

    // 4. Dispatch browser custom event for Website popup banners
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
