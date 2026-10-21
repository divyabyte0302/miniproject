/**
 * Medication Notification & Push Reminder Service
 * Handles browser Push Notification permissions, scheduled dose evaluations,
 * audible chimes, and automatic reminder triggers based on user-defined daily intake times.
 */

import { Medication, MedicationDoseSchedule } from '../types';
import { storage } from './storage';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

export interface DoseScheduleItem {
  scheduleId: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  category: Medication['category'];
  instructions: string;
  scheduledTime: string; // "HH:MM" 24h
  formattedTime: string; // "8:00 AM"
  label: string;
  offsetMinutes: number;
  enabled: boolean;
  isTakenToday: boolean;
  status: 'UPCOMING' | 'DUE_NOW' | 'PAST_DUE' | 'TAKEN';
  minutesDiff: number; // positive = future, 0 = due now, negative = past
  timeRemainingText: string;
  snoozedUntil?: string;
}

// In-memory cache of sent notification keys for today: "medId_scheduleId_YYYY-MM-DD"
const sentRemindersToday = new Set<string>();

/**
 * Format 24h "HH:MM" to localized "h:mm A" (e.g. "08:00" -> "8:00 AM")
 */
export function formatTime24to12(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // '0' should be 12
  const mPadded = m < 10 ? `0${m}` : `${m}`;
  return `${h}:${mPadded} ${ampm}`;
}

/**
 * Check browser push notification support
 */
export function isBrowserPushSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Get current browser notification permission
 */
export function getNotificationPermissionStatus(): NotificationPermissionState {
  if (!isBrowserPushSupported()) return 'unsupported';
  return Notification.permission as NotificationPermissionState;
}

/**
 * Request browser push notification permission
 */
export async function requestPushPermission(): Promise<NotificationPermissionState> {
  if (!isBrowserPushSupported()) return 'unsupported';
  try {
    const perm = await Notification.requestPermission();
    return perm as NotificationPermissionState;
  } catch {
    return Notification.permission as NotificationPermissionState;
  }
}

/**
 * Play gentle clinical pill reminder chime via Web Audio API
 */
export function playMedicationReminderChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Harmonic two-tone ascending chime (C5 -> E5 -> G5)
    const tones = [523.25, 659.25, 783.99];
    tones.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.35);
    });
  } catch {
    // Silently continue if audio context is blocked
  }
}

/**
 * Send browser native Push Notification
 */
