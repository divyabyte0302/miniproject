import React from 'react';
import {
  Wind,
  Sun,
  Droplets,
  Thermometer,
  ShieldAlert,
  Sparkles,
  MapPin,
  RefreshCw,
  Flower2,
  Compass,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { EnvironmentalMeasurement } from '../../types';
import { LocalAirQualityMonitor } from '../dashboard/LocalAirQualityMonitor';
import { AllergyForecastingOverlay } from './AllergyForecastingOverlay';

export const EnvironmentExposure: React.FC = () => {
  const [environment, setEnvironment] = React.useState<EnvironmentalMeasurement>(storage.getEnvironment());
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [showAllergyOverlay, setShowAllergyOverlay] = React.useState(true);

  React.useEffect(() => {
    return storage.subscribe(() => {
      setEnvironment(storage.getEnvironment());
    });
  }, []);

  const handleRefreshAtmosphere = () => {
    setIsUpdating(true);
    setTimeout(() => {
      storage.updateEnvironment({
        aqi: Math.floor(35 + Math.random() * 10),
        pm25: Number((7.5 + Math.random() * 3).toFixed(1)),
        temperatureC: 20.2,
      });
      setIsUpdating(false);
    }, 500);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-1">
            <Wind className="w-4 h-4" />
            Atmospheric & Environmental Health Intelligence
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Environmental Exposure</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{environment.location}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Allergy Forecasting Overlay Button */}
          <button
            onClick={() => setShowAllergyOverlay(!showAllergyOverlay)}
            className={`px-4 py-2.5 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md ${
              showAllergyOverlay
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Flower2 className="w-3.5 h-3.5" />
            <span>{showAllergyOverlay ? 'Allergy Forecast Overlay' : 'Show Allergy Forecast'}</span>
            {showAllergyOverlay ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            onClick={handleRefreshAtmosphere}
            disabled={isUpdating}
            className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-500/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`} />
            <span>Refresh Station</span>
          </button>
        </div>
      </div>

      {/* Allergy Forecasting Overlay (Calculates and Visualizes Local Pollen & Allergen Risk Zones) */}
      {showAllergyOverlay && (
        <AllergyForecastingOverlay
          onCloseOverlay={() => setShowAllergyOverlay(false)}
          className="shadow-2xl"
        />
      )}

      {/* Local Air Quality Monitor with Geolocation & Alert Triggers */}
      <LocalAirQualityMonitor className="shadow-2xl" />

      {/* Atmospheric Vitals Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* AQI */}
        <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Air Quality Index</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black font-mono text-emerald-400">{environment.aqi}</span>
            <span className="text-xs font-bold text-emerald-300">({environment.aqiCategory})</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">US EPA Standard: 0–500 scale</p>
        </div>

        {/* PM2.5 */}
        <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Particulate PM2.5</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl font-black font-mono text-white">{environment.pm25}</span>
            <span className="text-xs text-slate-400">ug/m³</span>
          </div>
          <p className="text-[10px] text-emerald-400 mt-2">Below WHO 24h threshold (15 ug/m³)</p>
        </div>

        {/* UV Index */}
        <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Solar UV Index</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl font-black font-mono text-amber-400">{environment.uvIndex}</span>
            <span className="text-xs text-slate-400">/ 12</span>
          </div>
          <p className="text-[10px] text-amber-400 mt-2">Moderate UV: Sun protection advised</p>
        </div>

        {/* Pollen */}
        <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Allergen Pollen Level</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-cyan-300">{environment.pollenLevel}</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">Predominant: Birch & Oak pollens</p>
          </div>
          <button
            onClick={() => setShowAllergyOverlay(true)}
            className="mt-3 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors pt-2 border-t border-slate-800/80"
          >
            <span>Inspect Risk Zones Overlay</span>
            <Flower2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Advisory & Health Correlation Box */}
      <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Physiological Impact & Behavioral Guidance
        </h2>
        <p className="text-xs text-slate-200 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
          {environment.healthAdvisory}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2">
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80">
            <span className="font-semibold text-slate-200 block mb-1">Cardiovascular Correlation:</span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Air quality is currently optimal. No autonomic heart rate acceleration expected during outdoor training.
            </p>
          </div>

          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80">
            <span className="font-semibold text-slate-200 block mb-1">Circadian Sleep Adaptation:</span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Ambient temperature is 19.5°C with 58% relative humidity, optimal for natural evening body cooling and non-REM stage 3 sleep.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
