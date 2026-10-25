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
  avgNoiseDb: number; // e.g. 42 dB vs 78 dB
  elevationGainM: number; // e.g. 25m vs 220m
  maxInclinePct: number; // e.g. 1.8% vs 9.2%
  dustIndex: 'LOW' | 'MODERATE' | 'HIGH';
  trafficFlow: 'CLEAR' | 'MODERATE' | 'HEAVY';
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
    title: 'Salem Junction ➔ Shevaroy Hills Clean Air Sanctuary',
    origin: { name: 'Salem Junction Station, TN', lat: 11.6558, lng: 78.1381 },
    destination: {
      name: 'Shevaroy Hills Health Sanctuary, TN',
      lat: 11.7766,
      lng: 78.2078,
      isAtmospherePolluted: true,
      currentAqi: 142,
    },
    satelliteAlertNotice:
      'Sentinel-5P and MODIS satellite signals detected an industrial particulate plume (AQI 142) over the direct highway corridor.',
    primaryPollutant: 'PM2.5 & Tropospheric NO2 (Industrial & Heavy Diesel)',
    windSpeedKmh: 12,
    windDirection: 'NE (45°)',
    routes: [
      {
        id: 'route_salem_clean',
        name: 'Safest Clean-Air Bypass (Shevaroy Hills Green Contour)',
        isSafestCleanRoute: true,
        distanceKm: 22.5,
        durationMin: 32,
        avgAqi: 34,
        peakPm25: 11.4,
        avgNoiseDb: 45,
        elevationGainM: 52,
        maxInclinePct: 3.2,
        dustIndex: 'LOW',
        trafficFlow: 'CLEAR',
        estimatedInhaledLoadUg: 10.2,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Diverts traffic 4.1 km upwind of industrial particulate plume.',
          'Maximizes transit through pristine forest ventilation corridor.',
          'Reduces cumulative particulate inhalation by 74.5%.',
          'Protects cardiovascular baseline and HRV stability.',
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
          { lat: 11.7766, lng: 78.2078, label: 'Destination (Shevaroy Sanctuary)', aqi: 30, pm25: 8.1, instruction: 'Arrive via pristine forest ventilation path' },
        ],
      },
      {
        id: 'route_salem_quiet_flat',
        name: 'Quiet Valley Flat Contour (Minimal Noise & Low Incline)',
        isSafestCleanRoute: false,
        distanceKm: 20.8,
        durationMin: 30,
        avgAqi: 38,
        peakPm25: 12.6,
        avgNoiseDb: 40,
        elevationGainM: 24,
        maxInclinePct: 1.6,
        dustIndex: 'LOW',
        trafficFlow: 'CLEAR',
        estimatedInhaledLoadUg: 11.4,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Ultra-gentle 1.6% slope gradient: eliminates physical/cardiac strain for cyclists and walkers.',
          'Acoustic buffer reduces ambient decibels to quiet <41 dB.',
          'Completely avoids heavy highway dust and freight queues.',
        ],
        pathCoordinates: [
          { lat: 11.6558, lng: 78.1381 },
          { lat: 11.6800, lng: 78.1550 },
          { lat: 11.7100, lng: 78.1820 },
          { lat: 11.7450, lng: 78.1980 },
          { lat: 11.7766, lng: 78.2078 },
        ],
        waypoints: [
          { lat: 11.6558, lng: 78.1381, label: 'Origin (Salem Junction)', aqi: 45, pm25: 12.0, instruction: 'Depart station towards East Valley Parkway' },
          { lat: 11.6800, lng: 78.1550, label: 'Quiet Residential Green Belt', aqi: 36, pm25: 10.8, instruction: 'Flat smooth pavement with shaded canopy' },
          { lat: 11.7450, lng: 78.1980, label: 'Valley Creek Parkway', aqi: 33, pm25: 9.8, instruction: 'Low-noise acoustic buffer zone' },
          { lat: 11.7766, lng: 78.2078, label: 'Destination (Shevaroy Sanctuary)', aqi: 30, pm25: 8.1, instruction: 'Arrive safely at sanctuary gate' },
        ],
      },
      {
        id: 'route_salem_polluted',
        name: 'Direct NH-44 Highway Bypass (Fastest, High Industrial Exposure)',
        isSafestCleanRoute: false,
        distanceKm: 18.2,
        durationMin: 24,
        avgAqi: 138,
        peakPm25: 68.4,
        avgNoiseDb: 79,
        elevationGainM: 115,
        maxInclinePct: 7.4,
        dustIndex: 'HIGH',
        trafficFlow: 'HEAVY',
        estimatedInhaledLoadUg: 48.2,
        respiratoryStressScore: 'CRITICAL',
        satelliteBypassHighlights: [
          'Passes directly through industrial stagnation zone.',
          'Traverses freight truck bypass with NO2 >49 ppb and loud 79 dB noise.',
          '3.4x higher particulate toxin absorption.',
          'Steep overpass inclines (7.4%) increase physical strain.',
        ],
        pathCoordinates: [
          { lat: 11.6558, lng: 78.1381 },
          { lat: 11.6420, lng: 78.1610 },
          { lat: 11.6858, lng: 78.1181 },
          { lat: 11.7320, lng: 78.1650 },
          { lat: 11.7766, lng: 78.2078 },
        ],
        waypoints: [
          { lat: 11.6558, lng: 78.1381, label: 'Origin (Salem Junction)', aqi: 45, pm25: 12.0, instruction: 'Depart station onto highway arterial' },
          { lat: 11.6420, lng: 78.1610, label: 'NH-44 Freight Bypass (HOTSPOT)', aqi: 142, pm25: 58.6, instruction: '⚠️ Heavy diesel truck queue congestion' },
          { lat: 11.6858, lng: 78.1181, label: 'Steel Plant Industrial Perimeter (HOTSPOT)', aqi: 158, pm25: 68.4, instruction: '⚠️ Metallurgical particulate plume zone' },
          { lat: 11.7766, lng: 78.2078, label: 'Destination Core (Shevaroy Sanctuary)', aqi: 135, pm25: 52.0, instruction: 'Arrive through industrial haze corridor' },
        ],
      },
    ],
  },
  {
    id: 'scenario_metropolis_park',
    title: 'Central City Hub ➔ Eco Botanical Reserve',
    origin: { name: 'Central Metro Terminal', lat: 12.9716, lng: 77.5946 },
    destination: {
      name: 'Eco Botanical Reserve',
      lat: 13.0350,
      lng: 77.6400,
      isAtmospherePolluted: true,
      currentAqi: 128,
    },
    satelliteAlertNotice:
      'Copernicus TROPOMI imagery shows vehicular exhaust stagnation and nitrogen dioxide concentration over central urban avenues.',
    primaryPollutant: 'NO2 & Fine Road Dust (PM2.5)',
    windSpeedKmh: 15,
    windDirection: 'E (90°)',
    routes: [
      {
        id: 'route_metro_clean',
        name: 'Safest Upwind Parkland Bypass',
        isSafestCleanRoute: true,
        distanceKm: 14.8,
        durationMin: 28,
        avgAqi: 38,
        peakPm25: 12.8,
        avgNoiseDb: 43,
        elevationGainM: 32,
        maxInclinePct: 2.2,
        dustIndex: 'LOW',
        trafficFlow: 'CLEAR',
        estimatedInhaledLoadUg: 11.5,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Routes 2.8 km east of central arterial traffic jams.',
          'Passes through lake buffer zone with clean oxygenated air.',
          '68% reduction in inhaled particulate load.',
        ],
        pathCoordinates: [
          { lat: 12.9716, lng: 77.5946 },
          { lat: 12.9900, lng: 77.6150 },
          { lat: 13.0150, lng: 77.6300 },
          { lat: 13.0350, lng: 77.6400 },
        ],
        waypoints: [
          { lat: 12.9716, lng: 77.5946, label: 'Origin (Central Metro Terminal)', aqi: 48, pm25: 14.2, instruction: 'Depart terminal via eastern parkway exit' },
          { lat: 12.9900, lng: 77.6150, label: 'Lakeside Green Buffer Corridor', aqi: 35, pm25: 10.1, instruction: 'Drive alongside lake breeze ventilation zone' },
          { lat: 13.0150, lng: 77.6300, label: 'Botanical Outer Perimeter', aqi: 30, pm25: 8.5, instruction: 'Approach reserve clear of urban congestion' },
          { lat: 13.0350, lng: 77.6400, label: 'Destination (Eco Botanical Reserve)', aqi: 32, pm25: 9.0, instruction: 'Arrive at Eco Sanctuary gate' },
        ],
      },
      {
        id: 'route_metro_quiet_flat',
        name: 'Quiet Botanical Lake Esplanade (Minimal Noise & Zero Incline)',
        isSafestCleanRoute: false,
        distanceKm: 13.9,
        durationMin: 26,
        avgAqi: 40,
        peakPm25: 13.2,
        avgNoiseDb: 38,
        elevationGainM: 16,
        maxInclinePct: 1.3,
        dustIndex: 'LOW',
        trafficFlow: 'CLEAR',
        estimatedInhaledLoadUg: 12.1,
        respiratoryStressScore: 'LOW',
        satelliteBypassHighlights: [
          'Completely flat (1.3% grade): ideal for low-strain walking or cycling.',
          'Lowest urban acoustic footprint (<39 dB).',
        ],
        pathCoordinates: [
          { lat: 12.9716, lng: 77.5946 },
          { lat: 12.9850, lng: 77.6200 },
          { lat: 13.0200, lng: 77.6350 },
          { lat: 13.0350, lng: 77.6400 },
        ],
        waypoints: [
          { lat: 12.9716, lng: 77.5946, label: 'Origin (Central Metro Terminal)', aqi: 48, pm25: 14.2, instruction: 'Depart onto Esplanade promenade' },
          { lat: 12.9850, lng: 77.6200, label: 'Quiet Lake Esplanade', aqi: 36, pm25: 10.5, instruction: 'Zero incline tree-lined pathway' },
          { lat: 13.0350, lng: 77.6400, label: 'Destination (Eco Botanical Reserve)', aqi: 32, pm25: 9.0, instruction: 'Arrive at reserve gate' },
        ],
      },
      {
        id: 'route_metro_direct',
        name: 'Direct Commercial Ring Road (Fastest, High Traffic Stagnation)',
        isSafestCleanRoute: false,
        distanceKm: 11.5,
        durationMin: 22,
        avgAqi: 128,
        peakPm25: 54.0,
        avgNoiseDb: 77,
        elevationGainM: 85,
        maxInclinePct: 6.8,
        dustIndex: 'HIGH',
        trafficFlow: 'HEAVY',
        estimatedInhaledLoadUg: 39.8,
        respiratoryStressScore: 'HIGH',
        satelliteBypassHighlights: [
          'Traverses main congested ring road with heavy bus and truck exhaust.',
          'High stop-and-go exhaust accumulation and loud 77 dB noise.',
          'Overpass flyovers create repeated 6.8% inclines.',
        ],
        pathCoordinates: [
          { lat: 12.9716, lng: 77.5946 },
          { lat: 13.0000, lng: 77.6100 },
          { lat: 13.0350, lng: 77.6400 },
        ],
        waypoints: [
          { lat: 12.9716, lng: 77.5946, label: 'Origin (Central Metro Terminal)', aqi: 48, pm25: 14.2, instruction: 'Depart terminal onto busy Ring Road' },
          { lat: 13.0000, lng: 77.6100, label: 'Commercial Ring Junction (HOTSPOT)', aqi: 128, pm25: 54.0, instruction: '⚠️ Heavy diesel bus traffic queue' },
          { lat: 13.0350, lng: 77.6400, label: 'Destination (Eco Botanical Reserve)', aqi: 118, pm25: 48.5, instruction: 'Arrive via polluted main arterial' },
        ],
      },
    ],
  },
];

