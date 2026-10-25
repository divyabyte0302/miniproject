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
        id: 'route_salem_polluted',
        name: 'Direct NH-44 Highway Bypass (Fastest, High Industrial Exposure)',
        isSafestCleanRoute: false,
        distanceKm: 18.2,
        durationMin: 24,
        avgAqi: 138,
        peakPm25: 68.4,
        estimatedInhaledLoadUg: 48.2,
        respiratoryStressScore: 'CRITICAL',
        satelliteBypassHighlights: [
          'Passes directly through industrial stagnation zone.',
          'Traverses freight truck bypass with NO2 >49 ppb.',
          '3.4x higher particulate toxin absorption.',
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
        id: 'route_metro_direct',
        name: 'Direct Commercial Ring Road (Fastest, High Traffic Stagnation)',
        isSafestCleanRoute: false,
        distanceKm: 11.5,
        durationMin: 22,
        avgAqi: 128,
        peakPm25: 54.0,
        estimatedInhaledLoadUg: 39.8,
        respiratoryStressScore: 'HIGH',
        satelliteBypassHighlights: [
          'Traverses main congested ring road.',
          'High stop-and-go exhaust accumulation.',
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
    originLng?: number
  ): RouteScenario => {
    let hash = 0;
    const combined = (originName || '') + destName;
    for (let i = 0; i < combined.length; i++) {
      hash = (hash << 5) - hash + combined.charCodeAt(i);
      hash |= 0;
    }

    const oLat = originLat !== undefined ? originLat : 11.6558;
    const oLng = originLng !== undefined ? originLng : 78.1381;
    const oName = originName?.trim() || 'Origin Location';
    const dName = destName?.trim() || 'Destination Location';

    const latOffset = (Math.abs(hash % 100) - 50) * 0.0018 + 0.05;
    const lngOffset = (Math.abs((hash / 7) % 100) - 50) * 0.0018 + 0.05;
    const destLat = oLat + latOffset;
    const destLng = oLng + lngOffset;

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
          estimatedInhaledLoadUg: 12.5,
          respiratoryStressScore: 'LOW',
          satelliteBypassHighlights: [
            `Diverts transit 3.4 km upwind of heavy urban stagnation between ${oName} and ${dName}.`,
            'Utilizes green canopy ventilation corridors with high oxygenation.',
            'Reduces cumulative particulate inhalation by >70% compared to direct transit.',
            'Protects cardiovascular baseline and preserves HRV stability.',
          ],
          pathCoordinates: [
            { lat: oLat, lng: oLng },
            { lat: oLat + (destLat - oLat) * 0.3, lng: oLng + (destLng - oLng) * 0.35 + 0.01 },
            { lat: oLat + (destLat - oLat) * 0.7, lng: oLng + (destLng - oLng) * 0.7 + 0.015 },
            { lat: destLat, lng: destLng },
          ],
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
          id: `${scenarioId}_polluted`,
          name: `Direct Arterial Corridor from ${oName} to ${dName} (Fastest, High Exposure)`,
          isSafestCleanRoute: false,
          distanceKm: Number((11.2 + (Math.abs(hash) % 6)).toFixed(1)),
          durationMin: 18 + (Math.abs(hash) % 8),
          avgAqi: baseAqi,
          peakPm25: pm25Val,
          estimatedInhaledLoadUg: Number((pm25Val * 1.8).toFixed(1)),
          respiratoryStressScore: baseAqi > 140 ? 'CRITICAL' : 'HIGH',
          satelliteBypassHighlights: [
            'Traverses direct highway traffic congestion and low-lying atmospheric basin.',
            `Exposes commuters to elevated PM2.5 (${pm25Val} µg/m³) and NO2 plumes.`,
            '3.1x higher respiratory particulate absorption.',
            'May trigger respiratory stress in sensitive individuals.',
          ],
          pathCoordinates: [
            { lat: oLat, lng: oLng },
            { lat: oLat + (destLat - oLat) * 0.33, lng: oLng + (destLng - oLng) * 0.33 },
            { lat: oLat + (destLat - oLat) * 0.67, lng: oLng + (destLng - oLng) * 0.67 },
            { lat: destLat, lng: destLng },
          ],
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
              instruction: `⚠️ Heavy traffic queue and diesel exhaust stagnation outside ${oName}`,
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

