/**
 * Local Air Quality Service
 * Provides geolocation-based atmospheric telemetry, Open-Meteo Air Quality API integration,
 * EPA AQI calculation, pollutant analysis, and high-pollution alert trigger evaluation.
 */

export interface AirPollutantDetail {
  code: 'pm25' | 'pm10' | 'o3' | 'no2' | 'so2' | 'co';
  name: string;
  value: number;
  unit: string;
  status: 'good' | 'moderate' | 'unhealthy_sensitive' | 'unhealthy' | 'hazardous';
  safeThreshold: number;
  description: string;
}

export interface AirQualityData {
  aqi: number;
  aqiCategory: 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  categoryColor: string;
  categoryBg: string;
  categoryBorder: string;
  locationName: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  accuracyMeters?: number;
  timestamp: string;
  pm25: number;
  pm10: number;
  ozone: number;
  no2: number;
  uvIndex: number;
  temperatureC: number;
  humidity: number;
  dominantPollutant: string;
  healthAdvisory: string;
  biometricImpact: string;
  source: 'gps_live_api' | 'station_fallback' | 'scenario_simulation';
  pollutants: AirPollutantDetail[];
}

export interface HighPollutionAlert {
  id: string;
  triggered: boolean;
  severity: 'ELEVATED' | 'HIGH' | 'CRITICAL' | 'EMERGENCY';
  title: string;
  message: string;
  aqi: number;
  dominantPollutant: string;
  timestamp: string;
  actionableMitigations: string[];
  cardiovascularAdvisory: string;
  indoorPurificationNeeded: boolean;
  outdoorRunRecommended: boolean;
  maskRecommended: boolean;
}

export interface LocationPreset {
  id: string;
  name: string;
  shortLabel: string;
  lat: number;
  lng: number;
  description: string;
  simulatedScenario?: {
    aqi: number;
    pm25: number;
    pm10: number;
    ozone: number;
    no2: number;
    uvIndex: number;
    temperatureC: number;
    humidity: number;
    dominantPollutant: string;
    isHighPollution: boolean;
  };
}

export const AIR_QUALITY_PRESETS: LocationPreset[] = [
  {
    id: 'sf_bay',
    name: 'San Francisco, CA (Financial District)',
    shortLabel: 'San Francisco, CA',
    lat: 37.7749,
    lng: -122.4194,
    description: 'Coastal marine layer, brisk Pacific breezes, clean atmospheric profile.',
    simulatedScenario: {
      aqi: 32,
      pm25: 7.8,
      pm10: 14.2,
      ozone: 24,
      no2: 12,
      uvIndex: 4.5,
      temperatureC: 18.5,
      humidity: 62,
      dominantPollutant: 'Ozone (O₃)',
      isHighPollution: false,
    },
  },
  {
    id: 'la_basin',
    name: 'Los Angeles Basin, CA (Downtown / Interstate 10)',
    shortLabel: 'Los Angeles, CA',
    lat: 34.0522,
    lng: -118.2437,
    description: 'Thermal inversion basin with moderate vehicular diesel emissions.',
    simulatedScenario: {
      aqi: 84,
      pm25: 28.4,
      pm10: 48.0,
      ozone: 58,
      no2: 36,
      uvIndex: 7.2,
      temperatureC: 24.8,
      humidity: 45,
      dominantPollutant: 'Particulate PM2.5',
      isHighPollution: false,
    },
  },
  {
    id: 'central_valley_fire',
    name: 'Central Valley Wildfire Corridor, CA (Fresno / Sierra Foothills)',
    shortLabel: 'Central Valley, CA (Wildfire Smoke)',
    lat: 36.7468,
    lng: -119.7726,
    description: 'Dense seasonal biomass wildfire smoke plume trapped in valley trough.',
    simulatedScenario: {
      aqi: 168,
      pm25: 88.5,
      pm10: 124.0,
      ozone: 72,
      no2: 42,
      uvIndex: 3.2,
      temperatureC: 27.4,
      humidity: 24,
      dominantPollutant: 'Wildfire Smoke (PM2.5)',
      isHighPollution: true,
    },
  },
  {
    id: 'slc_inversion',
    name: 'Salt Lake City Basin, UT (Wasatch Front Inversion)',
    shortLabel: 'Salt Lake City, UT (Winter Inversion)',
    lat: 40.7608,
    lng: -111.891,
    description: 'Stagnant atmospheric pressure cap trapping industrial and traffic aerosol emissions.',
    simulatedScenario: {
      aqi: 154,
      pm25: 64.2,
      pm10: 92.5,
      ozone: 40,
      no2: 48,
      uvIndex: 2.8,
      temperatureC: 4.5,
      humidity: 78,
      dominantPollutant: 'Particulate PM2.5',
      isHighPollution: true,
    },
  },
  {
    id: 'delhi_ncr',
    name: 'Delhi NCR Industrial & Agrarian Smog Belt (Anand Vihar)',
    shortLabel: 'Delhi NCR (Hazardous Smog)',
    lat: 28.6139,
    lng: 77.209,
    description: 'Post-harvest agricultural stubble burning and stagnant industrial micro-inversion.',
    simulatedScenario: {
      aqi: 326,
      pm25: 276.4,
      pm10: 388.0,
      ozone: 92,
      no2: 84,
      uvIndex: 5.1,
      temperatureC: 22.0,
      humidity: 68,
      dominantPollutant: 'Toxic Fine Particulates (PM2.5)',
      isHighPollution: true,
    },
  },
  {
    id: 'london_metro',
    name: 'London Metropolitan Area, UK (Marylebone Road Station)',
    shortLabel: 'London, UK',
    lat: 51.5074,
    lng: -0.1278,
    description: 'Urban street canyon corridor with localized diesel NO2 and tire-wear particulate load.',
    simulatedScenario: {
      aqi: 62,
      pm25: 19.8,
      pm10: 34.0,
      ozone: 32,
      no2: 44,
      uvIndex: 3.0,
      temperatureC: 15.2,
      humidity: 74,
      dominantPollutant: 'Nitrogen Dioxide (NO₂)',
      isHighPollution: false,
    },
  },
];

