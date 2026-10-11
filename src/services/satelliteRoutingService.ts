export interface SatelliteSignal {
  id: string;
  satelliteName: string;
  agency: string;
  sensor: string;
  orbitType: string;
  altitudeKm: number;
  lastPassTimestamp: string;
  signalStrengthDbm: number;
  lockStatus: 'LOCKED' | 'ACQUIRING' | 'RE-CALIBRATING';
  parametersTracked: string[];
  observedPlumesCount: number;
}

export interface PollutionHotspot {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  aqi: number;
  pm25: number; // ug/m3
  no2: number; // ppb
  severity: 'CRITICAL' | 'ELEVATED' | 'MODERATE';
  satelliteDetectedCause: string;
  satelliteConfidence: number; // %
}

export interface RouteWaypoint {
  lat: number;
  lng: number;
  label: string;
  aqi: number;
  pm25: number;
  instruction?: string;
}

export interface CleanRouteComparison {
  id: string;
  name: string;
  isSafestCleanRoute: boolean;
  distanceKm: number;
  durationMin: number;
  avgAqi: number;
  peakPm25: number;
  estimatedInhaledLoadUg: number; // Inhaled particulate mass in micrograms
  respiratoryStressScore: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  satelliteBypassHighlights: string[];
  pathCoordinates: { lat: number; lng: number }[];
  waypoints: RouteWaypoint[];
}

export interface RouteScenario {
  id: string;
  title: string;
  origin: { name: string; lat: number; lng: number };
  destination: { name: string; lat: number; lng: number; isAtmospherePolluted: boolean; currentAqi: number };
  satelliteAlertNotice: string;
  primaryPollutant: string;
  windSpeedKmh: number;
  windDirection: string;
  routes: CleanRouteComparison[];
}

export const activeSatelliteConstellation: SatelliteSignal[] = [
  {
    id: 'sat_s5p',
    satelliteName: 'Sentinel-5P (Copernicus ESA)',
    agency: 'ESA / Copernicus Space Component',
    sensor: 'TROPOMI (Tropospheric Monitoring Instrument)',
    orbitType: 'Sun-Synchronous Polar LEO',
    altitudeKm: 824,
    lastPassTimestamp: '3 minutes ago',
    signalStrengthDbm: -71.8,
    lockStatus: 'LOCKED',
    parametersTracked: ['Tropospheric NO2 Column', 'Carbon Monoxide (CO)', 'Absorbing Aerosol Index (AAI)', 'Methane (CH4)'],
    observedPlumesCount: 3,
  },
  {
    id: 'sat_modis',
    satelliteName: 'Terra / Aqua MODIS (NASA)',
    agency: 'NASA Earth Science Fleet',
    sensor: 'Moderate Resolution Imaging Spectroradiometer',
    orbitType: 'Polar LEO',
    altitudeKm: 705,
    lastPassTimestamp: '8 minutes ago',
    signalStrengthDbm: -75.4,
    lockStatus: 'LOCKED',
    parametersTracked: ['Aerosol Optical Depth (AOD 550nm)', 'Surface PM2.5 Derived Load', 'Thermal Inversion Plumes'],
    observedPlumesCount: 2,
  },
  {
    id: 'sat_goes18',
    satelliteName: 'NOAA GOES-18 (West)',
    agency: 'NOAA / NASA Geostationary',
    sensor: 'Advanced Baseline Imager (ABI Band 1-16)',
    orbitType: 'Geostationary Equatorial',
    altitudeKm: 35786,
    lastPassTimestamp: 'Real-Time Continuous Stream',
    signalStrengthDbm: -67.9,
    lockStatus: 'LOCKED',
    parametersTracked: ['High-Cadence Smoke Drift Vectors', 'Atmospheric Boundary Layer Height', 'Cloud Dispersion Winds'],
    observedPlumesCount: 1,
  },
  {
    id: 'sat_metop',
    satelliteName: 'MetOp-C (EUMETSAT)',
    agency: 'European Meteorological Satellite Org',
    sensor: 'IASI (Infrared Atmospheric Sounding Interferometer)',
    orbitType: 'Sun-Synchronous Polar LEO',
    altitudeKm: 817,
    lastPassTimestamp: '14 minutes ago',
    signalStrengthDbm: -79.2,
    lockStatus: 'LOCKED',
    parametersTracked: ['Sulfur Dioxide (SO2)', 'Atmospheric Ammonia (NH3)', 'Vertical Thermal Gradient'],
    observedPlumesCount: 1,
  },
];