export function sendBrowserMedicationPush(
  medName: string,
  dosage: string,
  scheduledTime: string,
  instructions?: string,
  sound = true
): boolean {
  if (sound) {
    playMedicationReminderChime();
  }

  if (!isBrowserPushSupported() || Notification.permission !== 'granted') {
    return false;
  }

  try {
    const title = `💊 Medication Reminder: Take ${medName} (${dosage})`;
    const body = `Scheduled for ${formatTime24to12(scheduledTime)}. ${
      instructions ? instructions : 'Follow prescribing physician guidelines.'
    }`;

    const notification = new Notification(title, {
      body,
      icon: '/favicon.ico',
      tag: `med-reminder-${medName}-${scheduledTime}-${Date.now()}`,
      requireInteraction: true,
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    return true;
  } catch {
    return false;
  }
}

/**
 * Calculate all scheduled dose items for today across active medications
 */
export function getTodaysDoseSchedule(medications: Medication[]): DoseScheduleItem[] {
  const now = new Date();
  const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
  const todayDateStr = now.toISOString().split('T')[0];

  const items: DoseScheduleItem[] = [];

  medications
    .filter((m) => m.isActive)
    .forEach((med) => {
      // Build schedules list: either explicitly in med.schedules or derived from dailyIntakeTimes
      let schedules: MedicationDoseSchedule[] = med.schedules || [];
      if (schedules.length === 0 && med.dailyIntakeTimes && med.dailyIntakeTimes.length > 0) {
        schedules = med.dailyIntakeTimes.map((time, idx) => ({
          id: `sch_derived_${med.id}_${idx}`,
          time,
          label: idx === 0 ? 'Primary Dose' : `Dose ${idx + 1}`,
          enabled: true,
          offsetMinutes: 0,
        }));
      }

      schedules.forEach((sch) => {
        if (!sch.enabled) return;

        const [hStr, mStr] = sch.time.split(':');
        const schHour = parseInt(hStr, 10);
        const schMin = parseInt(mStr, 10);
        const schTotalMinutes = schHour * 60 + schMin;

        const minutesDiff = schTotalMinutes - currentTotalMinutes;
        const isTakenToday = sch.lastTakenDate === todayDateStr;

        let status: DoseScheduleItem['status'] = 'UPCOMING';
        let timeRemainingText = '';

        if (isTakenToday) {
          status = 'TAKEN';
          timeRemainingText = 'Completed for today';
        } else if (minutesDiff <= 10 && minutesDiff >= -30) {
          status = 'DUE_NOW';
          timeRemainingText = minutesDiff === 0 ? 'Due right now' : minutesDiff > 0 ? `Due in ${minutesDiff} mins` : `${Math.abs(minutesDiff)} mins ago (Due now)`;
        } else if (minutesDiff < -30) {
          status = 'PAST_DUE';
          const hrsAgo = Math.floor(Math.abs(minutesDiff) / 60);
          timeRemainingText = hrsAgo > 0 ? `${hrsAgo} hr ${Math.abs(minutesDiff) % 60}m past due` : `${Math.abs(minutesDiff)} mins past due`;
        } else {
          status = 'UPCOMING';
          const hrs = Math.floor(minutesDiff / 60);
          const mins = minutesDiff % 60;
          if (hrs > 0) {
            timeRemainingText = `In ${hrs} hr ${mins}m`;
          } else {
            timeRemainingText = `In ${mins} mins`;
          }
        }

        items.push({
          scheduleId: sch.id,
          medicationId: med.id,
          medicationName: med.name,
          dosage: med.dosage,
          category: med.category,
          instructions: med.instructions,
          scheduledTime: sch.time,
          formattedTime: formatTime24to12(sch.time),
          label: sch.label || `${formatTime24to12(sch.time)} Dose`,
          offsetMinutes: sch.offsetMinutes || 0,
          enabled: sch.enabled,
          isTakenToday,
          status,
          minutesDiff,
          timeRemainingText,
          snoozedUntil: sch.snoozedUntil,
        });
      });
    });

  // Sort chronologically by scheduledTime
  return items.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
}

/**
 * Worker tick: evaluates whether any active dose reminders are due in the current minute
 * and dispatches browser push notifications.
 */
export function checkAndDispatchDueDoseReminders(
  medications: Medication[],
  soundEnabled = true,
  onNotificationSent?: (item: DoseScheduleItem) => void
): DoseScheduleItem[] {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMin = now.getMinutes();
  const todayDateStr = now.toISOString().split('T')[0];
  const currentTimeStr = `${currentHour < 10 ? '0' : ''}${currentHour}:${currentMin < 10 ? '0' : ''}${currentMin}`;

  const dueItems: DoseScheduleItem[] = [];
  const todaysSchedule = getTodaysDoseSchedule(medications);

  todaysSchedule.forEach((item) => {
    if (item.isTakenToday) return;

    // Check if snoozed
    if (item.snoozedUntil) {
      const snoozeTime = new Date(item.snoozedUntil);
      if (now < snoozeTime) return; // Still in snooze window
    }

    // Match exact scheduled time or scheduled time minus offset
    const [h, m] = item.scheduledTime.split(':').map(Number);
    const targetMinutes = h * 60 + m - item.offsetMinutes;
    const currentTotalMinutes = currentHour * 60 + currentMin;

    // Trigger window: within current minute
    if (currentTotalMinutes === targetMinutes) {
      const notificationKey = `${item.medicationId}_${item.scheduleId}_${todayDateStr}_${currentTimeStr}`;
      if (!sentRemindersToday.has(notificationKey)) {
        sentRemindersToday.add(notificationKey);
        dueItems.push(item);

        // Send browser push notification
        sendBrowserMedicationPush(
          item.medicationName,
          item.dosage,
          item.scheduledTime,
          item.instructions,
          soundEnabled
        );

        if (onNotificationSent) {
          onNotificationSent(item);
        }
      }
    }
  });

  return dueItems;
}