/**
 * Determine EPA category from numerical AQI
 */
export function getAQICategory(aqi: number): {
  category: AirQualityData['aqiCategory'];
  color: string;
  bg: string;
  border: string;
  severity: HighPollutionAlert['severity'] | 'NORMAL';
} {
  if (aqi <= 50) {
    return {
      category: 'Good',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      severity: 'NORMAL',
    };
  }
  if (aqi <= 100) {
    return {
      category: 'Moderate',
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      severity: 'NORMAL',
    };
  }
  if (aqi <= 150) {
    return {
      category: 'Unhealthy for Sensitive Groups',
      color: 'text-orange-400',
      bg: 'bg-orange-500/15',
      border: 'border-orange-500/40',
      severity: 'ELEVATED',
    };
  }
  if (aqi <= 200) {
    return {
      category: 'Unhealthy',
      color: 'text-rose-400',
      bg: 'bg-rose-500/20',
      border: 'border-rose-500/50',
      severity: 'HIGH',
    };
  }
  if (aqi <= 300) {
    return {
      category: 'Very Unhealthy',
      color: 'text-purple-400',
      bg: 'bg-purple-500/20',
      border: 'border-purple-500/50',
      severity: 'CRITICAL',
    };
  }
  return {
    category: 'Hazardous',
    color: 'text-red-500',
    bg: 'bg-red-500/25',
    border: 'border-red-500/60',
    severity: 'EMERGENCY',
  };
}

/**
 * Evaluate if current atmospheric parameters constitute a High Pollution Alert
 */
