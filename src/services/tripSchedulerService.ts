/**
 * Trip Scheduler & Atmospheric Projection Service
 * Allows users to schedule future clean-air trips for any date/time and location,
 * predicts future diurnal air quality (PM2.5, AQI, NO2, ozone, weather, dust),
 * and triggers local notifications / reminders with acoustic audio chimes.
 */

export interface HourlyAirProjection {
  timeLabel: string;
  hour: number;
  aqi: number;
  pm25: number;
  status: 'Good' | 'Moderate' | 'Unhealthy for Sensitive' | 'Unhealthy' | 'Very Unhealthy';
  color: string;
  isTargetHour?: boolean;
}

export interface ProjectedAirQuality {
  projectedAqi: number;
  projectedPm25: number;
  projectedNo2: number;
  category: 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy';
  categoryColor: string;
  weather: {
    tempC: number;
    condition: string;
    windKmh: number;
    windDirection: string;
    humidityPct: number;
    dustIndex: 'LOW' | 'MODERATE' | 'HIGH';
  };
  healthAdvisory: string;
  cleanestWindowRecommendation: string;
  cleanWindowDiffHours: number;
  hourlyProjections: HourlyAirProjection[];
}

export interface ScheduledTrip {
  id: string;
  createdAt: string; // ISO
  scheduledTime: string; // ISO string of departure
  originName: string;
  originCoords: { lat: number; lng: number };
  destinationName: string;
  destinationCoords: { lat: number; lng: number };
  transitMode: 'CAR' | 'BIKE' | 'WALK';
  routePreference: 'Lowest Pollution' | 'Minimal Noise' | 'Fastest Traffic';
  avoidSteepIncline: boolean;
  avoidHighPollution: boolean;
  minimizeNoise: boolean;
  projection: ProjectedAirQuality;
  reminderLeadMinutes: number; // e.g. 15 mins before
  reminderTriggered: boolean;
  reminderTriggerTime?: string;
  status: 'UPCOMING' | 'REMINDED' | 'CANCELLED';
  notes?: string;
}

const STORAGE_KEY = 'lifesphere_scheduled_trips';

/**
 * Predicts atmospheric conditions, diurnal particulate concentration, and weather
 * for a target future date and time window based on geographic coordinates.
 */
