import React from 'react';
import {
  Sparkles,
  Wind,
  Droplets,
  Thermometer,
  Sun,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Info,
  Compass,
  MapPin,
  RefreshCw,
  Eye,
  ChevronRight,
  CheckCircle2,
  Sliders,
  CloudRain,
  Flame,
  ArrowRight,
  Layers,
  Activity,
  Trees,
  Flower2,
  Bug,
  Sprout,
  X,
} from 'lucide-react';
import {
  AllergyForecastReport,
  WeatherDataInput,
  LocalAllergenRiskZone,
  AllergenCategoryDetail,
  calculateAllergyForecast,
  getAllergyTierStyle,
  ALLERGY_WEATHER_PRESETS,
  AllergyRiskTier,
} from '../../services/allergyForecastingService';
import { storage } from '../../services/storage';

interface AllergyForecastingOverlayProps {
  onCloseOverlay?: () => void;
  className?: string;
}

export const AllergyForecastingOverlay: React.FC<AllergyForecastingOverlayProps> = ({
  onCloseOverlay,
  className = '',
}) => {
  const env = storage.getEnvironment();

  // Weather state driving the biophysical calculation
  const [weatherInput, setWeatherInput] = React.useState<WeatherDataInput>({
    temperatureC: env.temperatureC || 20.4,
    humidityPercent: env.humidity || 56,
    windSpeedKmh: 16.5,
    windDirection: 'NW',
    precipitationMm: 0,
    uvIndex: env.uvIndex || 5.2,
    scenarioPreset: 'clear_breezy',
  });

  const [isSimulatingCustom, setIsSimulatingCustom] = React.useState(false);
  const [selectedZoneId, setSelectedZoneId] = React.useState<string>('zone_park_arboretum');
  const [selectedAllergenType, setSelectedAllergenType] = React.useState<string>('all');
  const [showSimSliders, setShowSimSliders] = React.useState(false);

  // Calculate dynamic forecast report from current weather parameters
  const forecast: AllergyForecastReport = React.useMemo(() => {
    return calculateAllergyForecast(
      weatherInput,
      { lat: 37.7749, lng: -122.4194 },
      env.location || 'San Francisco Metro / Bay Area, CA'
    );
  }, [weatherInput, env.location]);

  // Selected Zone
  const selectedZone = React.useMemo(() => {
    return (
      forecast.localRiskZones.find((z) => z.id === selectedZoneId) ||
      forecast.localRiskZones[0]
    );
  }, [forecast.localRiskZones, selectedZoneId]);

  const compositeTierStyle = getAllergyTierStyle(forecast.compositeRiskTier);

  // Apply scenario preset
  const handleApplyPreset = (presetId: WeatherDataInput['scenarioPreset']) => {
    const found = ALLERGY_WEATHER_PRESETS.find((p) => p.id === presetId);
    if (found) {
      setWeatherInput(found.data);
      setIsSimulatingCustom(false);
    }
  };

  // Icon selector for allergen category
  const renderAllergenIcon = (id: string, className = 'w-4 h-4') => {
    switch (id) {
      case 'tree':
        return <Trees className={className} />;
      case 'grass':
        return <Sprout className={className} />;
      case 'weed':
        return <Flower2 className={className} />;
      case 'mold':
        return <Bug className={className} />;
      default:
        return <Sparkles className={className} />;
    }
  };

  return (
    <div
      className={`bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl ${className}`}
    >
      {/* 1. Header Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800/80 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <Flower2 className="w-4 h-4 text-emerald-400" />
            <span>Botanical Aerobiology & Allergy Forecasting Overlay</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-3">
            <span>Local Allergen & Pollen Risk Zones</span>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${compositeTierStyle.badge} ${compositeTierStyle.pulseGlow}`}
            >
              Risk: {forecast.compositeRiskTier}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="text-slate-300 font-medium">{forecast.locationName}</span>
            <span>• Continuous calculation driven by real-time ambient microclimate data</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Weather Factor Controls */}
          <button
            onClick={() => setShowSimSliders(!showSimSliders)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
              showSimSliders
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Weather Sensitivities</span>
          </button>

          {onCloseOverlay && (
            <button
              onClick={onCloseOverlay}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-colors"
              title="Close overlay"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Weather Simulation Presets & Real-Time Parameter Sliders */}
      <div className="p-4 bg-slate-950/70 border-b border-slate-800/80">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider shrink-0 mr-1">
              Weather Driver:
            </span>
            {ALLERGY_WEATHER_PRESETS.map((preset) => {
              const isSelected =
                !isSimulatingCustom && weatherInput.scenarioPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset.id)}
                  title={preset.desc}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-sm shadow-emerald-500/30'
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0">
            <span className="flex items-center gap-1 font-mono text-slate-300">
              <Thermometer className="w-3.5 h-3.5 text-amber-400" />
              {weatherInput.temperatureC}°C
            </span>
            <span className="flex items-center gap-1 font-mono text-slate-300">
              <Droplets className="w-3.5 h-3.5 text-cyan-400" />
              {weatherInput.humidityPercent}% RH
            </span>
            <span className="flex items-center gap-1 font-mono text-slate-300">
              <Wind className="w-3.5 h-3.5 text-indigo-400" />
              {weatherInput.windSpeedKmh} km/h {weatherInput.windDirection}
            </span>
            {weatherInput.precipitationMm > 0 && (
              <span className="flex items-center gap-1 font-mono text-cyan-300 font-bold">
                <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
                {weatherInput.precipitationMm} mm
              </span>
            )}
          </div>
        </div>

        {/* Dynamic Sliders Drawer */}
        {showSimSliders && (
          <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs animate-in fade-in duration-200">
            {/* Temperature Slider */}
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex justify-between items-center text-slate-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                  Temperature (Release Factor)
                </span>
                <span className="font-mono text-amber-300">{weatherInput.temperatureC}°C</span>
              </div>
              <input
                type="range"
                min="8"
                max="35"
                step="0.5"
                value={weatherInput.temperatureC}
                onChange={(e) => {
                  setIsSimulatingCustom(true);
                  setWeatherInput((prev) => ({
                    ...prev,
                    temperatureC: parseFloat(e.target.value),
                    scenarioPreset: undefined,
                  }));
                }}
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <span className="text-[10px] text-slate-500 block">
                Warmth &gt;20°C accelerates anther pollen dehiscence
              </span>
            </div>

            {/* Wind Speed Slider */}
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex justify-between items-center text-slate-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 text-indigo-400" />
                  Wind Speed (Dispersion Velocity)
                </span>
                <span className="font-mono text-indigo-300">{weatherInput.windSpeedKmh} km/h</span>
              </div>
              <input
                type="range"
                min="2"
                max="45"
                step="1"
                value={weatherInput.windSpeedKmh}
                onChange={(e) => {
                  setIsSimulatingCustom(true);
                  setWeatherInput((prev) => ({
                    ...prev,
                    windSpeedKmh: parseFloat(e.target.value),
                    scenarioPreset: undefined,
                  }));
                }}
                className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <span className="text-[10px] text-slate-500 block">
                Wind scours canopies and propels pollen downwind
              </span>
            </div>

            {/* Humidity & Rain Slider */}
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex justify-between items-center text-slate-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  Relative Humidity (% RH)
                </span>
                <span className="font-mono text-cyan-300">{weatherInput.humidityPercent}%</span>
              </div>
              <input
                type="range"
                min="15"
                max="95"
                step="1"
                value={weatherInput.humidityPercent}
                onChange={(e) => {
                  setIsSimulatingCustom(true);
                  setWeatherInput((prev) => ({
                    ...prev,
                    humidityPercent: parseInt(e.target.value, 10),
                    scenarioPreset: undefined,
                  }));
                }}
                className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <span className="text-[10px] text-slate-500 block">
                Dry air maintains suspension; dampness favors mold spores
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 3. Core Grid: Interactive Geospatial Radar & Zone Explorer */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Interactive Visual Radar Canvas & Spatial Zones */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-400" />
              <span>Local Allergen Plume Dispersion Radar</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">
              Vector: {weatherInput.windSpeedKmh} km/h from {weatherInput.windDirection}
            </span>
          </div>

          {/* Radar Visual Canvas Container */}
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-slate-800 shadow-inner overflow-hidden select-none">
            {/* Background Grid & Range Rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {/* Range Circle 1 (2 km) */}
              <div className="w-[30%] h-[30%] rounded-full border border-dashed border-emerald-500/20" />
              {/* Range Circle 2 (5 km) */}
              <div className="absolute w-[60%] h-[60%] rounded-full border border-dashed border-emerald-500/15" />
              {/* Range Circle 3 (8 km) */}
              <div className="absolute w-[90%] h-[90%] rounded-full border border-dashed border-emerald-500/10" />
              {/* Crosshair axes */}
              <div className="absolute w-full h-[1px] bg-slate-800/60" />
              <div className="absolute h-full w-[1px] bg-slate-800/60" />
            </div>

            {/* Compass Cardinal Indicators */}
            <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-bold font-mono text-slate-500">
              N
            </span>
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-bold font-mono text-slate-500">
              S
            </span>
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold font-mono text-slate-500">
              W
            </span>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold font-mono text-slate-500">
              E
            </span>

            {/* Wind Plume Dispersion Vector Arrow Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
              <div
                className="w-48 h-12 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent blur-md transform origin-center animate-pulse"
                style={{
                  transform: `rotate(${
                    weatherInput.windDirection === 'NW'
                      ? 135
                      : weatherInput.windDirection === 'NE'
                      ? 225
                      : weatherInput.windDirection === 'SE'
                      ? 315
                      : 45
                  }deg)`,
                }}
              />
            </div>

            {/* User Center Pin */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-none">
              <div className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/50 ring-4 ring-cyan-500/20">
                <MapPin className="w-3 h-3 font-bold" />
              </div>
              <span className="mt-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[9px] font-bold text-cyan-300 whitespace-nowrap shadow">
                You are here
              </span>
            </div>

            {/* Interactive Local Risk Zone Markers */}
            {forecast.localRiskZones.map((zone) => {
              const isSelected = zone.id === selectedZone.id;
              const style = getAllergyTierStyle(zone.riskTier);

              return (
                <button
                  key={zone.id}
                  onClick={() => setSelectedZoneId(zone.id)}
                  style={{
                    left: `${zone.relativeX}%`,
                    top: `${zone.relativeY}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-30 group cursor-pointer transition-transform duration-200 focus:outline-none ${
                    isSelected ? 'scale-125 z-40' : 'hover:scale-110'
                  }`}
                >
                  {/* Heat Aura Glow */}
                  <div
                    className={`absolute inset-0 -m-3 rounded-full opacity-60 blur-md ${
                      zone.riskTier === 'Extreme' || zone.riskTier === 'Very High'
                        ? 'bg-rose-500/30 animate-pulse'
                        : zone.riskTier === 'High'
                        ? 'bg-orange-500/25'
                        : zone.riskTier === 'Moderate'
                        ? 'bg-amber-500/20'
                        : 'bg-emerald-500/20'
                    }`}
                  />

                  {/* Pin Node */}
                  <div
                    className={`relative px-2.5 py-1 rounded-full text-[10px] font-black border shadow-lg flex items-center gap-1.5 transition-all ${
                      isSelected
                        ? `${style.bg} ${style.color} ${style.border} ring-2 ring-white/60`
                        : 'bg-slate-900/90 text-slate-200 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        zone.riskTier === 'Extreme' || zone.riskTier === 'Very High'
                          ? 'bg-rose-400 animate-ping'
                          : zone.riskTier === 'High'
                          ? 'bg-orange-400'
                          : zone.riskTier === 'Moderate'
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                      }`}
                    />
                    <span className="font-mono">{zone.riskScore}</span>
                    <span className="hidden sm:inline font-sans text-[9px] font-semibold">
                      {zone.name.split(' ')[0]}
                    </span>
                  </div>

                  {/* Tooltip on Hover */}
                  <div className="hidden group-hover:block absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2 py-1 bg-slate-900/95 border border-slate-700 rounded-lg text-[10px] text-white whitespace-nowrap shadow-xl pointer-events-none z-50">
                    <p className="font-bold">{zone.name}</p>
                    <p className="text-slate-400 text-[9px]">
                      {zone.riskTier} • {zone.totalGrainDensity} grains/m³
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Radar Legend in Corner */}
            <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-slate-800/80 px-2.5 py-1.5 rounded-xl text-[10px] text-slate-400 space-y-1 backdrop-blur-md">
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Risk Tiers</span>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Low
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Mod
                </span>
                <span className="flex items-center gap-1 text-orange-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400" /> High
                </span>
                <span className="flex items-center gap-1 text-rose-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Very High / Ext
                </span>
              </div>
            </div>
          </div>

          {/* Meteorological Biophysical Rationale Card */}
          <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800/80 text-xs text-slate-300 flex items-start gap-3">
            <div className="w-7 h-7 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-white text-[11px] uppercase tracking-wider block">
                Atmospheric Aerobiology Mechanism
              </span>
              <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                {forecast.weatherDriverRationale}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Selected Zone Inspector & Clinical Guidance */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-400" />
              <span>Zone Biometric Inspector</span>
            </h3>
            <span className="text-xs text-slate-400 font-medium">
              Zone {forecast.localRiskZones.indexOf(selectedZone) + 1} of{' '}
              {forecast.localRiskZones.length}
            </span>
          </div>

          {/* Zone Details Container */}
          <div className="p-5 bg-gradient-to-b from-slate-950 to-slate-900 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {selectedZone.category.replace('_', ' ')}
                </span>
                <span
                  className={`px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-full border ${getAllergyTierStyle(
                    selectedZone.riskTier
                  ).badge}`}
                >
                  {selectedZone.riskTier} Risk
                </span>
              </div>
              <h4 className="text-base font-extrabold text-white mt-1.5">{selectedZone.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">{selectedZone.subLabel}</p>
            </div>

            {/* Zone Vital Numbers Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Allergen Risk Index
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span
                    className={`text-2xl font-black font-mono ${
                      getAllergyTierStyle(selectedZone.riskTier).color
                    }`}
                  >
                    {selectedZone.riskScore}
                  </span>
                  <span className="text-[10px] text-slate-400">/ 100</span>
                </div>
              </div>

              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Aerosol Grain Load
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-black font-mono text-white">
                    {selectedZone.totalGrainDensity}
                  </span>
                  <span className="text-[10px] text-slate-400">grains/m³</span>
                </div>
              </div>

              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Proximity</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-bold font-mono text-slate-200">
                    {selectedZone.distanceKm} km
                  </span>
                  <span className="text-[10px] text-slate-400">
                    bearing {selectedZone.bearingDirection}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Symptom Severity
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span
                    className={`text-lg font-bold ${
                      selectedZone.symptomSeverity === 'Severe'
                        ? 'text-rose-400'
                        : selectedZone.symptomSeverity === 'Acute'
                        ? 'text-orange-400'
                        : 'text-amber-300'
                    }`}
                  >
                    {selectedZone.symptomSeverity}
                  </span>
                </div>
              </div>
            </div>

            {/* Dominant Botanical Trigger */}
            <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Primary Botanical Species
              </span>
              <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <Trees className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{selectedZone.dominantAllergen}</span>
              </p>
            </div>

            {/* Clinical Advisory */}
            <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-rose-400" />
                Clinical Risk Assessment
              </span>
              <p className="text-slate-300 leading-relaxed text-xs">
                {selectedZone.clinicalAdvisory}
              </p>
            </div>

            {/* Targeted Precautions */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Recommended Precautions in this Sector
              </span>
              <div className="space-y-1 text-xs text-slate-300">
                {selectedZone.recommendedActions.map((act, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{act}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Zone Switcher Buttons */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto text-[11px]">
              <span className="text-[10px] uppercase font-bold text-slate-500 shrink-0">
                Jump Zone:
              </span>
              {forecast.localRiskZones.map((z) => (
                <button
                  key={z.id}
                  onClick={() => setSelectedZoneId(z.id)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap transition-colors ${
                    z.id === selectedZone.id
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {z.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Four Major Allergen Categories Matrix */}
      <div className="p-6 border-t border-slate-800/80 bg-slate-950/60 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Allergen Breakdown by Botanical Taxon</span>
            </h3>
            <p className="text-xs text-slate-400">
              Taxonomic risk scores computed from anther release curves, spore germination, and wind transport
            </p>
          </div>

          <div className="flex items-center gap-1 text-xs">
            {['all', 'tree', 'grass', 'weed', 'mold'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedAllergenType(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  selectedAllergenType === cat
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {forecast.allergenCategories
            .filter((c) => selectedAllergenType === 'all' || c.id === selectedAllergenType)
            .map((cat) => {
              const style = getAllergyTierStyle(cat.currentRisk);

              return (
                <div
                  key={cat.id}
                  className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center ${style.bg} ${style.color}`}
                      >
                        {renderAllergenIcon(cat.id, 'w-4 h-4')}
                      </div>
                      <span
                        className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-md border ${style.badge}`}
                      >
                        {cat.currentRisk}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{cat.name}</h4>
                    <p className="text-[10px] text-slate-400 italic line-clamp-1">
                      {cat.scientificClass}
                    </p>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className={`text-2xl font-black font-mono ${style.color}`}>
                        {cat.grainCount.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">{cat.unit}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          cat.riskScore >= 75
                            ? 'bg-rose-500'
                            : cat.riskScore >= 50
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(5, cat.riskScore))}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 space-y-1.5 text-[11px]">
                    <div className="flex justify-between text-slate-400">
                      <span>Peak Hours:</span>
                      <span className="font-semibold text-slate-200">{cat.peakExposureHours}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Status:</span>
                      <span className="font-semibold text-cyan-300">{cat.seasonStatus}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">
                      {cat.weatherSensitivity}
                    </p>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* 5. 24-Hour Diurnal Timeline Progression */}
      <div className="p-6 border-t border-slate-800/80 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Diurnal 24-Hour Allergen Progression Forecast</span>
            </h3>
            <p className="text-xs text-slate-400">
              Anticipated hourly pollen concentration curve influenced by solar radiation and wind cycles
            </p>
          </div>

          <div className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Optimal Window: {forecast.mitigations.safestOutdoorWindow}</span>
          </div>
        </div>

        {/* Hourly Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-2">
          {forecast.hourlyProgression.map((item, idx) => {
            const style = getAllergyTierStyle(item.riskTier);

            return (
              <div
                key={idx}
                className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                  item.optimalForOutdoorRun
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-slate-400 text-[10px]">
                    <span className="font-mono font-bold text-white">{item.timeLabel}</span>
                    <span>{item.temperatureC}°C</span>
                  </div>

                  <div className="my-2">
                    <span className={`text-xl font-black font-mono ${style.color}`}>
                      {item.riskScore}
                    </span>
                    <span
                      className={`block text-[9px] font-bold uppercase mt-0.5 ${style.color}`}
                    >
                      {item.riskTier}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 text-[10px]">
                  {item.optimalForOutdoorRun ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Best Window
                    </span>
                  ) : (
                    <span className="text-slate-500 flex items-center gap-1">
                      <Wind className="w-3 h-3" /> {item.windKmh} km/h
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Clinical Allergy Mitigation & Prophylaxis Section */}
      <div className="p-6 bg-slate-950 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pharmacotherapy */}
        <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Targeted Pharmacotherapy</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {forecast.mitigations.pharmacotherapy.map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Barrier Protection */}
        <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-cyan-400">
            <ShieldAlert className="w-4 h-4" />
            <span>Physical Barrier Protection</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {forecast.mitigations.respiratoryProtection.map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-cyan-400 font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Indoor Sanctuary */}
        <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-purple-400">
            <Sparkles className="w-4 h-4" />
            <span>Indoor Sanctuary Hygiene</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {forecast.mitigations.indoorSanctuary.map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-purple-400 font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
