/**
 * Allergy Forecasting Service
 * Calculates and visualizes local pollen and allergen risk zones using current weather data
 * (temperature, humidity, wind velocity/direction, precipitation, and UV index).
 */

export type AllergenGroup = 'tree' | 'grass' | 'weed' | 'mold';
export type AllergyRiskTier = 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';

export interface AllergenCategoryDetail {
  id: AllergenGroup;
  name: string;
  scientificClass: string;
  currentRisk: AllergyRiskTier;
  riskScore: number; // 0 - 100
  grainCount: number; // grains per cubic meter
  unit: string;
  seasonStatus:
    | 'Peak Bloom'
    | 'Active Pollination'
    | 'Surging'
    | 'Moderate'
    | 'Emerging'
    | 'Declining'
    | 'Dormant';
  prominentSpecies: string[];
  weatherSensitivity: string;
  peakExposureHours: string;
  typicalSymptoms: string[];
}

export interface WeatherDataInput {
  temperatureC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  windDirection: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
  precipitationMm: number;
  uvIndex: number;
  barometricPressureHpa?: number;
  scenarioPreset?: 'clear_breezy' | 'gusty_dry' | 'rain_washout' | 'humid_thunderstorm' | 'calm_marine';
}

export interface LocalAllergenRiskZone {
  id: string;
  name: string;
  subLabel: string;
  category: 'park_arboretum' | 'grassland_prairie' | 'marsh_riparian' | 'urban_sheltered' | 'suburban_foothills';
  coordinates: {
    lat: number;
    lng: number;
  };
  relativeX: number; // percentage offset for visual radar canvas (0-100)
  relativeY: number; // percentage offset for visual radar canvas (0-100)
  distanceKm: number;
  bearingDirection: string;
  riskTier: AllergyRiskTier;
  riskScore: number; // 0 - 100
  dominantAllergen: string;
  totalGrainDensity: number; // grains / m3
  windExposureFactor: number;
  clinicalAdvisory: string;
  symptomSeverity: 'Mild' | 'Moderate' | 'Acute' | 'Severe';
  recommendedActions: string[];
}

export interface HourlyAllergyForecast {
  timeLabel: string;
  hour: number;
  temperatureC: number;
  windKmh: number;
  humidityPercent: number;
  riskScore: number;
  riskTier: AllergyRiskTier;
  dominantTrigger: string;
  optimalForOutdoorRun: boolean;
}

export interface AllergyForecastReport {
  timestamp: string;
  locationName: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  weatherSummary: WeatherDataInput;
  compositeRiskScore: number; // 0 - 100
  compositeRiskTier: AllergyRiskTier;
  primaryAllergenTrigger: string;
  weatherDriverRationale: string;
  allergenCategories: AllergenCategoryDetail[];
  localRiskZones: LocalAllergenRiskZone[];
  hourlyProgression: HourlyAllergyForecast[];
  mitigations: {
    pharmacotherapy: string[];
    respiratoryProtection: string[];
    indoorSanctuary: string[];
    safestOutdoorWindow: string;
  };
}

/**
 * Determine risk tier styling attributes
 */
export function getAllergyTierStyle(tier: AllergyRiskTier): {
  color: string;
  bg: string;
  border: string;
  badge: string;
  pulseGlow: string;
} {
  switch (tier) {
    case 'Low':
      return {
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/15',
        border: 'border-emerald-500/30',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        pulseGlow: 'shadow-emerald-500/20',
      };
    case 'Moderate':
      return {
        color: 'text-amber-400',
        bg: 'bg-amber-500/15',
        border: 'border-amber-500/30',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        pulseGlow: 'shadow-amber-500/20',
      };
    case 'High':
      return {
        color: 'text-orange-400',
        bg: 'bg-orange-500/20',
        border: 'border-orange-500/40',
        badge: 'bg-orange-500/25 text-orange-300 border-orange-500/50',
        pulseGlow: 'shadow-orange-500/30',
      };
    case 'Very High':
      return {
        color: 'text-rose-400',
        bg: 'bg-rose-500/20',
        border: 'border-rose-500/50',
        badge: 'bg-rose-500/30 text-rose-200 border-rose-500/60',
        pulseGlow: 'shadow-rose-500/40',
      };
    case 'Extreme':
      return {
        color: 'text-purple-400',
        bg: 'bg-purple-500/25',
        border: 'border-purple-500/60',
        badge: 'bg-purple-500/30 text-purple-200 border-purple-500/70',
        pulseGlow: 'shadow-purple-500/50',
      };
  }
}