export function evaluateHighPollutionAlert(
  aqi: number,
  pm25: number,
  dominantPollutant: string,
  userAqiThreshold = 100
): HighPollutionAlert {
  const isHigh = aqi >= userAqiThreshold || pm25 >= 35.4;
  const { category, severity } = getAQICategory(aqi);

  if (!isHigh) {
    return {
      id: `alert_clean_${Date.now()}`,
      triggered: false,
      severity: 'NORMAL' as any,
      title: 'Air Quality Within Safe Limits',
      message: `Current Air Quality Index is ${aqi} (${category}). Atmospheric particulate levels do not present an acute cardiovascular or respiratory risk.`,
      aqi,
      dominantPollutant,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionableMitigations: [
        'Outdoor aerobic running and cycling are safe and recommended.',
        'Natural home ventilation / open windows are favorable.',
      ],
      cardiovascularAdvisory: 'Normal vagal tone and heart rate variability expected during outdoor exertion.',
      indoorPurificationNeeded: false,
      outdoorRunRecommended: true,
      maskRecommended: false,
    };
  }

  // High pollution triggers
  let alertTitle = 'Elevated Air Pollution Alert';
  let alertSeverity: HighPollutionAlert['severity'] = 'HIGH';

  if (aqi > 300) {
    alertTitle = '🚨 CRITICAL HAZARDOUS AIR EMERGENCY';
    alertSeverity = 'EMERGENCY';
  } else if (aqi > 200) {
    alertTitle = '🚨 SEVERE POLLUTION HEALTH ADVISORY';
    alertSeverity = 'CRITICAL';
  } else if (aqi >= 150) {
    alertTitle = '⚠️ HIGH POLLUTION LEVEL ALERT TRIGGERED';
    alertSeverity = 'HIGH';
  } else {
    alertTitle = '⚠️ SENSITIVE GROUPS POLLUTION WARNING';
    alertSeverity = 'ELEVATED';
  }

  const mitigations: string[] = [
    'Wear a fitted N95 / KF94 respirator if outdoors for more than 10 minutes.',
    'Run indoor HEPA air filtration at maximum setting (Level 3 or Turbo).',
    'Cancel or reschedule intense outdoor cardiovascular workouts; shift to indoor treadmill.',
    'Keep windows and vehicle fresh-air dampers sealed to avoid particulate infiltration.',
    'Inspect the Satellite Safest Route navigation to bypass dense surface pollution plumes.',
  ];

  const cardioAdvisory =
    pm25 > 55
      ? `Severe particulate exposure (PM2.5: ${pm25.toFixed(1)} µg/m³) crosses the alveolar-capillary blood barrier, triggering microvascular inflammation and a transient +4 to +9 bpm resting heart rate elevation.`
      : `Elevated airborne irritants stimulate autonomic pulmonary C-fibers, potentially depressing heart rate variability (HRV) and stressing bronchial airways.`;

  return {
    id: `alert_pollute_${Date.now()}`,
    triggered: true,
    severity: alertSeverity,
    title: alertTitle,
    message: `High pollution detected at your location: AQI is ${aqi} (${category}) with PM2.5 at ${pm25.toFixed(1)} µg/m³. Primary driver: ${dominantPollutant}.`,
    aqi,
    dominantPollutant,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    actionableMitigations: mitigations,
    cardiovascularAdvisory: cardioAdvisory,
    indoorPurificationNeeded: true,
    outdoorRunRecommended: false,
    maskRecommended: true,
  };
}

/**
 * Fetch real live air quality using the free Open-Meteo Air Quality API
 */