export const detectedPollutionHotspots: PollutionHotspot[] = [
  {
    id: 'hotspot_port_industrial',
    name: 'Port Container Drayage & Interstate 880 Freight Corridor',
    lat: 37.8044,
    lng: -122.2882,
    radiusMeters: 4200,
    aqi: 156,
    pm25: 64.2,
    no2: 48.5,
    severity: 'CRITICAL',
    satelliteDetectedCause: 'Heavy diesel drayage transport emissions trapped below 220m marine boundary layer inversion.',
    satelliteConfidence: 96.8,
  },
  {
    id: 'hotspot_refinery_basin',
    name: 'Refinery Canal & Heavy Industrial Perimeter',
    lat: 37.9358,
    lng: -122.3683,
    radiusMeters: 5500,
    aqi: 164,
    pm25: 72.8,
    no2: 54.2,
    severity: 'CRITICAL',
    satelliteDetectedCause: 'Volatile hydrocarbon flare plume drifting southeast at 12 km/h across highway grade.',
    satelliteConfidence: 94.2,
  },
  {
    id: 'hotspot_freeway_confluence',
    name: 'Downtown Central Expressway Congestion Basin',
    lat: 37.7794,
    lng: -122.4145,
    radiusMeters: 2800,
    aqi: 108,
    pm25: 38.4,
    no2: 34.8,
    severity: 'ELEVATED',
    satelliteDetectedCause: 'Stop-and-go vehicle tailpipe stagnation in urban street canyon.',
    satelliteConfidence: 91.5,
  },
];