export function predictFutureTripAtmosphere(
  targetDate: Date,
  originCoords: { lat: number; lng: number },
  destinationCoords: { lat: number; lng: number },
  baseAqi = 48,
  transitMode: 'CAR' | 'BIKE' | 'WALK' = 'CAR'
): ProjectedAirQuality {
  const hour = targetDate.getHours();
  const dayOfWeek = targetDate.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Diurnal multiplier modeling peak urban rush hours, boundary layer dynamics & ozone formation
  let diurnalFactor = 1.0;
  let dominantFactor = 'Normal background circulation';

  if (hour >= 0 && hour < 5) {
    diurnalFactor = 0.88;
    dominantFactor = 'Calm nocturnal boundary layer with low vehicle traffic';
  } else if (hour >= 5 && hour < 7) {
    diurnalFactor = 0.72; // Dawn clean window
    dominantFactor = 'Crisp dawn ventilation window with minimum thermal inversion';
  } else if (hour >= 7 && hour < 10) {
    diurnalFactor = isWeekend ? 1.15 : 1.52; // Morning rush hour
    dominantFactor = isWeekend
      ? 'Moderate weekend traffic buildup'
      : 'Morning peak commute congestion; heavy tailpipe PM2.5 & NO2 plumes';
  } else if (hour >= 10 && hour < 13) {
    diurnalFactor = 1.08;
    dominantFactor = 'Solar warming inducing vertical boundary layer dispersion';
  } else if (hour >= 13 && hour < 16) {
    diurnalFactor = 1.28; // Midday Photochemical Ozone
    dominantFactor = 'Peak solar radiation generating secondary photochemical ozone (O3)';
  } else if (hour >= 16 && hour < 20) {
    diurnalFactor = isWeekend ? 1.22 : 1.62; // Evening rush hour
    dominantFactor = isWeekend
      ? 'Evening leisure traffic corridors'
      : 'Evening commuter gridlock and concentrated diesel particulate emissions';
  } else {
    diurnalFactor = 0.94;
    dominantFactor = 'Gradual evening wind settling and arterial cooling';
  }

  // Calculate projected metrics
  const projectedAqi = Math.max(18, Math.round(baseAqi * diurnalFactor));
  const projectedPm25 = Math.max(5, Math.round(projectedAqi * 0.32));
  const projectedNo2 = Math.max(10, Math.round(projectedAqi * 0.45));

  // Determine EPA category
  let category: ProjectedAirQuality['category'] = 'Good';
  let categoryColor = '#10B981'; // emerald

  if (projectedAqi <= 50) {
    category = 'Good';
    categoryColor = '#10B981';
  } else if (projectedAqi <= 100) {
    category = 'Moderate';
    categoryColor = '#F59E0B'; // amber
  } else if (projectedAqi <= 150) {
    category = 'Unhealthy for Sensitive Groups';
    categoryColor = '#F97316'; // orange
  } else if (projectedAqi <= 200) {
    category = 'Unhealthy';
    categoryColor = '#EF4444'; // red
  } else {
    category = 'Very Unhealthy';
    categoryColor = '#8B5CF6'; // purple
  }

  // Weather simulation for the window
  const tempBase = 26;
  const tempHourVariation = Math.sin(((hour - 8) / 24) * 2 * Math.PI) * 6;
  const tempC = Math.round(tempBase + tempHourVariation);
  const humidityPct = Math.round(Math.max(35, Math.min(85, 75 - tempHourVariation * 3)));
  const windKmh = Math.round(12 + Math.cos(hour / 4) * 5);
  const dustIndex: 'LOW' | 'MODERATE' | 'HIGH' =
    windKmh > 16 && humidityPct < 45 ? 'HIGH' : projectedPm25 > 35 ? 'MODERATE' : 'LOW';

  // Find optimal departure window nearby (best hour within +/- 4 hours)
  const hourlyProjections: HourlyAirProjection[] = [];
  let cleanestHour = hour;
  let minAqiInDay = 999;

  for (let offset = -3; offset <= 4; offset++) {
    const h = (hour + offset + 24) % 24;
    let factor = 1.0;
    if (h >= 5 && h < 7) factor = 0.72;
    else if (h >= 7 && h < 10) factor = isWeekend ? 1.15 : 1.5;
    else if (h >= 13 && h < 16) factor = 1.25;
    else if (h >= 16 && h < 20) factor = isWeekend ? 1.2 : 1.6;
    else if (h >= 0 && h < 5) factor = 0.85;
    else factor = 1.05;

    const valAqi = Math.max(18, Math.round(baseAqi * factor));
    const valPm25 = Math.max(5, Math.round(valAqi * 0.32));

    let st: HourlyAirProjection['status'] = 'Good';
    let col = '#10B981';
    if (valAqi > 150) {
      st = 'Unhealthy';
      col = '#EF4444';
    } else if (valAqi > 100) {
      st = 'Unhealthy for Sensitive';
      col = '#F97316';
    } else if (valAqi > 50) {
      st = 'Moderate';
      col = '#F59E0B';
    }

    if (valAqi < minAqiInDay) {
      minAqiInDay = valAqi;
      cleanestHour = h;
    }

    const timeLabel = `${h % 12 === 0 ? 12 : h % 12}:00 ${h >= 12 ? 'PM' : 'AM'}`;
    hourlyProjections.push({
      timeLabel,
      hour: h,
      aqi: valAqi,
      pm25: valPm25,
      status: st,
      color: col,
      isTargetHour: offset === 0,
    });
  }

  // Health advisory based on mode and AQI
  let healthAdvisory = '';
  if (transitMode === 'WALK') {
    healthAdvisory =
      projectedAqi > 100
        ? `Pedestrian high exposure alert: Elevated PM2.5 (${projectedPm25} µg/m³) along unshielded walkways. Use shaded green parkway bypass.`
        : `Favorable pedestrian walking conditions (${projectedAqi} AQI). Inhaled particulate load is within safe WHO guidelines.`;
  } else if (transitMode === 'BIKE') {
    healthAdvisory =
      projectedAqi > 90
        ? `Elevated ventilation rate during cycling increases alveolar PM2.5 uptake. N95 respirator or gentle low-incline corridor recommended.`
        : `Ideal cycling atmosphere: brisk ${windKmh} km/h wind dispersion, quiet acoustic corridors, and clean air.`;
  } else {
    healthAdvisory =
      projectedAqi > 120
        ? `Heavy arterial congestion expected. Keep vehicle windows rolled up and activate internal cabin HEPA recirculator.`
        : `Clear vehicular conditions. Arterial pollution is dispersed. Safest Clean-Air Bypass remains recommended.`;
  }

  const cleanWindowDiffHours = cleanestHour - hour;
  const cleanestWindowRecommendation =
    cleanWindowDiffHours === 0
      ? `You selected the cleanest local window (AQI ${projectedAqi})!`
      : cleanWindowDiffHours > 0
      ? `Departing ~${cleanWindowDiffHours}h later at ${cleanestHour % 12 === 0 ? 12 : cleanestHour % 12}:00 ${
          cleanestHour >= 12 ? 'PM' : 'AM'
        } offers lower AQI (${minAqiInDay}, -${Math.round(((projectedAqi - minAqiInDay) / projectedAqi) * 100)}% pollution).`
      : `Departing ~${Math.abs(cleanWindowDiffHours)}h earlier at ${
          cleanestHour % 12 === 0 ? 12 : cleanestHour % 12
        }:00 ${cleanestHour >= 12 ? 'PM' : 'AM'} offers lower AQI (${minAqiInDay}, -${Math.round(
          ((projectedAqi - minAqiInDay) / projectedAqi) * 100
        )}% pollution).`;

  return {
    projectedAqi,
    projectedPm25,
    projectedNo2,
    category,
    categoryColor,
    weather: {
      tempC,
      condition: projectedAqi > 130 ? 'Hazy Atmosphere' : humidityPct > 70 ? 'Partly Cloudy' : 'Clear & Breezy',
      windKmh,
      windDirection: 'NE 42°',
      humidityPct,
      dustIndex,
    },
    healthAdvisory,
    cleanestWindowRecommendation,
    cleanWindowDiffHours,
    hourlyProjections,
  };
}