/**
 * Weather Presets for instant scenario simulation
 */
export const ALLERGY_WEATHER_PRESETS: {
  id: NonNullable<WeatherDataInput['scenarioPreset']>;
  label: string;
  desc: string;
  data: WeatherDataInput;
}[] = [
  {
    id: 'clear_breezy',
    label: 'Warm & Breezy (Active Pollination)',
    desc: '22°C, 18 km/h wind, low humidity. High tree and grass pollen dispersion.',
    data: {
      temperatureC: 22.4,
      humidityPercent: 44,
      windSpeedKmh: 18.5,
      windDirection: 'NW',
      precipitationMm: 0,
      uvIndex: 6.2,
      scenarioPreset: 'clear_breezy',
    },
  },
  {
    id: 'gusty_dry',
    label: 'Dry Santa Ana / Gusty Wind Surge',
    desc: '28°C, 34 km/h gusts, 18% dry RH. Extreme pollen transport from distant ridges.',
    data: {
      temperatureC: 28.0,
      humidityPercent: 18,
      windSpeedKmh: 34.0,
      windDirection: 'NE',
      precipitationMm: 0,
      uvIndex: 8.0,
      scenarioPreset: 'gusty_dry',
    },
  },
  {
    id: 'rain_washout',
    label: 'Rain Washout Effect (Rapid Cleanse)',
    desc: '15°C, 6.5mm rain, 85% RH. Precipitation washes airborne pollen grains out of the air.',
    data: {
      temperatureC: 15.2,
      humidityPercent: 88,
      windSpeedKmh: 12.0,
      windDirection: 'SW',
      precipitationMm: 6.5,
      uvIndex: 1.5,
      scenarioPreset: 'rain_washout',
    },
  },
  {
    id: 'humid_thunderstorm',
    label: 'Thunderstorm Spore Rupture',
    desc: '24°C, 78% RH with static charge. Causes pollen grain osmotic rupture into ultrafine respirable allergen fragments.',
    data: {
      temperatureC: 24.5,
      humidityPercent: 82,
      windSpeedKmh: 26.0,
      windDirection: 'SE',
      precipitationMm: 1.2,
      uvIndex: 3.5,
      scenarioPreset: 'humid_thunderstorm',
    },
  },
  {
    id: 'calm_marine',
    label: 'Calm Pacific Marine Layer',
    desc: '17°C, 65% RH, gentle 8 km/h ocean breeze. Moderate, clean marine air buffer.',
    data: {
      temperatureC: 17.0,
      humidityPercent: 65,
      windSpeedKmh: 8.0,
      windDirection: 'W',
      precipitationMm: 0,
      uvIndex: 4.0,
      scenarioPreset: 'calm_marine',
    },
  },
];

/**
 * Biophysical Calculation Engine: Calculates Allergen and Pollen Risk Zones from Weather Parameters
 */