export const defaultRouteScenarios: RouteScenario[] = [
  {
    id: 'scenario_bay_crossing',
    title: 'San Francisco Downtown ➔ East Bay Metro (Oakland / Emeryville)',
    origin: { name: 'Market St & 3rd St, San Francisco, CA', lat: 37.7879, lng: -122.4014 },
    destination: {
      name: 'East Bay Tech & Clinical Hub, Oakland/Emeryville',
      lat: 37.8313,
      lng: -122.2865,
      isAtmospherePolluted: true,
      currentAqi: 148,
    },
    satelliteAlertNotice:
      'Sentinel-5P and MODIS satellite signals have detected a dense PM2.5/NO2 pollution plume (AQI 148 — Unhealthy) covering the direct I-880 corridor near your destination.',
    primaryPollutant: 'PM2.5 & Tropospheric NO2 (Diesel Exhaust)',
    windSpeedKmh: 14,
    windDirection: 'NW (315°)',
    routes: [
      {
        id: 'route_clean_satellite',
        name: 'Safest Satellite Clean-Air Route (Upwind Coastal Bypass)',
        isSafestCleanRoute: true,
        distanceKm: 18.4,
        durationMin: 24,
        avgAqi: 42,
        peakPm25: 14.2,
        estimatedInhaledLoadUg: 13.8,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Diverts traffic 3.2 km upwind of the satellite-detected Port diesel plume.',
          'Maximizes transit through Pacific marine clean-air ventilation corridor.',
          'Reduces cumulative particulate inhalation by 68.2% compared to direct route.',
          'Protects cardiovascular baseline; limits heart-rate spikes from inhaled irritants.',
        ],
        pathCoordinates: [
          { lat: 37.7879, lng: -122.4014 },
          { lat: 37.795, lng: -122.394 },
          { lat: 37.808, lng: -122.38 },
          { lat: 37.8185, lng: -122.3652 },
          { lat: 37.828, lng: -122.35 },
          { lat: 37.842, lng: -122.332 },
          { lat: 37.8542, lng: -122.3104 },
          { lat: 37.848, lng: -122.298 },
          { lat: 37.8313, lng: -122.2865 },
        ],
        waypoints: [
          { lat: 37.7879, lng: -122.4014, label: 'Origin (San Francisco)', aqi: 38, pm25: 9.2, instruction: 'Depart Market St heading northeast towards The Embarcadero' },
          { lat: 37.8185, lng: -122.3652, label: 'Upwind Bridge Span', aqi: 36, pm25: 8.5, instruction: 'Take upper deck across marine wind vector (NW 14 km/h)' },
          { lat: 37.8542, lng: -122.3104, label: 'Berkeley Marina Coastal Buffer', aqi: 41, pm25: 11.2, instruction: 'Bypass port plume 3.2 km upwind along coastal parkway' },
          { lat: 37.8313, lng: -122.2865, label: 'Destination (Clean Approach)', aqi: 48, pm25: 14.2, instruction: 'Arrive at destination via clean northern ventilation corridor' },
        ],
      },
      {
        id: 'route_direct_polluted',
        name: 'Direct Highway Corridor (Fastest, High Pollution Exposure)',
        isSafestCleanRoute: false,
        distanceKm: 15.1,
        durationMin: 19,
        avgAqi: 138,
        peakPm25: 64.2,
        estimatedInhaledLoadUg: 43.6,
        respiratoryStressScore: 'CRITICAL',
        satelliteBypassHighlights: [
          'Passes directly through satellite-flagged PM2.5 stagnation hotspot.',
          'Traverses high-density diesel freight corridor with NO2 concentrations >48 ppb.',
          '3.1x higher respiratory toxin absorption.',
          'Risk of transient resting heart rate elevation (+4 to +8 bpm in sensitive individuals).',
        ],
        pathCoordinates: [
          { lat: 37.7879, lng: -122.4014 },
          { lat: 37.791, lng: -122.39 },
          { lat: 37.8012, lng: -122.3551 },
          { lat: 37.812, lng: -122.315 },
          { lat: 37.8044, lng: -122.2882 }, // Hotspot
          { lat: 37.819, lng: -122.284 },
          { lat: 37.8313, lng: -122.2865 },
        ],
        waypoints: [
          { lat: 37.7879, lng: -122.4014, label: 'Origin (San Francisco)', aqi: 38, pm25: 9.2, instruction: 'Depart Market St directly onto I-80 East ramp' },
          { lat: 37.8012, lng: -122.3551, label: 'Bay Bridge Central Deck', aqi: 74, pm25: 24.1, instruction: 'Merge into dense multi-lane bridge traffic' },
          { lat: 37.8044, lng: -122.2882, label: 'I-880 Industrial Confluence (HOTSPOT)', aqi: 156, pm25: 64.2, instruction: '⚠️ High diesel drayage exposure zone' },
          { lat: 37.8313, lng: -122.2865, label: 'Destination Core', aqi: 148, pm25: 58.0, instruction: 'Arrive at destination through industrial particulate plume' },
        ],
      },
      {
        id: 'route_filtered_transit',
        name: 'HEPA-Filtered Protected Rapid Transit Corridor',
        isSafestCleanRoute: false,
        distanceKm: 16.2,
        durationMin: 22,
        avgAqi: 32,
        peakPm25: 8.5,
        estimatedInhaledLoadUg: 9.4,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Subsurface transbay tube bypasses ground-level atmospheric plumes entirely.',
          'Pressurized cabin HEPA filtration removes 99.97% of airborne PM2.5 particles.',
          'Lowest possible total inhaled particulate volume for high-risk respiratory patients.',
        ],
        pathCoordinates: [
          { lat: 37.7879, lng: -122.4014 },
          { lat: 37.794, lng: -122.398 },
          { lat: 37.8072, lng: -122.3184 },
          { lat: 37.822, lng: -122.298 },
          { lat: 37.8313, lng: -122.2865 },
        ],
        waypoints: [
          { lat: 37.7879, lng: -122.4014, label: 'Montgomery St Station', aqi: 30, pm25: 6.8, instruction: 'Board filtered electric rapid transit' },
          { lat: 37.8072, lng: -122.3184, label: 'Sub-Bay Tube (Shielded)', aqi: 28, pm25: 5.4, instruction: 'Traverse 5.8 km subterranean tunnel under bay waters' },
          { lat: 37.8313, lng: -122.2865, label: 'Destination Terminal', aqi: 42, pm25: 10.1, instruction: 'Exit directly to indoor clinical complex' },
        ],
      },
    ],
  },
  {
    id: 'scenario_silicon_valley',
    title: 'San Jose Urban Core ➔ Industrial Valley Tech Corridor (Milpitas)',
    origin: { name: 'Downtown Plaza, San Jose, CA', lat: 37.3382, lng: -121.8863 },
    destination: {
      name: 'North Valley Industrial Park, Milpitas, CA',
      lat: 37.4323,
      lng: -121.8996,
      isAtmospherePolluted: true,
      currentAqi: 126,
    },
    satelliteAlertNotice:
      'Thermal boundary layer inversion detected by NOAA GOES-18 ABI sensors: Trapping vehicle emissions and microchip facility emissions (AQI 126). Elevated foothill routes bypass the basin.',
    primaryPollutant: 'PM2.5 Stagnation & Ultrafine Particulates',
    windSpeedKmh: 6,
    windDirection: 'Calm / Basin Stagnation',
    routes: [
      {
        id: 'route_foothill_clean',
        name: 'Safest Clean-Air Foothill Parkway Bypass',
        isSafestCleanRoute: true,
        distanceKm: 19.8,
        durationMin: 26,
        avgAqi: 45,
        peakPm25: 16.0,
        estimatedInhaledLoadUg: 15.2,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Elevated terrain route sits 80m above the thermal inversion layer.',
          'Piedmont greenway acts as natural vegetative particulate sink.',
          '61% lower inhaled chemical irritants.',
        ],
        pathCoordinates: [
          { lat: 37.3382, lng: -121.8863 },
          { lat: 37.355, lng: -121.86 },
          { lat: 37.3852, lng: -121.8312 },
          { lat: 37.415, lng: -121.855 },
          { lat: 37.4323, lng: -121.8996 },
        ],
        waypoints: [
          { lat: 37.3382, lng: -121.8863, label: 'San Jose Origin', aqi: 42, pm25: 12.0, instruction: 'Head east onto Alum Rock toward foothill ridges' },
          { lat: 37.3852, lng: -121.8312, label: 'Foothill Elevated Parkway', aqi: 38, pm25: 10.4, instruction: 'Travel 80m above stagnant inversion ceiling' },
          { lat: 37.4323, lng: -121.8996, label: 'Destination Entry', aqi: 52, pm25: 16.0, instruction: 'Descend through ventilated ridge into destination' },
        ],
      },
      {
        id: 'route_interstate_congested',
        name: 'Direct I-880 Expressway (Traverses Inversion Basin)',
        isSafestCleanRoute: false,
        distanceKm: 14.5,
        durationMin: 18,
        avgAqi: 124,
        peakPm25: 48.0,
        estimatedInhaledLoadUg: 39.0,
        respiratoryStressScore: 'HIGH',
        satelliteBypassHighlights: [
          'Traverses stagnant vehicle pollution pocket with low atmospheric dispersal.',
          'Frequent congestion compounds idling emissions exposure.',
        ],
        pathCoordinates: [
          { lat: 37.3382, lng: -121.8863 },
          { lat: 37.365, lng: -121.888 },
          { lat: 37.3912, lng: -121.8904 },
          { lat: 37.412, lng: -121.895 },
          { lat: 37.4323, lng: -121.8996 },
        ],
        waypoints: [
          { lat: 37.3382, lng: -121.8863, label: 'San Jose Origin', aqi: 42, pm25: 12.0, instruction: 'Join I-880 Northbound' },
          { lat: 37.3912, lng: -121.8904, label: 'Expressway Inversion Pocket', aqi: 130, pm25: 52.1, instruction: '⚠️ Inversion trap: heavy PM2.5 vehicle accumulation' },
          { lat: 37.4323, lng: -121.8996, label: 'Destination', aqi: 126, pm25: 48.0, instruction: 'Arrive at destination' },
        ],
      },
    ],
  },
  {
    id: 'scenario_richmond_refinery',
    title: 'North Bay Peninsula ➔ Richmond Industrial & Petrochemical Sector',
    origin: { name: 'San Rafael Gateway, Marin County, CA', lat: 37.9735, lng: -122.5311 },
    destination: {
      name: 'Richmond Industrial Basin, Contra Costa, CA',
      lat: 37.9358,
      lng: -122.3683,
      isAtmospherePolluted: true,
      currentAqi: 164,
    },
    satelliteAlertNotice:
      'MetOp-C IASI & Sentinel-5P report elevated SO2 and volatile flare emissions (AQI 164 — Hazardous for Sensitive Groups). Coastal ridge route bypasses flare trajectory.',
    primaryPollutant: 'Sulfur Dioxide (SO2) & Industrial Particulates',
    windSpeedKmh: 12,
    windDirection: 'WNW (290°)',
    routes: [
      {
        id: 'route_richmond_ridge_clean',
        name: 'Safest Point Molate Coastal Ridge Bypass',
        isSafestCleanRoute: true,
        distanceKm: 21.2,
        durationMin: 27,
        avgAqi: 48,
        peakPm25: 18.2,
        estimatedInhaledLoadUg: 16.4,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Shielded by coastal ridge topographical barrier against petrochemical flare drift.',
          'Fresh oceanic airflow continuously sweeps route clean.',
          '73.5% reduction in volatile sulfur absorption.',
        ],
        pathCoordinates: [
          { lat: 37.9735, lng: -122.5311 },
          { lat: 37.95, lng: -122.48 },
          { lat: 37.945, lng: -122.43 },
          { lat: 37.955, lng: -122.39 },
          { lat: 37.9358, lng: -122.3683 },
        ],
        waypoints: [
          { lat: 37.9735, lng: -122.5311, label: 'San Rafael Point', aqi: 35, pm25: 7.8, instruction: 'Cross Richmond-San Rafael Bridge via upper marine span' },
          { lat: 37.955, lng: -122.39, label: 'Point Molate Upwind Ridge', aqi: 44, pm25: 14.1, instruction: 'Follow elevated coastal ridge keeping upwind of facility' },
          { lat: 37.9358, lng: -122.3683, label: 'Industrial Complex Entry', aqi: 56, pm25: 18.2, instruction: 'Enter via clean western perimeter gate' },
        ],
      },
      {
        id: 'route_richmond_direct',
        name: 'Direct Canal Expressway (Direct Plume Path)',
        isSafestCleanRoute: false,
        distanceKm: 16.8,
        durationMin: 20,
        avgAqi: 158,
        peakPm25: 72.8,
        estimatedInhaledLoadUg: 61.8,
        respiratoryStressScore: 'CRITICAL',
        satelliteBypassHighlights: [
          'Direct exposure to industrial flare downwind plume trajectory.',
          'High concentration of toxic SO2 and fine particulates.',
        ],
        pathCoordinates: [
          { lat: 37.9735, lng: -122.5311 },
          { lat: 37.942, lng: -122.46 },
          { lat: 37.9358, lng: -122.3683 },
        ],
        waypoints: [
          { lat: 37.9735, lng: -122.5311, label: 'San Rafael Point', aqi: 35, pm25: 7.8, instruction: 'Cross bridge and take direct canal exit' },
          { lat: 37.9358, lng: -122.3683, label: 'Refinery Canal Plume (HOTSPOT)', aqi: 164, pm25: 72.8, instruction: '⚠️ High sulfur dioxide downwind plume' },
        ],
      },
    ],
  },
];