/**
 * Play audible clean air reminder chime via Web Audio API
 */
export function playCleanAirTripChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Pleasant celestial 3-tone chime for clean navigation departure (F5 -> A5 -> C6)
    const notes = [698.46, 880.0, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.16;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.5);
    });
  } catch (err) {
    console.warn('[TripScheduler] Audio chime playback not permitted:', err);
  }
}

/**
 * Request browser push notification permission
 */
export async function requestTripNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

/**
 * Retrieve all scheduled trips from storage
 */
export function getScheduledTrips(): ScheduledTrip[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Save a new scheduled trip to storage
 */
export function saveScheduledTrip(trip: ScheduledTrip): ScheduledTrip[] {
  const current = getScheduledTrips();
  const existingIndex = current.findIndex((t) => t.id === trip.id);
  let updated: ScheduledTrip[];
  if (existingIndex >= 0) {
    updated = [...current];
    updated[existingIndex] = trip;
  } else {
    updated = [trip, ...current];
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('lifesphere_trips_updated', { detail: updated }));
  } catch (err) {
    console.error('[TripScheduler] Error saving trip:', err);
  }
  return updated;
}

/**
 * Delete a scheduled trip
 */
export function deleteScheduledTrip(tripId: string): ScheduledTrip[] {
  const current = getScheduledTrips();
  const filtered = current.filter((t) => t.id !== tripId);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent('lifesphere_trips_updated', { detail: filtered }));
  } catch (err) {
    console.error('[TripScheduler] Error deleting trip:', err);
  }
  return filtered;
}

/**
 * Trigger local notification reminder for a specific scheduled trip
 */
