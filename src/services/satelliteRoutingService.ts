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
    id: 'hotspot_salem_steel',
    name: 'Salem Steel Plant Industrial Perimeter',
    lat: 11.6858,
    lng: 78.1181,
    radiusMeters: 4200,
    aqi: 158,
    pm25: 68.4,
    no2: 49.2,
    severity: 'CRITICAL',
    satelliteDetectedCause: 'Industrial combustion and heavy metallurgical particulate emissions.',
    satelliteConfidence: 97.2,
  },
  {
    id: 'hotspot_nh44_bypass',
    name: 'NH-44 Heavy Freight & Diesel Transit Bypass',
    lat: 11.6420,
    lng: 78.1610,
    radiusMeters: 5500,
    aqi: 142,
    pm25: 58.6,
    no2: 44.1,
    severity: 'CRITICAL',
    satelliteDetectedCause: 'High-density commercial truck exhaust stagnation during morning thermal inversion.',
    satelliteConfidence: 94.8,
  },
  {
    id: 'hotspot_junction_market',
    name: 'Salem Junction Commercial Market Basin',
    lat: 11.6558,
    lng: 78.1381,
    radiusMeters: 2800,
    aqi: 112,
    pm25: 41.2,
    no2: 36.5,
    severity: 'ELEVATED',
    satelliteDetectedCause: 'Stop-and-go auto rickshaw and diesel transit vehicle congestion.',
    satelliteConfidence: 92.1,
  },
];

export const defaultRouteScenarios: RouteScenario[] = [
  {
    id: 'scenario_salem_yercaud',
    title: 'Salem Junction ➔ Shevaroy Hills Clean Air Sanctuary (Yercaud Foothills)',
    origin: { name: 'Salem Junction Railway Station, Salem, TN', lat: 11.6558, lng: 78.1381 },
    destination: {
      name: 'Yercaud Foothills Health Sanctuary, Salem, TN',
      lat: 11.7766,
      lng: 78.2078,
      isAtmospherePolluted: true,
      currentAqi: 142,
    },
    satelliteAlertNotice:
      'Sentinel-5P and MODIS satellite signals have detected an industrial particulate plume (AQI 142 — Unhealthy for Sensitive Groups) over the direct NH-44 highway bypass near Salem.',
    primaryPollutant: 'PM2.5 & Tropospheric NO2 (Industrial & Diesel Exhaust)',
    windSpeedKmh: 12,
    windDirection: 'NE (45°)',
    routes: [
      {
        id: 'route_clean_satellite',
        name: 'Safest Satellite Clean-Air Route (Shevaroy Hills Green Contour Bypass)',
        isSafestCleanRoute: true,
        distanceKm: 22.5,
        durationMin: 32,
        avgAqi: 34,
        peakPm25: 11.4,
        estimatedInhaledLoadUg: 10.2,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Diverts traffic 4.1 km upwind of the Salem Steel Plant industrial particulate plume.',
          'Maximizes transit through the Shevaroy Hills pristine forest ventilation corridor.',
          'Reduces cumulative particulate inhalation by 74.5% compared to the direct highway route.',
          'Protects cardiovascular baseline; maintains optimal parasympathetic heart rate variability.',
        ],
        pathCoordinates: [
          { lat: 11.6558, lng: 78.1381 },
          { lat: 11.6720, lng: 78.1480 },
          { lat: 11.6980, lng: 78.1620 },
          { lat: 11.7240, lng: 78.1780 },
          { lat: 11.7510, lng: 78.1920 },
          { lat: 11.7766, lng: 78.2078 },
        ],
        waypoints: [
          { lat: 11.6558, lng: 78.1381, label: 'Origin (Salem Junction)', aqi: 45, pm25: 12.0, instruction: 'Depart station heading north towards Green Forest Bypass' },
          { lat: 11.6980, lng: 78.1620, label: 'Shevaroy Foothills Ascent', aqi: 32, pm25: 9.2, instruction: 'Ascend through mountain forest clean air corridor (NE 12 km/h breeze)' },
          { lat: 11.7510, lng: 78.1920, label: 'Pine Ridge Observatory Buffer', aqi: 28, pm25: 7.5, instruction: 'Bypass industrial plumes along high-altitude ridge' },
          { lat: 11.7766, lng: 78.2078, label: 'Destination (Clean Air Sanctuary)', aqi: 30, pm25: 8.1, instruction: 'Arrive at destination via pristine forest ventilation path' },
        ],
      },
      {
        id: 'route_direct_polluted',
        name: 'Direct NH-44 Highway Bypass (Fastest, High Industrial Exposure)',
        isSafestCleanRoute: false,
        distanceKm: 18.2,
        durationMin: 24,
        avgAqi: 138,
        peakPm25: 68.4,
        estimatedInhaledLoadUg: 48.2,
        respiratoryStressScore: 'CRITICAL',
        satelliteBypassHighlights: [
          'Passes directly through satellite-flagged Salem Steel Plant stagnation zone.',
          'Traverses high-density freight truck bypass with NO2 concentrations >49 ppb.',
          '3.4x higher respiratory particulate toxin absorption.',
          'Risk of transient heart rate elevation in sensitive individuals.',
        ],
        pathCoordinates: [
          { lat: 11.6558, lng: 78.1381 },
          { lat: 11.6420, lng: 78.1610 }, // Hotspot
          { lat: 11.6858, lng: 78.1181 }, // Steel Plant
          { lat: 11.7320, lng: 78.1650 },
          { lat: 11.7766, lng: 78.2078 },
        ],
        waypoints: [
          { lat: 11.6558, lng: 78.1381, label: 'Origin (Salem Junction)', aqi: 45, pm25: 12.0, instruction: 'Depart station onto NH-44 highway arterial' },
          { lat: 11.6420, lng: 78.1610, label: 'NH-44 Freight Bypass (HOTSPOT)', aqi: 142, pm25: 58.6, instruction: '⚠️ Heavy diesel truck queue congestion' },
          { lat: 11.6858, lng: 78.1181, label: 'Salem Steel Plant Perimeter (HOTSPOT)', aqi: 158, pm25: 68.4, instruction: '⚠️ Heavy industrial metallurgical particulate zone' },
          { lat: 11.7766, lng: 78.2078, label: 'Destination Core', aqi: 135, pm25: 52.0, instruction: 'Arrive at destination through industrial haze corridor' },
        ],
      },
    ],
  },
];