export class SatelliteRoutingService {
  public static getSatelliteConstellation(): SatelliteSignal[] {
    return activeSatelliteConstellation;
  }

  public static getPollutionHotspots(): PollutionHotspot[] {
    return detectedPollutionHotspots;
  }

  public static getRouteScenarios(): RouteScenario[] {
    return defaultRouteScenarios;
  }

  public static calculateInhalationReduction(cleanRoute: CleanRouteComparison, pollutedRoute: CleanRouteComparison): number {
    if (pollutedRoute.estimatedInhaledLoadUg <= 0) return 0;
    const diff = pollutedRoute.estimatedInhaledLoadUg - cleanRoute.estimatedInhaledLoadUg;
    return Math.round((diff / pollutedRoute.estimatedInhaledLoadUg) * 100);
  }

  /**
   * Biometric Inhaled Particulate Dosimeter
   * Computes the exact mass of PM2.5 inhaled during travel
   * Formula: Dose (µg) = Duration (min) × Minute Ventilation (L/min) × (1 m³ / 1000 L) × Concentration (µg/m³) × Infiltration Factor
   */
  public static calculateBiometricDose(
    durationMin: number,
    avgPm25: number,
    mode: 'DRIVING' | 'CYCLING' | 'WALKING',
    heartRateBpm: number = 72
  ): number {
    // Minute ventilation (L/min) based on activity and heart rate
    let minuteVentilationLpm = 8.5; // at rest
    let infiltrationFactor = 1.0; // open air

    if (mode === 'DRIVING') {
      minuteVentilationLpm = 8.0 + (heartRateBpm > 85 ? (heartRateBpm - 85) * 0.1 : 0);
      infiltrationFactor = 0.65; // vehicle cabin filter attenuation
    } else if (mode === 'WALKING') {
      minuteVentilationLpm = 16.0 + (heartRateBpm > 90 ? (heartRateBpm - 90) * 0.25 : 0);
      infiltrationFactor = 1.0;
    } else if (mode === 'CYCLING') {
      minuteVentilationLpm = 28.0 + (heartRateBpm > 120 ? (heartRateBpm - 120) * 0.35 : 0);
      infiltrationFactor = 1.0;
    }

    const cubicMetersBreathed = (durationMin * minuteVentilationLpm) / 1000;
    const doseUg = cubicMetersBreathed * avgPm25 * infiltrationFactor;
    return Number(doseUg.toFixed(1));
  }
}