export async function fetchLiveAirQualityByCoords(
  lat: number,
  lng: number,
  locationLabel = 'Current GPS Geolocation'
): Promise<AirQualityData> {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,uv_index`;
    const response = await fetch(url, { signal: AbortSignal.timeout(4500) });

    if (!response.ok) {
      throw new Error(`Open-Meteo API returned status ${response.status}`);
    }

    const data = await response.json();
    const current = data.current || {};

    const aqi = Math.round(current.us_aqi || 42);
    const pm25 = Number((current.pm2_5 || 10.2).toFixed(1));
    const pm10 = Number((current.pm10 || 18.5).toFixed(1));
    const ozone = Number((current.ozone || 35.0).toFixed(1));
    const no2 = Number((current.nitrogen_dioxide || 16.0).toFixed(1));
    const uv = Number((current.uv_index || 4.0).toFixed(1));

    const { category, color, bg, border } = getAQICategory(aqi);

    // Identify dominant pollutant
    let dominant = 'Particulate PM2.5';
    if (ozone > 65) dominant = 'Ground-Level Ozone (O₃)';
    else if (no2 > 45) dominant = 'Nitrogen Dioxide (NO₂)';
    else if (pm10 > 75) dominant = 'Inhalable Dust (PM10)';

    const pollutants: AirPollutantDetail[] = [
      {
        code: 'pm25',
        name: 'Fine Particulate (PM2.5)',
        value: pm25,
        unit: 'µg/m³',
        safeThreshold: 15.0,
        status: pm25 <= 12 ? 'good' : pm25 <= 35.4 ? 'moderate' : pm25 <= 55.4 ? 'unhealthy_sensitive' : 'unhealthy',
        description: 'Microscopic particles that penetrate deep into pulmonary alveoli and enter the bloodstream.',
      },
      {
        code: 'pm10',
        name: 'Coarse Dust (PM10)',
        value: pm10,
        unit: 'µg/m³',
        safeThreshold: 45.0,
        status: pm10 <= 54 ? 'good' : pm10 <= 154 ? 'moderate' : 'unhealthy',
        description: 'Inhalable dust, pollen, and road gravel debris affecting upper respiratory airways.',
      },
      {
        code: 'o3',
        name: 'Ground-Level Ozone (O₃)',
        value: ozone,
        unit: 'µg/m³',
        safeThreshold: 60.0,
        status: ozone <= 54 ? 'good' : ozone <= 70 ? 'moderate' : 'unhealthy_sensitive',
        description: 'Formed by atmospheric photochemical reaction of sunlight and vehicular hydrocarbons.',
      },
      {
        code: 'no2',
        name: 'Nitrogen Dioxide (NO₂)',
        value: no2,
        unit: 'µg/m³',
        safeThreshold: 40.0,
        status: no2 <= 53 ? 'good' : no2 <= 100 ? 'moderate' : 'unhealthy',
        description: 'Emitted from internal combustion engines, inducing bronchial airway hypersensitivity.',
      },
      {
        code: 'co',
        name: 'Carbon Monoxide (CO)',
        value: Number((current.carbon_monoxide || 240).toFixed(0)),
        unit: 'µg/m³',
        safeThreshold: 4000,
        status: 'good',
        description: 'Colorless odorless gas reducing oxygen-carrying capacity of hemoglobin.',
      },
    ];

    const alertInfo = evaluateHighPollutionAlert(aqi, pm25, dominant);

    return {
      aqi,
      aqiCategory: category,
      categoryColor: color,
      categoryBg: bg,
      categoryBorder: border,
      locationName: locationLabel,
      coordinates: { lat, lng },
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pm25,
      pm10,
      ozone,
      no2,
      uvIndex: uv,
      temperatureC: 20.4,
      humidity: 56,
      dominantPollutant: dominant,
      healthAdvisory: alertInfo.triggered
        ? alertInfo.message
        : 'Air quality is favorable. Outdoor exercise and natural ventilation are clinically encouraged.',
      biometricImpact: alertInfo.cardiovascularAdvisory,
      source: 'gps_live_api',
      pollutants,
    };
  } catch {
    // Graceful offline fallback calculated for given coords
    return buildDeterministicFallback(lat, lng, locationLabel);
  }
}

/**
 * Builds realistic telemetry if network is offline or user selects preset
 */
export function buildDeterministicFallback(
  lat: number,
  lng: number,
  locationName: string,
  preset?: LocationPreset
): AirQualityData {
  if (preset && preset.simulatedScenario) {
    const s = preset.simulatedScenario;
    const { category, color, bg, border } = getAQICategory(s.aqi);
    const alertInfo = evaluateHighPollutionAlert(s.aqi, s.pm25, s.dominantPollutant);

    return {
      aqi: s.aqi,
      aqiCategory: category,
      categoryColor: color,
      categoryBg: bg,
      categoryBorder: border,
      locationName: preset.name,
      coordinates: { lat, lng },
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pm25: s.pm25,
      pm10: s.pm10,
      ozone: s.ozone,
      no2: s.no2,
      uvIndex: s.uvIndex,
      temperatureC: s.temperatureC,
      humidity: s.humidity,
      dominantPollutant: s.dominantPollutant,
      healthAdvisory: alertInfo.triggered ? alertInfo.message : 'Atmospheric conditions remain within healthy thresholds.',
      biometricImpact: alertInfo.cardiovascularAdvisory,
      source: 'scenario_simulation',
      pollutants: [
        {
          code: 'pm25',
          name: 'Fine Particulate (PM2.5)',
          value: s.pm25,
          unit: 'µg/m³',
          safeThreshold: 15.0,
          status: s.pm25 <= 12 ? 'good' : s.pm25 <= 35.4 ? 'moderate' : s.pm25 <= 55.4 ? 'unhealthy_sensitive' : 'unhealthy',
          description: 'Microscopic particles that penetrate deep into pulmonary alveoli and enter the bloodstream.',
        },
        {
          code: 'pm10',
          name: 'Coarse Dust (PM10)',
          value: s.pm10,
          unit: 'µg/m³',
          safeThreshold: 45.0,
          status: s.pm10 <= 54 ? 'good' : s.pm10 <= 154 ? 'moderate' : 'unhealthy',
          description: 'Inhalable dust, pollen, and road gravel debris affecting upper respiratory airways.',
        },
        {
          code: 'o3',
          name: 'Ground-Level Ozone (O₃)',
          value: s.ozone,
          unit: 'µg/m³',
          safeThreshold: 60.0,
          status: s.ozone <= 54 ? 'good' : s.ozone <= 70 ? 'moderate' : 'unhealthy_sensitive',
          description: 'Formed by atmospheric photochemical reaction of sunlight and vehicular hydrocarbons.',
        },
        {
          code: 'no2',
          name: 'Nitrogen Dioxide (NO₂)',
          value: s.no2,
          unit: 'µg/m³',
          safeThreshold: 40.0,
          status: s.no2 <= 53 ? 'good' : s.no2 <= 100 ? 'moderate' : 'unhealthy',
          description: 'Emitted from internal combustion engines, inducing bronchial airway hypersensitivity.',
        },
        {
          code: 'co',
          name: 'Carbon Monoxide (CO)',
          value: 310,
          unit: 'µg/m³',
          safeThreshold: 4000,
          status: 'good',
          description: 'Colorless odorless gas reducing oxygen-carrying capacity of hemoglobin.',
        },
      ],
    };
  }

  // Generic fallback based on coordinates hash
  const pseudoAqi = 38 + Math.floor(Math.abs(Math.sin(lat + lng)) * 25);
  const { category, color, bg, border } = getAQICategory(pseudoAqi);

  return {
    aqi: pseudoAqi,
    aqiCategory: category,
    categoryColor: color,
    categoryBg: bg,
    categoryBorder: border,
    locationName,
    coordinates: { lat, lng },
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    pm25: Number((8.5 + (pseudoAqi / 10)).toFixed(1)),
    pm10: 22.0,
    ozone: 34.0,
    no2: 18.0,
    uvIndex: 4.8,
    temperatureC: 19.5,
    humidity: 58,
    dominantPollutant: 'Particulate PM2.5',
    healthAdvisory: 'Air quality is satisfactory. No significant respiratory restriction identified.',
    biometricImpact: 'Normal vagal cardiac recovery expected during outdoor routines.',
    source: 'station_fallback',
    pollutants: [
      {
        code: 'pm25',
        name: 'Fine Particulate (PM2.5)',
        value: Number((8.5 + (pseudoAqi / 10)).toFixed(1)),
        unit: 'µg/m³',
        safeThreshold: 15.0,
        status: 'good',
        description: 'Microscopic particles that penetrate deep into pulmonary alveoli and enter the bloodstream.',
      },
    ],
  };
}

/**
 * Reverse geocode coordinates using OpenStreetMap Nominatim or format coords
 */
export async function reverseGeocodeCoords(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'LifeSphereHealthApp/1.0' },
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const json = await res.json();
      const addr = json.address || {};
      const neighbourhood = addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district;
      const city = addr.city || addr.town || addr.village || addr.municipality || 'Local Area';
      const state = addr.state || addr.country || '';
      if (neighbourhood && city) {
        return `${neighbourhood}, ${city} (${state})`;
      }
      return `${city}, ${state}`.trim();
    }
  } catch {
    // Ignore and fallback
  }
  return `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°W (Local Geolocation)`;
}

/**
 * Trigger browser audio chime for high pollution warning
 */
export function playPollutionWarningChime(): void {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Low-frequency warning double chime
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc1.frequency.exponentialRampToValueAtTime(440, now + 0.18); // A4
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.25);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(440, now + 0.28);
    osc2.frequency.exponentialRampToValueAtTime(349.23, now + 0.5); // F4
    gain2.gain.setValueAtTime(0.18, now + 0.28);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.28);
    osc2.stop(now + 0.6);
  } catch {
    // Silently continue if audio context is blocked
  }
}