export const SatelliteRoutingService = {
  getRouteScenarios: () => defaultRouteScenarios,
  getSatelliteConstellation: () => activeSatelliteConstellation,
  getPollutionHotspots: () => detectedPollutionHotspots,
  calculateInhalationReduction: (route1: CleanRouteComparison, route2: CleanRouteComparison) => {
    const diff = route2.estimatedInhaledLoadUg - route1.estimatedInhaledLoadUg;
    return Math.round((diff / route2.estimatedInhaledLoadUg) * 100);
  },
  calculateBiometricDose: (durationMin: number, peakPm25: number, mode: string, breathingRateFactor: number) => {
    const multiplier = mode === 'WALKING' ? 1.4 : mode === 'CYCLING' ? 1.8 : 1.0;
    return Number((durationMin * peakPm25 * 0.05 * multiplier * (breathingRateFactor / 100)).toFixed(1));
  },
  generateCustomScenario: (destName: string): RouteScenario => {
    let hash = 0;
    for (let i = 0; i < destName.length; i++) {
      hash = (hash << 5) - hash + destName.charCodeAt(i);
      hash |= 0;
    }
    const latOffset = (Math.abs(hash % 100) - 50) * 0.0015 + 0.08;
    const lngOffset = (Math.abs((hash / 7) % 100) - 50) * 0.0015 + 0.06;
    const destLat = 11.6643 + latOffset;
    const destLng = 78.1460 + lngOffset;

    const baseAqi = 110 + (Math.abs(hash) % 65);
    const pm25Val = Number((baseAqi * 0.42).toFixed(1));

    const scenarioId = `scenario_custom_${Date.now()}`;
    return {
      id: scenarioId,
      title: `Salem Junction ➔ ${destName} (Custom Atmosphere Prediction)`,
      origin: { name: 'Salem Junction Railway Station, Salem, TN', lat: 11.6558, lng: 78.1381 },
      destination: {
        name: destName,
        lat: destLat,
        lng: destLng,
        isAtmospherePolluted: baseAqi > 100,
        currentAqi: baseAqi,
      },
      satelliteAlertNotice: `Sentinel-5P TROPOMI & MODIS satellite observation flags elevated particulate dispersion (AQI ${baseAqi} - Unhealthy for Sensitive Groups) along the direct corridor to ${destName}.`,
      primaryPollutant: 'PM2.5, Tropospheric NO2 & Vehicular Exhaust Stagnation',
      windSpeedKmh: 10 + (Math.abs(hash) % 12),
      windDirection: ['NE (45°)', 'NNE (30°)', 'ENE (67°)', 'NW (315°)'][Math.abs(hash) % 4],
      routes: [
        {
          id: `${scenarioId}_clean`,
          name: `Safest Clean-Air Bypass to ${destName} (Upwind Green Contour)`,
          isSafestCleanRoute: true,
          distanceKm: Number((14.5 + (Math.abs(hash) % 8)).toFixed(1)),
          durationMin: 26 + (Math.abs(hash) % 12),
          avgAqi: 36,
          peakPm25: 12.2,
          estimatedInhaledLoadUg: 14.5,
          respiratoryStressScore: 'LOW',
          satelliteBypassHighlights: [
            `Diverts traffic 3.2 km upwind of the thermal stagnation zone toward ${destName}.`,
            'Utilizes high-altitude forest ventilation corridors with fresh mountain breezes.',
            'Reduces cumulative particulate inhalation by over 70% compared to direct transit.',
            'Protects cardiovascular baseline and preserves optimal autonomic heart rate variability.',
          ],
          pathCoordinates: [
            { lat: 11.6558, lng: 78.1381 },
            { lat: 11.6720, lng: 78.1520 },
            { lat: 11.6980, lng: 78.1750 },
            { lat: destLat - 0.015, lng: destLng - 0.012 },
            { lat: destLat, lng: destLng },
          ],
          waypoints: [
            { lat: 11.6558, lng: 78.1381, label: 'Origin (Salem Junction)', aqi: 42, pm25: 11.0, instruction: 'Depart station north via Green Contour Arterial' },
            { lat: 11.6980, lng: 78.1750, label: 'Upwind Ridge Sanctuary', aqi: 31, pm25: 9.0, instruction: 'Bypass traffic stagnation zone along ridge corridor' },
            { lat: destLat, lng: destLng, label: `Destination (${destName})`, aqi: 35, pm25: 10.2, instruction: `Arrive safely at ${destName} with minimal particulate exposure` },
          ],
        },
        {
          id: `${scenarioId}_polluted`,
          name: `Direct Arterial Transit to ${destName} (Fastest, High Particulate Exposure)`,
          isSafestCleanRoute: false,
          distanceKm: Number((11.2 + (Math.abs(hash) % 6)).toFixed(1)),
          durationMin: 18 + (Math.abs(hash) % 8),
          avgAqi: baseAqi,
          peakPm25: pm25Val,
          estimatedInhaledLoadUg: pm25Val * 1.8,
          respiratoryStressScore: baseAqi > 140 ? 'CRITICAL' : 'HIGH',
          satelliteBypassHighlights: [
            'Traverses direct urban traffic congestion and low-lying atmospheric basin.',
            `Exposes commuters to elevated PM2.5 (${pm25Val} µg/m³) and NO2 plumes.`,
            '3.1x higher respiratory toxin absorption.',
            'May trigger transient respiratory discomfort or elevated heart rate in sensitive groups.',
          ],
          pathCoordinates: [
            { lat: 11.6558, lng: 78.1381 },
            { lat: 11.6590, lng: 78.1420 },
            { lat: destLat, lng: destLng },
          ],
          waypoints: [
            { lat: 11.6558, lng: 78.1381, label: 'Origin (Salem Junction)', aqi: 42, pm25: 11.0, instruction: 'Depart station onto direct transit corridor' },
            { lat: 11.6590, lng: 78.1420, label: 'Urban Traffic Stagnation Basin (HOTSPOT)', aqi: baseAqi, pm25: pm25Val, instruction: '⚠️ Heavy diesel and auto-rickshaw emissions' },
            { lat: destLat, lng: destLng, label: `Destination (${destName})`, aqi: baseAqi - 10, pm25: pm25Val * 0.9, instruction: `Arrive at ${destName} through polluted haze corridor` },
          ],
        },
      ],
    };
  }

};