export function calculateAllergyForecast(
  weather: WeatherDataInput,
  baseCoords = { lat: 37.7749, lng: -122.4194 },
  locationName = 'San Francisco Metro / Bay Area, CA'
): AllergyForecastReport {
  const { temperatureC, humidityPercent, windSpeedKmh, precipitationMm, uvIndex } = weather;

  // 1. Weather biophysical coefficients
  // Temperature factor: Warmth triggers botanical anther dehiscence (pollen release)
  let tempFactor = 1.0;
  if (temperatureC < 10) tempFactor = 0.35;
  else if (temperatureC < 16) tempFactor = 0.7;
  else if (temperatureC <= 26) tempFactor = 1.0 + (temperatureC - 16) * 0.04;
  else tempFactor = 1.45; // High warmth acceleration

  // Wind factor: Wind lifts pollen into suspension and drives geographic dispersion
  const windFactor = Math.min(2.2, Math.max(0.4, 0.6 + windSpeedKmh * 0.045));

  // Humidity & Precipitation factor:
  // Rain washout effect drastically suppresses tree & grass pollen grains
  let rainWashoutFactor = 1.0;
  if (precipitationMm > 4.0) {
    rainWashoutFactor = 0.22; // Substantial cleansing
  } else if (precipitationMm > 0.5) {
    rainWashoutFactor = 0.55;
  }

  // Dryness accelerates suspension; High humidity suppresses dry pollen but triggers mold spores
  const dryAirSuspensionFactor = humidityPercent < 45 ? 1.35 : humidityPercent > 75 ? 0.75 : 1.0;
  const moldMoistureFactor = humidityPercent > 70 ? 1.6 : humidityPercent > 50 ? 1.1 : 0.65;

  // 2. Compute individual allergen categories
  // Base raw grain baseline constants
  const baseTreeGrains = 420;
  const baseGrassGrains = 180;
  const baseWeedGrains = 95;
  const baseMoldSpores = 850;

  // Tree Pollen
  const treeGrains = Math.round(
    baseTreeGrains * tempFactor * windFactor * rainWashoutFactor * dryAirSuspensionFactor
  );
  let treeScore = Math.min(100, Math.round((treeGrains / 900) * 100));
  if (precipitationMm > 4.0) treeScore = Math.min(treeScore, 25);

  // Grass Pollen
  const grassGrains = Math.round(
    baseGrassGrains * tempFactor * (windFactor * 1.1) * rainWashoutFactor * dryAirSuspensionFactor
  );
  let grassScore = Math.min(100, Math.round((grassGrains / 400) * 100));
  if (precipitationMm > 4.0) grassScore = Math.min(grassScore, 20);

  // Weed / Ragweed Pollen
  const weedGrains = Math.round(
    baseWeedGrains * (tempFactor * 0.9) * windFactor * rainWashoutFactor
  );
  const weedScore = Math.min(100, Math.round((weedGrains / 220) * 100));

  // Mold Spores (Driven by dampness and high humidity)
  const moldGrains = Math.round(baseMoldSpores * moldMoistureFactor * (tempFactor * 0.8));
  const moldScore = Math.min(100, Math.round((moldGrains / 1800) * 100));

  const scoreToTier = (s: number): AllergyRiskTier => {
    if (s <= 25) return 'Low';
    if (s <= 50) return 'Moderate';
    if (s <= 72) return 'High';
    if (s <= 88) return 'Very High';
    return 'Extreme';
  };

  const allergenCategories: AllergenCategoryDetail[] = [
    {
      id: 'tree',
      name: 'Tree Pollen',
      scientificClass: 'Betulaceae & Fagaceae (Birch, Oak, Cedar, Pine)',
      currentRisk: scoreToTier(treeScore),
      riskScore: treeScore,
      grainCount: treeGrains,
      unit: 'grains/m³',
      seasonStatus: 'Peak Bloom',
      prominentSpecies: ['Coast Live Oak (Quercus agrifolia)', 'River Birch (Betula occidentalis)', 'Monterey Pine'],
      weatherSensitivity: 'Highest during warm, dry afternoons with wind speed > 15 km/h.',
      peakExposureHours: '10:00 AM – 3:00 PM',
      typicalSymptoms: ['Allergic rhinitis', 'Ocular pruritus (itchy eyes)', 'Palatal itching', 'Sneezing bursts'],
    },
    {
      id: 'grass',
      name: 'Grass Pollen',
      scientificClass: 'Poaceae (Timothy, Ryegrass, Bermuda, Kentucky Bluegrass)',
      currentRisk: scoreToTier(grassScore),
      riskScore: grassScore,
      grainCount: grassGrains,
      unit: 'grains/m³',
      seasonStatus: 'Active Pollination',
      prominentSpecies: ['Perennial Ryegrass (Lolium perenne)', 'Orchard Grass', 'Wild Meadow Brome'],
      weatherSensitivity: 'Wind gusts sweep lightweight grass pollen across open parklands and highway corridors.',
      peakExposureHours: '12:00 PM – 5:00 PM',
      typicalSymptoms: ['Nasal congestion', 'Conjunctival hyperemia', 'Cough reflex', 'Mild wheezing'],
    },
    {
      id: 'weed',
      name: 'Weed & Ragweed',
      scientificClass: 'Asteraceae (Ambrosia, Mugwort, Plantain, Nettle)',
      currentRisk: scoreToTier(weedScore),
      riskScore: weedScore,
      grainCount: weedGrains,
      unit: 'grains/m³',
      seasonStatus: 'Emerging',
      prominentSpecies: ['Common Ragweed (Ambrosia artemisiifolia)', 'English Plantain', 'California Mugwort'],
      weatherSensitivity: 'Aggravated by thermal updrafts and dry particulate dust disturbance.',
      peakExposureHours: '9:00 AM – 1:00 PM',
      typicalSymptoms: ['Throat tickle', 'Nighttime post-nasal drip', 'Sinus pressure headache'],
    },
    {
      id: 'mold',
      name: 'Outdoor Mold Spores',
      scientificClass: 'Fungal Ascomycota (Alternaria & Cladosporium)',
      currentRisk: scoreToTier(moldScore),
      riskScore: moldScore,
      grainCount: moldGrains,
      unit: 'spores/m³',
      seasonStatus: humidityPercent > 70 ? 'Surging' : 'Moderate',
      prominentSpecies: ['Alternaria alternata', 'Cladosporium herbarum', 'Aspergillus fungal hyphae'],
      weatherSensitivity: 'Spikes in shaded damp soil, rotting mulch, and following thunderstorms.',
      peakExposureHours: 'Early evening & dawn hours',
      typicalSymptoms: ['Lower airway hyper-reactivity', 'Asthmatic cough', 'Skin dermatographia'],
    },
  ];

  // 3. Composite score calculation
  const compositeScore = Math.round(
    treeScore * 0.4 + grassScore * 0.3 + weedScore * 0.15 + moldScore * 0.15
  );
  const compositeTier = scoreToTier(compositeScore);

  // Determine dominant allergen
  let dominantTrigger = 'Tree Pollen (Oak & Birch)';
  if (grassScore > treeScore && grassScore > moldScore) {
    dominantTrigger = 'Grass Pollen (Meadow Ryegrass)';
  } else if (moldScore > treeScore && moldScore > 65) {
    dominantTrigger = 'Fungal Mold Spores (Alternaria)';
  } else if (weedScore > 75) {
    dominantTrigger = 'Ragweed & Plantain';
  }

  // 4. Weather Driver Rationale
  let rationale = '';
  if (precipitationMm > 3.0) {
    rationale = `Cleansing rainfall (${precipitationMm}mm) has effectively washed airborne pollen out of the troposphere. Allergen risk is dramatically attenuated.`;
  } else if (weather.scenarioPreset === 'humid_thunderstorm' || (humidityPercent > 75 && windSpeedKmh > 20)) {
    rationale = `High atmospheric humidity (${humidityPercent}%) and electrical turbulence induce osmotic shock in pollen grains, fragmenting them into sub-micron respirable allergen particles.`;
  } else if (windSpeedKmh > 24) {
    rationale = `Brisk wind currents (${windSpeedKmh} km/h ${weather.windDirection}) are aggressively scouring tree canopies and open grasslands, propelling high particulate allergen plumes downwind.`;
  } else if (temperatureC > 24 && humidityPercent < 40) {
    rationale = `Warm (${temperatureC}°C), dry ambient air stimulates continuous botanical anther dehiscence, keeping micro-pollen suspended at face breathing levels.`;
  } else {
    rationale = `Current weather parameters (${temperatureC}°C, ${humidityPercent}% RH, ${windSpeedKmh} km/h wind) maintain moderate pollen dispersal across local canopy zones.`;
  }

  // 5. Geographic Risk Zones (Calculated relative to base coordinates)
  // Each zone represents a distinct ecological micro-habitat in the local region
  const latOffset = (dy: number) => baseCoords.lat + dy;
  const lngOffset = (dx: number) => baseCoords.lng + dx;

  const rawZones = [
    {
      id: 'zone_park_arboretum',
      name: 'Botanical Arboretum & Conservatory Woods',
      subLabel: 'Dense Oak, Birch & Eucalyptus Canopy',
      category: 'park_arboretum' as const,
      lat: latOffset(0.018),
      lng: lngOffset(-0.024),
      relativeX: 28,
      relativeY: 34,
      distanceKm: 3.2,
      bearingDirection: 'WNW',
      baseWeight: 1.35, // High botanical density
      dominantAllergen: 'Coast Live Oak & Birch Tree Pollen',
      advisory: 'Dense tree canopy releasing heavy biogenic pollen plumes; elevated rhinoconjunctivitis trigger.',
      actions: ['Wear wrap-around sunglasses', 'Avoid deep inhalation workouts under canopies', 'Rinse nasal passages post-visit'],
    },
    {
      id: 'zone_grassland_valley',
      name: 'Regional Ridge & Open Prairie Grassland',
      subLabel: 'Unmanaged Ryegrass, Wild Brome & Chaparral',
      category: 'grassland_prairie' as const,
      lat: latOffset(-0.028),
      lng: lngOffset(0.038),
      relativeX: 74,
      relativeY: 68,
      distanceKm: 6.8,
      bearingDirection: 'ESE',
      baseWeight: 1.25,
      dominantAllergen: 'Timothy & Perennial Ryegrass',
      advisory: 'Wide open exposure with wind-whipped grass pollen; prone to triggering bronchial reactivity.',
      actions: ['Pre-treat with intranasal corticosteroid', 'Close vehicle windows on arterial roads', 'Shower and launder clothes immediately'],
    },
    {
      id: 'zone_marsh_riparian',
      name: 'Riparian Wetland & Coastal Mudflats',
      subLabel: 'High Soil Moisture & Decomposing Leaf Biomass',
      category: 'marsh_riparian' as const,
      lat: latOffset(-0.035),
      lng: lngOffset(-0.015),
      relativeX: 42,
      relativeY: 82,
      distanceKm: 4.9,
      bearingDirection: 'SSW',
      baseWeight: moldMoistureFactor * 1.1,
      dominantAllergen: 'Alternaria & Cladosporium Mold Spores',
      advisory: 'Elevated fungal spore concentrations favored by maritime dampness and stagnant organic mulch.',
      actions: ['Individuals with mold allergy should avoid perimeter trails', 'Keep indoor dehumidifier active'],
    },
    {
      id: 'zone_urban_canyon',
      name: 'Metropolitan Core & Financial Corridor',
      subLabel: 'Concrete Canyon, Low Botanical Biomass',
      category: 'urban_sheltered' as const,
      lat: latOffset(0.005),
      lng: lngOffset(0.008),
      relativeX: 52,
      relativeY: 48,
      distanceKm: 0.8,
      bearingDirection: 'ENE',
      baseWeight: 0.65, // Sheltered by buildings, sparse vegetation
      dominantAllergen: 'Trace Airborne Tree Pollen & Urban Dust',
      advisory: 'Significantly lower natural allergen burden due to minimal tree canopy and paved surfaces.',
      actions: ['Favorable sector for outdoor walking', 'Low allergen symptom trigger risk'],
    },
    {
      id: 'zone_suburban_ridge',
      name: 'Foothill Pine Ridge & Cypress Crest',
      subLabel: 'Conifer Forest & Coastal Cypress Hedgerow',
      category: 'suburban_foothills' as const,
      lat: latOffset(0.042),
      lng: lngOffset(0.012),
      relativeX: 58,
      relativeY: 18,
      distanceKm: 5.5,
      bearingDirection: 'NNE',
      baseWeight: 1.15,
      dominantAllergen: 'Monterey Pine & Cypress Pollen',
      advisory: 'Windward ridge receiving strong thermal updrafts, aerosolizing yellow conifer pollen showers.',
      actions: ['Keep outdoor patio furniture wiped down', 'Use HEPA filtration in bedrooms'],
    },
  ];

  const localRiskZones: LocalAllergenRiskZone[] = rawZones.map((z) => {
    let zoneScore = Math.min(
      100,
      Math.max(10, Math.round(compositeScore * z.baseWeight))
    );
    if (precipitationMm > 4.0) {
      zoneScore = Math.min(zoneScore, 24);
    }

    const zoneTier = scoreToTier(zoneScore);
    const grains = Math.round(treeGrains * z.baseWeight * 0.7 + grassGrains * z.baseWeight * 0.3);

    let severity: LocalAllergenRiskZone['symptomSeverity'] = 'Mild';
    if (zoneTier === 'Extreme' || zoneTier === 'Very High') severity = 'Severe';
    else if (zoneTier === 'High') severity = 'Acute';
    else if (zoneTier === 'Moderate') severity = 'Moderate';

    return {
      id: z.id,
      name: z.name,
      subLabel: z.subLabel,
      category: z.category,
      coordinates: { lat: z.lat, lng: z.lng },
      relativeX: z.relativeX,
      relativeY: z.relativeY,
      distanceKm: z.distanceKm,
      bearingDirection: z.bearingDirection,
      riskTier: zoneTier,
      riskScore: zoneScore,
      dominantAllergen: z.dominantAllergen,
      totalGrainDensity: grains,
      windExposureFactor: Number(z.baseWeight.toFixed(2)),
      clinicalAdvisory: z.advisory,
      symptomSeverity: severity,
      recommendedActions: z.actions,
    };
  });

  // 6. Hourly 24h Progression Forecast Curve
  const hoursSequence = [6, 9, 12, 15, 18, 21, 24];
  const hourlyProgression: HourlyAllergyForecast[] = hoursSequence.map((hr) => {
    const timeLabel = `${hr === 24 ? '12 AM' : hr > 12 ? `${hr - 12} PM` : `${hr} AM`}`;
    // Pollen diurnal curve: low at dawn, peaks between 11 AM - 3 PM, drops in evening
    let diurnalMultiplier = 0.55;
    if (hr === 9) diurnalMultiplier = 0.85;
    else if (hr === 12) diurnalMultiplier = 1.25; // Peak release
    else if (hr === 15) diurnalMultiplier = 1.35; // Maximum dispersion
    else if (hr === 18) diurnalMultiplier = 0.9;
    else if (hr === 21) diurnalMultiplier = 0.6;

    let hrScore = Math.min(100, Math.max(10, Math.round(compositeScore * diurnalMultiplier)));
    if (precipitationMm > 4.0) hrScore = Math.min(hrScore, 20);

    const hrTier = scoreToTier(hrScore);
    const isOptimal = hrScore <= 40;

    return {
      timeLabel,
      hour: hr,
      temperatureC: Math.round(temperatureC + (hr >= 12 && hr <= 16 ? 2.5 : -3.0)),
      windKmh: Math.round(windSpeedKmh + (hr >= 12 && hr <= 16 ? 4 : -4)),
      humidityPercent: Math.round(humidityPercent + (hr <= 8 || hr >= 21 ? 15 : -8)),
      riskScore: hrScore,
      riskTier: hrTier,
      dominantTrigger,
      optimalForOutdoorRun: isOptimal,
    };
  });

  // 7. Clinical Mitigations
  const pharmacotherapy = [
    'Prophylactic second-generation H1-antihistamine (Cetirizine 10mg or Fexofenadine 180mg) taken 1 hour before peak outdoor exposure.',
    'Intranasal corticosteroid spray (Fluticasone propionate, 1–2 sprays per nostril daily) to stabilize nasal mast cell degranulation.',
    'Preservative-free lubricating eye drops or Olopatadine 0.2% ophthalmic solution for allergic conjunctivitis.',
  ];

  const respiratoryProtection = [
    'Fitted N95 / KF94 particle respirator blocks 99%+ of pollen grains (diameter 10–50 µm) and ruptured fragments.',
    'Wrap-around UV eyewear reduces conjunctival pollen impingement by up to 60%.',
  ];

  const indoorSanctuary = [
    'Keep residential windows and vehicle fresh-air dampers sealed between 10:00 AM and 4:00 PM.',
    'Run bedroom True HEPA filtration unit on Medium/High setting continuously.',
    'Perform hypertonic saline nasal irrigation (neti pot or sinus squeeze) immediately upon returning from outdoors.',
  ];

  return {
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    locationName,
    coordinates: baseCoords,
    weatherSummary: weather,
    compositeRiskScore: compositeScore,
    compositeRiskTier: compositeTier,
    primaryAllergenTrigger: dominantTrigger,
    weatherDriverRationale: rationale,
    allergenCategories,
    localRiskZones,
    hourlyProgression,
    mitigations: {
      pharmacotherapy,
      respiratoryProtection,
      indoorSanctuary,
      safestOutdoorWindow: 'Early Morning (6:00 AM – 8:30 AM) or Post-Rainfall',
    },
  };
}