export const locationCoordinatesMap: Record<string, { lat: number; lng: number }> = {
  'salem junction': { lat: 11.6558, lng: 78.1381 },
  'salem junction station': { lat: 11.6558, lng: 78.1381 },
  'salem': { lat: 11.6643, lng: 78.1460 },
  'namakkal': { lat: 11.2210, lng: 78.1674 },
  'namakkal, tn': { lat: 11.2210, lng: 78.1674 },
  'yercaud': { lat: 11.7766, lng: 78.2078 },
  'yercaud lake sanctuary': { lat: 11.7766, lng: 78.2078 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'chennai central': { lat: 13.0827, lng: 80.2707 },
  'bengaluru': { lat: 12.9716, lng: 77.5946 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'coimbatore': { lat: 11.0168, lng: 76.9558 },
  'madurai': { lat: 9.9252, lng: 78.1198 },
  'tiruchirappalli': { lat: 10.7905, lng: 78.7047 },
  'trichy': { lat: 10.7905, lng: 78.7047 },
  'erode': { lat: 11.3410, lng: 77.7172 },
  'dharmapuri': { lat: 12.1389, lng: 78.1568 },
  'hosur': { lat: 12.7409, lng: 77.8251 },
  'vellore': { lat: 12.9165, lng: 79.1325 },
};

export function lookupCoordinates(name: string): { lat: number; lng: number } | null {
  const clean = name.toLowerCase().trim();
  for (const [key, coords] of Object.entries(locationCoordinatesMap)) {
    if (clean.includes(key) || key.includes(clean)) {
      return coords;
    }
  }
  return null;
}

function generateCurvedPath(
  oLat: number,
  oLng: number,
  dLat: number,
  dLng: number,
  curvatureType: 'clean_upwind' | 'quiet_flat' | 'direct_polluted',
  seed: number
): { lat: number; lng: number }[] {
  const points: { lat: number; lng: number }[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = oLat + (dLat - oLat) * t;
    const lng = oLng + (dLng - oLng) * t;

    const dx = dLng - oLng;
    const dy = dLat - oLat;
    const len = Math.sqrt(dx * dx + dy * dy) || 0.0001;
    const nx = -dy / len;
    const ny = dx / len;

    let curveAmplitude = 0;
    if (curvatureType === 'clean_upwind') {
      curveAmplitude = Math.sin(t * Math.PI) * (0.035 + ((seed % 10) * 0.002));
    } else if (curvatureType === 'quiet_flat') {
      curveAmplitude = Math.sin(t * Math.PI * 1.3) * (0.018 + ((seed % 8) * 0.0015));
    } else {
      curveAmplitude = Math.sin(t * Math.PI * 2) * 0.004;
    }

    points.push({
      lat: lat + nx * curveAmplitude,
      lng: lng + ny * curveAmplitude,
    });
  }
  return points;
}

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
  generateCustomScenario: (
    destName: string,
    originName?: string,
    originLat?: number,
    originLng?: number,
    paramDestLat?: number,
    paramDestLng?: number
  ): RouteScenario => {
    let hash = 0;
    const combined = (originName || '') + destName;
    for (let i = 0; i < combined.length; i++) {
      hash = (hash << 5) - hash + combined.charCodeAt(i);
      hash |= 0;
    }

    const oName = originName?.trim() || 'Salem Junction Station';
    const dName = destName?.trim() || 'Namakkal, TN';

    const resolvedOrigin = lookupCoordinates(oName) || { lat: 11.6558, lng: 78.1381 };
    const resolvedDest = lookupCoordinates(dName) || { lat: 11.2210, lng: 78.1674 };

    const oLat = originLat !== undefined ? originLat : resolvedOrigin.lat;
    const oLng = originLng !== undefined ? originLng : resolvedOrigin.lng;
    const destLat = paramDestLat !== undefined ? paramDestLat : resolvedDest.lat;
    const destLng = paramDestLng !== undefined ? paramDestLng : resolvedDest.lng;

    const baseAqi = 110 + (Math.abs(hash) % 65);
    const pm25Val = Number((baseAqi * 0.42).toFixed(1));

    const scenarioId = `scenario_custom_${Date.now()}`;
    return {
      id: scenarioId,
      title: `${oName} ➔ ${dName} Clean Air Route`,
      origin: { name: oName, lat: oLat, lng: oLng },
      destination: {
        name: dName,
        lat: destLat,
        lng: destLng,
        isAtmospherePolluted: baseAqi > 100,
        currentAqi: baseAqi,
      },
      satelliteAlertNotice: `Sentinel-5P TROPOMI & MODIS satellite observation flags elevated particulate dispersion (AQI ${baseAqi} - Unhealthy for Sensitive Groups) along the direct transit corridor between ${oName} and ${dName}.`,
      primaryPollutant: 'PM2.5, Tropospheric NO2 & Vehicular Exhaust Stagnation',
      windSpeedKmh: 10 + (Math.abs(hash) % 12),
      windDirection: ['NE (45°)', 'NNE (30°)', 'ENE (67°)', 'NW (315°)'][Math.abs(hash) % 4],
      routes: [
        {
          id: `${scenarioId}_clean`,
          name: `Safest Clean-Air Bypass from ${oName} to ${dName}`,
          isSafestCleanRoute: true,
          distanceKm: Number((14.5 + (Math.abs(hash) % 8)).toFixed(1)),
          durationMin: 26 + (Math.abs(hash) % 12),
          avgAqi: 34,
          peakPm25: 11.2,
          avgNoiseDb: 44,
          elevationGainM: 48,
          maxInclinePct: 2.9,
          dustIndex: 'LOW',
          trafficFlow: 'CLEAR',
          estimatedInhaledLoadUg: 12.5,
          respiratoryStressScore: 'LOW',
          satelliteBypassHighlights: [
            `Diverts transit 3.4 km upwind of heavy urban stagnation between ${oName} and ${dName}.`,
            'Utilizes green canopy ventilation corridors with high oxygenation.',
            'Reduces cumulative particulate inhalation by >70% compared to direct transit.',
            'Protects cardiovascular baseline and preserves HRV stability.',
          ],
          pathCoordinates: generateCurvedPath(oLat, oLng, destLat, destLng, 'clean_upwind', Math.abs(hash)),
          waypoints: [
            {
              lat: oLat,
              lng: oLng,
              label: `Origin (${oName})`,
              aqi: 42,
              pm25: 11.0,
              instruction: `Depart from ${oName} heading towards clean upwind green bypass`,
            },
            {
              lat: oLat + (destLat - oLat) * 0.3,
              lng: oLng + (destLng - oLng) * 0.35 + 0.01,
              label: `${oName} Green Corridor Bypass`,
              aqi: 32,
              pm25: 8.8,
              instruction: `Traverse clean-air upwind corridor avoiding urban pollution basin`,
            },
            {
              lat: oLat + (destLat - oLat) * 0.7,
              lng: oLng + (destLng - oLng) * 0.7 + 0.015,
              label: `${dName} Forest Ventilation Ridge`,
              aqi: 28,
              pm25: 7.2,
              instruction: `Ascend elevated atmospheric ventilation buffer approaching ${dName}`,
            },
            {
              lat: destLat,
              lng: destLng,
              label: `Destination (${dName})`,
              aqi: 30,
              pm25: 7.8,
              instruction: `Arrive safely at ${dName} via low-emission green path`,
            },
          ],
        },
        {
          id: `${scenarioId}_quiet_flat`,
          name: `Quiet Gentle Flat Parkway (Minimal Noise & Low Incline)`,
          isSafestCleanRoute: false,
          distanceKm: Number((13.8 + (Math.abs(hash) % 7)).toFixed(1)),
          durationMin: 24 + (Math.abs(hash) % 10),
          avgAqi: 39,
          peakPm25: 12.8,
          avgNoiseDb: 39,
          elevationGainM: 20,
          maxInclinePct: 1.5,
          dustIndex: 'LOW',
          trafficFlow: 'CLEAR',
          estimatedInhaledLoadUg: 13.2,
          respiratoryStressScore: 'LOW',
          satelliteBypassHighlights: [
            'Flat 1.5% contour gradient: eliminates steep physical incline for easy walking or cycling.',
            'Acoustic buffer dampens ambient sound to tranquil <40 dB.',
            'Minimal road dust exposure along residential shaded avenues.',
          ],
          pathCoordinates: generateCurvedPath(oLat, oLng, destLat, destLng, 'quiet_flat', Math.abs(hash) + 1),
          waypoints: [
            {
              lat: oLat,
              lng: oLng,
              label: `Origin (${oName})`,
              aqi: 42,
              pm25: 11.0,
              instruction: `Depart from ${oName} onto quiet valley avenue`,
            },
            {
              lat: oLat + (destLat - oLat) * 0.4,
              lng: oLng + (destLng - oLng) * 0.3 - 0.008,
              label: `${oName} Low-Incline Parkway`,
              aqi: 35,
              pm25: 9.6,
              instruction: `Traverse flat terrain (<1.5% slope) free of traffic acoustic noise`,
            },
            {
              lat: destLat,
              lng: destLng,
              label: `Destination (${dName})`,
              aqi: 32,
              pm25: 8.5,
              instruction: `Arrive at ${dName} via smooth flat contour`,
            },
          ],
        },
        {
          id: `${scenarioId}_polluted`,
          name: `Direct Arterial Corridor from ${oName} to ${dName} (Fastest, High Exposure)`,
          isSafestCleanRoute: false,
          distanceKm: Number((11.2 + (Math.abs(hash) % 6)).toFixed(1)),
          durationMin: 18 + (Math.abs(hash) % 8),
          avgAqi: baseAqi,
          peakPm25: pm25Val,
          avgNoiseDb: 78,
          elevationGainM: 95,
          maxInclinePct: 7.2,
          dustIndex: 'HIGH',
          trafficFlow: 'HEAVY',
          estimatedInhaledLoadUg: Number((pm25Val * 1.8).toFixed(1)),
          respiratoryStressScore: baseAqi > 140 ? 'CRITICAL' : 'HIGH',
          satelliteBypassHighlights: [
            'Traverses direct highway traffic congestion and low-lying atmospheric basin.',
            `Exposes commuters to elevated PM2.5 (${pm25Val} µg/m³), high dust and NO2 plumes.`,
            '3.1x higher respiratory particulate absorption.',
            'Loud highway noise (>78 dB) and steep flyovers (7.2% incline).',
          ],
          pathCoordinates: generateCurvedPath(oLat, oLng, destLat, destLng, 'direct_polluted', Math.abs(hash) + 2),
          waypoints: [
            {
              lat: oLat,
              lng: oLng,
              label: `Origin (${oName})`,
              aqi: 45,
              pm25: 12.0,
              instruction: `Depart ${oName} onto main arterial highway`,
            },
            {
              lat: oLat + (destLat - oLat) * 0.33,
              lng: oLng + (destLng - oLng) * 0.33,
              label: `${oName} Freight Transit (HOTSPOT)`,
              aqi: baseAqi,
              pm25: pm25Val,
              instruction: `⚠️ Heavy traffic queue, road dust and diesel exhaust outside ${oName}`,
            },
            {
              lat: oLat + (destLat - oLat) * 0.67,
              lng: oLng + (destLng - oLng) * 0.67,
              label: `${dName} Highway Interchange (HOTSPOT)`,
              aqi: Math.min(220, baseAqi + 15),
              pm25: Number((pm25Val * 1.15).toFixed(1)),
              instruction: `⚠️ Industrial & vehicle particulate stagnation near ${dName}`,
            },
            {
              lat: destLat,
              lng: destLng,
              label: `Destination (${dName})`,
              aqi: baseAqi - 8,
              pm25: Number((pm25Val * 0.9).toFixed(1)),
              instruction: `Arrive at ${dName} through polluted highway transit corridor`,
            },
          ],
        },
      ],
    };
  },
};