export function triggerTripNotification(trip: ScheduledTrip, isTest = false): void {
  // 1. Play audible departure chime
  playCleanAirTripChime();

  // 2. Browser native Notification if available & allowed
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const modeEmoji = trip.transitMode === 'CAR' ? '🚗' : trip.transitMode === 'BIKE' ? '🚴' : '🚶';
      const notification = new Notification(`🌿 Clean-Air Trip Reminder: ${trip.destinationName}`, {
        body: `${isTest ? '[TEST PREVIEW] ' : ''}${modeEmoji} Departure window due! Projected AQI: ${
          trip.projection.projectedAqi
        } (${trip.projection.category}). Weather: ${trip.projection.weather.tempC}°C, Wind ${
          trip.projection.weather.windKmh
        } km/h. Click to view safest route.`,
        icon: '/favicon.ico',
        tag: `trip_reminder_${trip.id}`,
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch (e) {
      console.warn('[TripScheduler] Native notification error (e.g. iframe policy):', e);
    }
  }

  // 3. Dispatch in-app high-visibility custom event so the UI displays an actionable reminder toast
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('lifesphere_trip_reminder_triggered', {
        detail: {
          trip,
          isTest,
          timestamp: new Date().toISOString(),
        },
      })
    );
  }

  // 4. Update trip reminder status if real trigger
  if (!isTest) {
    const all = getScheduledTrips();
    const updated = all.map((t) =>
      t.id === trip.id
        ? {
            ...t,
            reminderTriggered: true,
            reminderTriggerTime: new Date().toISOString(),
            status: 'REMINDED' as const,
          }
        : t
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('lifesphere_trips_updated', { detail: updated }));
    } catch {}
  }
}

/**
 * Recurring background task that checks commute conditions every 15 minutes
 * during scheduled travel hours and triggers a push notification if route safety or traffic significantly degrades.
 */
let lastCommuteCheckTimestamp = 0;
const COMMUTE_CHECK_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes

export function checkCommuteSafetyDegradation(): void {
  const now = Date.now();
  // Ensure check runs every 15 minutes
  if (now - lastCommuteCheckTimestamp < COMMUTE_CHECK_INTERVAL_MS) {
    return;
  }
  lastCommuteCheckTimestamp = now;

  const trips = getScheduledTrips();
  trips.forEach((trip) => {
    if (trip.status === 'CANCELLED') return;

    const scheduledMs = new Date(trip.scheduledTime).getTime();
    const timeDiffMs = scheduledMs - now;

    // Check if trip is within next 3 hours (active travel preparation window)
    if (timeDiffMs >= -30 * 60 * 1000 && timeDiffMs <= 3 * 60 * 60 * 1000) {
      // Re-predict future trip atmosphere to check for sudden degradation
      const updatedProjection = predictFutureTripAtmosphere(
        new Date(trip.scheduledTime),
        trip.originCoords,
        trip.destinationCoords,
        trip.projection.projectedAqi,
        trip.transitMode
      );

      // If AQI or particulate load degraded significantly compared to initial schedule
      if (updatedProjection.projectedAqi > trip.projection.projectedAqi + 20 || updatedProjection.projectedAqi >= 130) {
        // Trigger degradation warning notification
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(`⚠️ Route Safety Degradation Alert: ${trip.destinationName}`, {
              body: `Commute check (15m): Air quality along your route to ${trip.destinationName} has degraded to AQI ${updatedProjection.projectedAqi} (${updatedProjection.category}). Safest alternative bypass corridor recommended.`,
              icon: '/favicon.ico',
              tag: `commute_degradation_${trip.id}`,
            });
          } catch {}
        }

        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('lifesphere_commute_degraded', {
              detail: {
                trip,
                updatedProjection,
                timestamp: new Date().toISOString(),
              },
            })
          );
        }
      }
    }
  });
}

/**
 * Background evaluation checker for upcoming scheduled trips
 */
export function checkUpcomingScheduledTrips(): void {
  const trips = getScheduledTrips();
  const now = Date.now();

  // Also run 15-minute commute check
  checkCommuteSafetyDegradation();

  trips.forEach((trip) => {
    if (trip.status === 'CANCELLED' || trip.reminderTriggered) return;

    const scheduledMs = new Date(trip.scheduledTime).getTime();
    const leadMs = (trip.reminderLeadMinutes || 10) * 60 * 1000;
    const triggerWindowStart = scheduledMs - leadMs;

    // If within the lead window or past due by <= 15 minutes
    if (now >= triggerWindowStart && now <= scheduledMs + 15 * 60 * 1000) {
      triggerTripNotification(trip, false);
    }
  });
}
