import React from 'react';
import {
  Wind,
  MapPin,
  Navigation,
  RefreshCw,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Volume2,
  VolumeX,
  Sliders,
  Sparkles,
  ArrowRight,
  Info,
  ChevronDown,
  X,
  Activity,
  Flame,
  Layers,
  Thermometer,
  Droplets,
  Sun,
  Eye,
} from 'lucide-react';
import {
  AirQualityData,
  HighPollutionAlert,
  LocationPreset,
  AIR_QUALITY_PRESETS,
  getAQICategory,
  evaluateHighPollutionAlert,
  fetchLiveAirQualityByCoords,
  buildDeterministicFallback,
  reverseGeocodeCoords,
  playPollutionWarningChime,
} from '../../services/airQualityService';
import { storage } from '../../services/storage';

interface LocalAirQualityMonitorProps {
  onNavigateTab?: (tab: string) => void;
  className?: string;
}

export const LocalAirQualityMonitor: React.FC<LocalAirQualityMonitorProps> = ({
  onNavigateTab,
  className = '',
}) => {
  // State for Air Quality data
  const [airData, setAirData] = React.useState<AirQualityData>(() => {
    const env = storage.getEnvironment();
    return buildDeterministicFallback(37.7749, -122.4194, env.location || 'San Francisco, CA');
  });

  // Geolocation state
  const [isLocating, setIsLocating] = React.useState(false);
  const [geoError, setGeoError] = React.useState<string | null>(null);
  const [isUsingGps, setIsUsingGps] = React.useState(false);
  const [selectedPresetId, setSelectedPresetId] = React.useState<string>('sf_bay');
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Alert system state
  const [alertThreshold, setAlertThreshold] = React.useState<number>(100); // Trigger alert at AQI >= 100 (Unhealthy for sensitive) or 150
  const [alertAcknowledged, setAlertAcknowledged] = React.useState(false);
  const [audioChimeEnabled, setAudioChimeEnabled] = React.useState(true);
  const [showDetailModal, setShowDetailModal] = React.useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'overview' | 'pollutants' | 'health_impact'>('overview');

  // Compute active alert
  const currentAlert: HighPollutionAlert = React.useMemo(() => {
    return evaluateHighPollutionAlert(
      airData.aqi,
      airData.pm25,
      airData.dominantPollutant,
      alertThreshold
    );
  }, [airData.aqi, airData.pm25, airData.dominantPollutant, alertThreshold]);

  // Synchronize state to global storage when airData updates
  React.useEffect(() => {
    storage.updateEnvironment({
      location: airData.locationName,
      aqi: airData.aqi,
      aqiCategory: airData.aqiCategory,
      pm25: airData.pm25,
      uvIndex: airData.uvIndex,
      temperatureC: airData.temperatureC,
      humidity: airData.humidity,
      healthAdvisory: airData.healthAdvisory,
    });
  }, [airData]);

  // Audio warning on new high pollution alert
  React.useEffect(() => {
    if (currentAlert.triggered && !alertAcknowledged && audioChimeEnabled) {
      playPollutionWarningChime();
    }
  }, [currentAlert.triggered, currentAlert.aqi, alertAcknowledged, audioChimeEnabled]);

  // Handle Geolocation query
  const handleAcquireGeolocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoError('Geolocation is not supported by your browser environment.');
      return;
    }

    setIsLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setIsUsingGps(true);
        setSelectedPresetId('gps_current');

        // Resolve location name
        const resolvedName = await reverseGeocodeCoords(latitude, longitude);
        
        // Fetch live atmospheric data
        const liveData = await fetchLiveAirQualityByCoords(latitude, longitude, resolvedName);
        liveData.accuracyMeters = Math.round(accuracy);

        setAirData(liveData);
        setAlertAcknowledged(false);
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        let msg = 'Unable to acquire device location.';
        if (err.code === err.PERMISSION_DENIED) {
          msg = 'Location permission was denied. Using simulated regional stations.';
        } else if (err.code === err.TIMEOUT) {
          msg = 'Geolocation request timed out. Reverting to current station.';
        }
        setGeoError(msg);
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000,
      }
    );
  };

  // Switch location presets or scenarios
  const handleSelectPreset = async (presetId: string) => {
    setSelectedPresetId(presetId);
    setGeoError(null);
    setAlertAcknowledged(false);

    if (presetId === 'gps_current') {
      handleAcquireGeolocation();
      return;
    }

    const preset = AIR_QUALITY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setIsUsingGps(false);
    setIsRefreshing(true);

    try {
      // Fetch live data or use preset simulation
      if (preset.simulatedScenario) {
        const fallback = buildDeterministicFallback(preset.lat, preset.lng, preset.name, preset);
        setAirData(fallback);
      } else {
        const live = await fetchLiveAirQualityByCoords(preset.lat, preset.lng, preset.name);
        setAirData(live);
      }
    } catch {
      const fallback = buildDeterministicFallback(preset.lat, preset.lng, preset.name, preset);
      setAirData(fallback);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Re-fetch current location data
  const handleRefreshCurrentLocation = async () => {
    setIsRefreshing(true);
    try {
      const live = await fetchLiveAirQualityByCoords(
        airData.coordinates.lat,
        airData.coordinates.lng,
        airData.locationName
      );
      setAirData(live);
      setAlertAcknowledged(false);
    } catch {
      // Keep existing data with slight timestamp update
      setAirData((prev) => ({
        ...prev,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }));
    } finally {
      setIsRefreshing(false);
    }
  };

  // Fast shortcut to toggle high pollution spike test
  const handleTogglePollutionSpike = () => {
    if (airData.aqi >= 150) {
      // Revert to clean air
      handleSelectPreset('sf_bay');
    } else {
      // Trigger high pollution wildfire corridor
      handleSelectPreset('central_valley_fire');
    }
  };

  return (
    <div
      className={`bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col justify-between ${className}`}
    >
      {/* 1. Header with Geolocation & Status */}
      <div className="p-5 border-b border-slate-800/80 bg-slate-900/60">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                currentAlert.triggered
                  ? 'bg-rose-500/20 text-rose-400 animate-pulse'
                  : 'bg-cyan-500/20 text-cyan-400'
              }`}
            >
              <Wind className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Local Air Quality Monitor
                </h3>
                {currentAlert.triggered && (
                  <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    High Pollution
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                <span className="truncate max-w-[220px]" title={airData.locationName}>
                  {airData.locationName}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Locate Me Button */}
            <button
              onClick={handleAcquireGeolocation}
              disabled={isLocating}
              title="Acquire device GPS geolocation"
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isUsingGps
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              }`}
            >
              <Navigation
                className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin text-cyan-400' : ''}`}
              />
              <span className="hidden sm:inline">
                {isLocating ? 'Locating...' : isUsingGps ? 'GPS Active' : 'Locate Me'}
              </span>
            </button>

            {/* Refresh */}
            <button
              onClick={handleRefreshCurrentLocation}
              disabled={isRefreshing}
              title="Refresh telemetry"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            {/* Settings toggle */}
            <button
              onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
              title="Alert and station settings"
              className={`p-2 rounded-lg border transition-colors ${
                showSettingsDrawer
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-slate-700'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Geolocation feedback / error banner */}
        {geoError && (
          <div className="mt-3 p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[11px] text-amber-300 flex items-center justify-between">
            <span>{geoError}</span>
            <button onClick={() => setGeoError(null)} className="text-amber-400 hover:text-white">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Location & Scenario Presets Bar */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] scrollbar-thin">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold shrink-0">
            Station:
          </span>
          {AIR_QUALITY_PRESETS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm shadow-cyan-500/30'
                    : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
                }`}
              >
                {preset.simulatedScenario?.isHighPollution && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                )}
                <span>{preset.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main Content Body */}
      <div className="p-5 space-y-4">
        {/* HIGH POLLUTION ALERT BANNER (Triggers dynamically based on AQI index) */}
        {currentAlert.triggered && (
          <div
            className={`p-4 rounded-xl border relative overflow-hidden transition-all ${
              alertAcknowledged
                ? 'bg-rose-950/20 border-rose-800/40'
                : 'bg-rose-950/40 border-rose-500/60 shadow-lg shadow-rose-900/20 ring-1 ring-rose-500/30'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 mt-0.5 animate-bounce">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                      {currentAlert.title}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 font-mono font-bold">
                      AQI {currentAlert.aqi}
                    </span>
                  </div>
                  <p className="text-xs text-rose-100/90 mt-1 leading-relaxed">
                    {currentAlert.message}
                  </p>
                  <p className="text-[11px] text-rose-200/80 mt-1.5 italic bg-rose-950/60 p-2 rounded-lg border border-rose-800/30">
                    💡 <span className="font-semibold text-rose-200">Biometric Impact:</span>{' '}
                    {currentAlert.cardiovascularAdvisory}
                  </p>
                </div>
              </div>

              {/* Mute and Acknowledge actions */}
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <button
                  onClick={() => setAudioChimeEnabled(!audioChimeEnabled)}
                  title={audioChimeEnabled ? 'Mute alert chime' : 'Enable alert chime'}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-900/60 border border-slate-700/60"
                >
                  {audioChimeEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-rose-400" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </button>
                {!alertAcknowledged ? (
                  <button
                    onClick={() => setAlertAcknowledged(true)}
                    className="px-2 py-1 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-lg text-[10px] transition-colors"
                  >
                    Acknowledge
                  </button>
                ) : (
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3 h-3" /> Acknowledged
                  </span>
                )}
              </div>
            </div>

            {/* Quick Action Mitigations */}
            <div className="mt-3 pt-3 border-t border-rose-800/40 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-rose-200">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Mask: Wear N95 respirator outdoors</span>
              </div>
              <div className="flex items-center gap-2 text-rose-200">
                <Activity className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Exercise: Suspend outdoor cardio running</span>
              </div>
            </div>

            {onNavigateTab && (
              <div className="mt-3 flex items-center justify-between">
                <button
                  onClick={() => onNavigateTab('safest_route')}
                  className="w-full py-1.5 px-3 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Bypass Plume via Satellite Safest Route</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. Primary AQI Metric & Spectrum Bar */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Air Quality Index (US EPA)
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span
                  className={`text-3xl sm:text-4xl font-black font-mono tracking-tight ${airData.categoryColor}`}
                >
                  {airData.aqi}
                </span>
                <span
                  className={`text-xs font-extrabold uppercase px-2 py-0.5 rounded-md ${airData.categoryBg} ${airData.categoryColor} border ${airData.categoryBorder}`}
                >
                  {airData.aqiCategory}
                </span>
              </div>
            </div>

            {/* Dominant Pollutant Badge */}
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block font-medium">Primary Driver</span>
              <span className="text-xs font-bold text-slate-200 mt-0.5 block">
                {airData.dominantPollutant}
              </span>
              <span className="text-[10px] text-slate-500">Updated {airData.timestamp}</span>
            </div>
          </div>

          {/* Color Spectrum Gauge Bar */}
          <div className="mt-4">
            <div className="h-2 rounded-full w-full bg-gradient-to-r from-emerald-500 via-amber-500 via-orange-500 via-rose-500 via-purple-500 to-red-600 relative">
              {/* Pointer Indicator */}
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-slate-900 shadow-md transform -translate-x-1/2 transition-all duration-500"
                style={{
                  left: `${Math.min(100, Math.max(3, (airData.aqi / 350) * 100))}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1 px-0.5">
              <span>0 Good</span>
              <span>50</span>
              <span>100 Mod</span>
              <span>150 High</span>
              <span>200+ Severe</span>
              <span>300+ Haz</span>
            </div>
          </div>
        </div>

        {/* 4. Sensor Telemetry Matrix (PM2.5, PM10, Ozone, UV, Temp, Humidity) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {/* PM2.5 */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-semibold">PM2.5 Fine</span>
              <Flame className="w-3 h-3 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span
                className={`text-lg font-bold font-mono ${
                  airData.pm25 > 35 ? 'text-rose-400' : 'text-white'
                }`}
              >
                {airData.pm25}
              </span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <span className="text-[9px] text-slate-500 block truncate">
              {airData.pm25 <= 15 ? '✓ Clean (<15)' : '⚠️ Elevated (>35)'}
            </span>
          </div>

          {/* PM10 */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-semibold">PM10 Dust</span>
              <Wind className="w-3 h-3 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-bold font-mono text-white">{airData.pm10}</span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <span className="text-[9px] text-slate-500 block truncate">Inhalable Aerosol</span>
          </div>

          {/* Ground-level Ozone */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-semibold">Ozone (O₃)</span>
              <Sun className="w-3 h-3 text-yellow-400" />
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-bold font-mono text-white">{airData.ozone}</span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <span className="text-[9px] text-slate-500 block truncate">Photochemical Smog</span>
          </div>

          {/* Nitrogen Dioxide */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-semibold">NO₂ Gas</span>
              <Layers className="w-3 h-3 text-purple-400" />
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-bold font-mono text-white">{airData.no2}</span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <span className="text-[9px] text-slate-500 block truncate">Combustion Exhaust</span>
          </div>

          {/* Ambient Temp & Humidity */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-semibold">Climate</span>
              <Thermometer className="w-3 h-3 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-bold font-mono text-white">
                {airData.temperatureC}°C
              </span>
              <span className="text-[10px] text-slate-400">/ {airData.humidity}% RH</span>
            </div>
            <span className="text-[9px] text-slate-500 block truncate">Microclimate Ambient</span>
          </div>

          {/* UV Index */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] uppercase font-semibold">Solar UV</span>
              <Sun className="w-3 h-3 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-bold font-mono text-amber-300">
                {airData.uvIndex}
              </span>
              <span className="text-[10px] text-slate-400">/ 12</span>
            </div>
            <span className="text-[9px] text-slate-500 block truncate">
              {airData.uvIndex > 6 ? 'High UV' : 'Moderate'}
            </span>
          </div>
        </div>

        {/* 5. Settings / Threshold Drawer (Optional collapsible view) */}
        {showSettingsDrawer && (
          <div className="p-4 bg-slate-950/90 rounded-xl border border-slate-800 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Air Quality Alert Settings
              </span>
              <button
                onClick={() => setShowSettingsDrawer(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">High Pollution Alert Threshold:</span>
                <span className="font-mono font-bold text-cyan-400">AQI ≥ {alertThreshold}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setAlertThreshold(100)}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    alertThreshold === 100
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  AQI ≥ 100 (Sensitive Groups)
                </button>
                <button
                  onClick={() => setAlertThreshold(150)}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    alertThreshold === 150
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  AQI ≥ 150 (Unhealthy Code Red)
                </button>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
                <span className="text-slate-300">Audible Warning Chime:</span>
                <button
                  onClick={() => setAudioChimeEnabled(!audioChimeEnabled)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                    audioChimeEnabled
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {audioChimeEnabled ? 'Enabled (Audio Tone)' : 'Muted'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 6. Action Footer */}
      <div className="p-4 bg-slate-950/60 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Test Trigger Button for User Verification */}
        <button
          onClick={handleTogglePollutionSpike}
          className={`w-full sm:w-auto px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            airData.aqi >= 150
              ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
              : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
          }`}
          title="Toggle high pollution simulation to verify alert triggers"
        >
          <Flame className="w-3.5 h-3.5" />
          <span>
            {airData.aqi >= 150 ? 'Simulate Clean Air' : 'Simulate High Pollution Spike'}
          </span>
        </button>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Detailed Inspector Modal Button */}
          <button
            onClick={() => setShowDetailModal(true)}
            className="flex-1 sm:flex-none px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            <span>Pollution Inspector</span>
          </button>

          {/* Clean Route Navigator */}
          {onNavigateTab && (
            <button
              onClick={() => onNavigateTab('safest_route')}
              className="flex-1 sm:flex-none px-3 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Clean Route</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 7. Detailed Air Quality & Health Inspector Modal */}
      {showDetailModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  <Wind className="w-4 h-4" />
                  Atmospheric & Biometric Health Intelligence
                </div>
                <h2 className="text-xl font-bold text-white mt-1">{airData.locationName}</h2>
                <p className="text-xs text-slate-400">
                  Coordinates: {airData.coordinates.lat.toFixed(4)}°N,{' '}
                  {airData.coordinates.lng.toFixed(4)}°W • Source: Open-Meteo Satellite & Ground Sensors
                </p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Overview & Advisory
              </button>
              <button
                onClick={() => setActiveTab('pollutants')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'pollutants'
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Detailed Pollutants ({airData.pollutants?.length || 5})
              </button>
              <button
                onClick={() => setActiveTab('health_impact')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'health_impact'
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Biometric Correlation
              </button>
            </div>

            {/* Tab: Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400">Composite US EPA AQI</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className={`text-4xl font-black font-mono ${airData.categoryColor}`}>
                        {airData.aqi}
                      </span>
                      <span
                        className={`text-sm font-bold uppercase px-2 py-0.5 rounded ${airData.categoryBg} ${airData.categoryColor}`}
                      >
                        {airData.aqiCategory}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Fine Particulate PM2.5</span>
                    <span className="text-2xl font-bold font-mono text-white mt-1 block">
                      {airData.pm25} µg/m³
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Clinical Health Guidance
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900 p-3 rounded-lg border border-slate-800">
                    {airData.healthAdvisory}
                  </p>
                </div>

                <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    Recommended Activity Mitigations
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {currentAlert.actionableMitigations.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Tab: Pollutants */}
            {activeTab === 'pollutants' && (
              <div className="space-y-3">
                {airData.pollutants?.map((pol) => (
                  <div
                    key={pol.code}
                    className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-200">{pol.name}</span>
                        <span
                          className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded ${
                            pol.status === 'good'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : pol.status === 'moderate'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {pol.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 max-w-md">
                        {pol.description}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-bold font-mono text-white">
                        {pol.value} <span className="text-xs font-normal text-slate-400">{pol.unit}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        Safe guideline: &lt;{pol.safeThreshold} {pol.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab: Biometric Correlation */}
            {activeTab === 'health_impact' && (
              <div className="space-y-4 text-xs text-slate-300">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                  <h4 className="font-bold text-white mb-1 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-rose-400" />
                    Cardiovascular & Autonomic Reflexes
                  </h4>
                  <p className="text-slate-300 leading-relaxed mt-2">
                    {airData.biometricImpact}
                  </p>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Connected Wearable Cross-Validation
                  </h4>
                  <p className="text-slate-400 leading-relaxed">
                    LifeSphere links your ambient AQI telemetry against real-time heart rate from your smartwatch (e.g. Garmin, Pixel Watch, Oura). When outdoor pollution spikes, anomalous heart rate spikes during sedentary periods are flagged to avoid misinterpreting physical stress.
                  </p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
