import React from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Navigation,
  Wind,
  ShieldCheck,
  AlertTriangle,
  Radio,
  Satellite,
  Compass,
  CheckCircle2,
  TrendingDown,
  Layers,
  MapPin,
  Clock,
  Car,
  Footprints,
  Bike,
  Train,
  ArrowRight,
  RefreshCw,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Info,
  Activity,
  Zap,
} from 'lucide-react';
import {
  SatelliteRoutingService,
  RouteScenario,
  CleanRouteComparison,
  SatelliteSignal,
  PollutionHotspot,
} from '../../services/satelliteRoutingService';
import { storage } from '../../services/storage';

const GOOGLE_MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyA4oo7fI-UZG4AembyHFmU_wsi0_4A22Io';

declare const google: any;

/**
 * Polyline overlay helper using standard Google Maps JavaScript API via useMap()
 */
interface PolylineOverlayProps {
  path: { lat: number; lng: number }[];
  strokeColor: string;
  strokeOpacity?: number;
  strokeWeight?: number;
  isDashed?: boolean;
}

const PolylineOverlay: React.FC<PolylineOverlayProps> = ({
  path,
  strokeColor,
  strokeOpacity = 0.9,
  strokeWeight = 5,
  isDashed = false,
}) => {
  const map = useMap();

  React.useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps) return;

    const lineSymbol = {
      path: 'M 0,-1 0,1',
      strokeOpacity: 1,
      scale: 3,
    };

    const polyline = new google.maps.Polyline({
      path,
      strokeColor,
      strokeOpacity: isDashed ? 0 : strokeOpacity,
      strokeWeight,
      icons: isDashed
        ? [
            {
              icon: lineSymbol,
              offset: '0',
              repeat: '16px',
            },
          ]
        : undefined,
      map,
    });

    return () => {
      polyline.setMap(null);
    };
  }, [map, path, strokeColor, strokeOpacity, strokeWeight, isDashed]);

  return null;
};

/**
 * Circle overlay helper for satellite-detected pollution plumes
 */
interface HotspotCircleProps {
  center: { lat: number; lng: number };
  radiusMeters: number;
  fillColor?: string;
}

const HotspotCircle: React.FC<HotspotCircleProps> = ({
  center,
  radiusMeters,
  fillColor = '#F43F5E',
}) => {
  const map = useMap();

  React.useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps) return;

    const circle = new google.maps.Circle({
      center,
      radius: radiusMeters,
      fillColor,
      fillOpacity: 0.18,
      strokeColor: fillColor,
      strokeOpacity: 0.7,
      strokeWeight: 1.5,
      map,
    });

    return () => {
      circle.setMap(null);
    };
  }, [map, center, radiusMeters, fillColor]);

  return null;
};

export const SafestRouteMap: React.FC = () => {
  const scenarios = SatelliteRoutingService.getRouteScenarios();
  const [customScenarios, setCustomScenarios] = React.useState<RouteScenario[]>([]);
  const allScenarios = [...scenarios, ...customScenarios];
  const [activeScenario, setActiveScenario] = React.useState<RouteScenario>(scenarios[0]);
  const [selectedRouteId, setSelectedRouteId] = React.useState<string>(activeScenario.routes[0].id);
  const [customDestInput, setCustomDestInput] = React.useState('');
  const [satellites, setSatellites] = React.useState<SatelliteSignal[]>(
    SatelliteRoutingService.getSatelliteConstellation()
  );
  const [hotspots] = React.useState<PollutionHotspot[]>(SatelliteRoutingService.getPollutionHotspots());
  const [transitMode, setTransitMode] = React.useState<'DRIVING' | 'CYCLING' | 'WALKING'>('DRIVING');
  const [activeBand, setActiveBand] = React.useState<'ALL' | 'NO2' | 'AOD' | 'WIND'>('ALL');
  const [isScanning, setIsScanning] = React.useState(false);
  const [hasQuotaError, setHasQuotaError] = React.useState(false);

  // Live Navigation Simulation state
  const [isNavigating, setIsNavigating] = React.useState(false);
  const [navStepIndex, setNavStepIndex] = React.useState(0);

  const handleGenerateCustomRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customDestInput.trim()) return;
    const newSc = SatelliteRoutingService.generateCustomScenario(customDestInput.trim());
    setCustomScenarios(prev => [newSc, ...prev]);
    setActiveScenario(newSc);
    setSelectedRouteId(newSc.routes[0].id);
    setCustomDestInput('');
    setIsNavigating(false);
    setNavStepIndex(0);
  };

  // Active chosen route
  const activeRoute =
    activeScenario.routes.find((r) => r.id === selectedRouteId) || activeScenario.routes[0];
  const directRoute =
    activeScenario.routes.find((r) => !r.isSafestCleanRoute) || activeScenario.routes[1];

  const inhalationReductionPct = directRoute
    ? SatelliteRoutingService.calculateInhalationReduction(activeRoute, directRoute)
    : 68;

  // Personal biometric inhalation dosage
  const activeDoseUg = SatelliteRoutingService.calculateBiometricDose(
    activeRoute.durationMin,
    activeRoute.peakPm25,
    transitMode,
    transitMode === 'WALKING' ? 94 : transitMode === 'CYCLING' ? 128 : 68
  );
  const directDoseUg = directRoute
    ? SatelliteRoutingService.calculateBiometricDose(
        directRoute.durationMin,
        directRoute.peakPm25,
        transitMode,
        transitMode === 'WALKING' ? 98 : transitMode === 'CYCLING' ? 134 : 70
      )
    : activeDoseUg * 2.8;

  React.useEffect(() => {
    const handleQuotaExceeded = () => {
      setHasQuotaError(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Navigation simulation timer
  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isNavigating) {
      timer = setInterval(() => {
        setNavStepIndex((prev) => {
          if (prev >= activeRoute.waypoints.length - 1) {
            setIsNavigating(false);
            return prev;
          }
          return prev + 1;
        });
      }, 3000);
    }
    return () => clearInterval(timer);
  }, [isNavigating, activeRoute.waypoints.length]);

  const handleScanSatellites = () => {
    setIsScanning(true);
    setTimeout(() => {
      setSatellites((prev) =>
        prev.map((s) => ({
          ...s,
          lastPassTimestamp: 'Just now (Telemetry synced)',
          signalStrengthDbm: Number((-68 - Math.random() * 8).toFixed(1)),
        }))
      );
      setIsScanning(false);
    }, 700);
  };

  const handleSelectScenario = (sc: RouteScenario) => {
    setActiveScenario(sc);
    setSelectedRouteId(sc.routes[0].id);
    setIsNavigating(false);
    setNavStepIndex(0);
  };

  const currentWaypoint = activeRoute.waypoints[navStepIndex] || activeRoute.waypoints[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Tier 2 Quota Banner (as required by Google Maps Platform guidelines) */}
      {hasQuotaError && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm rounded-xl">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-1">
              <Satellite className="w-4 h-4 animate-pulse" />
              Satellite Signals & Atmospheric Emission Dispersion Routing
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              Safest Clean-Air Route Navigation
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-3xl leading-relaxed">
              When your destination or direct transit corridors suffer from hazardous atmospheric pollution, LifeSphere AI analyzes real-time satellite spectral observations (Copernicus Sentinel-5P TROPOMI, NASA MODIS, NOAA GOES-18 ABI) to navigate the safest low-particulate bypass.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleScanSatellites}
              disabled={isScanning}
              className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-cyan-500/20 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning Orbit Constellation...' : 'Scan Satellite Signals'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Satellite Constellation Radar Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {satellites.map((sat) => (
          <div
            key={sat.id}
            className="p-3.5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md flex items-center justify-between hover:border-slate-700 transition-colors"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <h2 className="text-xs font-bold text-white leading-tight truncate max-w-[150px]">
                  {sat.satelliteName.split(' ')[0]} {sat.satelliteName.split(' ')[1]}
                </h2>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">
                Sensor: <span className="text-cyan-300">{sat.sensor.split(' ')[0]}</span> • {sat.altitudeKm} km
              </p>
              <p className="text-[9px] text-slate-500 truncate max-w-[170px]">
                {sat.parametersTracked.slice(0, 2).join(', ')}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] font-mono text-emerald-400 font-bold block">
                {sat.signalStrengthDbm} dBm
              </span>
              <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-mono font-bold">
                {sat.lockStatus}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Destination Atmosphere Pollution Alert Box */}
      {activeScenario.destination.isAtmospherePolluted && (
        <div className="p-5 bg-gradient-to-r from-rose-950/70 via-slate-900 to-slate-950 rounded-2xl border-2 border-rose-500/60 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-rose-400 animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase rounded bg-rose-500 text-slate-950 tracking-wider">
                  SATELLITE ATMOSPHERIC WARNING
                </span>
                <span className="text-xs text-rose-300 font-mono font-bold">
                  Destination AQI: {activeScenario.destination.currentAqi} (Unhealthy)
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Wind: {activeScenario.windDirection} @ {activeScenario.windSpeedKmh} km/h
                </span>
              </div>
              <h2 className="text-sm font-bold text-white mt-1">
                Polluted Atmosphere Detected at: {activeScenario.destination.name}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                {activeScenario.satelliteAlertNotice} Primary pollutant detected by orbital spectrometry: <strong className="text-rose-300">{activeScenario.primaryPollutant}</strong>.
              </p>
            </div>
          </div>

          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-center shrink-0 min-w-[170px]">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Inhaled Toxin Reduction</span>
            <span className="text-2xl font-black font-mono text-emerald-400">-{inhalationReductionPct}%</span>
            <span className="text-[9px] text-emerald-300 block font-medium">via Safest Clean Route</span>
          </div>
        </div>
      )}

      {/* Main Interactive Map & Route Analysis Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Route Selector, Mode Switcher & Dosimeter */}
        <div className="lg:col-span-5 space-y-4">
          {/* Custom Destination Atmosphere Prediction & Route Generator */}
          <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 animate-spin" />
                Custom Destination & Atmosphere Prediction
              </label>
              <span className="text-[10px] text-slate-400 font-mono">Salem, Tamil Nadu</span>
            </div>
            <form onSubmit={handleGenerateCustomRoute} className="flex gap-2">
              <input
                type="text"
                value={customDestInput}
                onChange={(e) => setCustomDestInput(e.target.value)}
                placeholder="Enter destination (e.g. Yercaud Lake, Hasthampatti...)"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs transition-colors shrink-0 shadow-md shadow-cyan-500/20"
              >
                Predict & Route
              </button>
            </form>
          </div>

          {/* Scenario Corridor Selector */}
          <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Select Transit Scenario:
              </label>
              <span className="text-[10px] text-cyan-400 font-mono">{allScenarios.length} Corridors</span>
            </div>
            <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
              {allScenarios.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => handleSelectScenario(sc)}
                  className={`w-full text-left p-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-between ${
                    activeScenario.id === sc.id
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800/60'
                  }`}
                >
                  <span className="truncate pr-2">{sc.title}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 shrink-0 font-bold">
                    AQI {sc.destination.currentAqi}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Transit Mode & Biometric Dosimeter Controls */}
          <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                Transit Mode & Lung Dosimeter
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-medium">Wearable HR Connected</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setTransitMode('DRIVING')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  transitMode === 'DRIVING'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                Driving
              </button>
              <button
                onClick={() => setTransitMode('CYCLING')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  transitMode === 'CYCLING'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                Cycling
              </button>
              <button
                onClick={() => setTransitMode('WALKING')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  transitMode === 'WALKING'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
                Walking
              </button>
            </div>

            {/* Dosimeter Comparison Bar */}
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Selected Route Dose:</span>
                <span className="font-bold text-emerald-400">{activeDoseUg} µg PM2.5</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Direct Plume Path Dose:</span>
                <span className="font-bold text-rose-400">{directDoseUg} µg PM2.5</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (activeDoseUg / directDoseUg) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                {transitMode === 'DRIVING'
                  ? 'Cabin recirculation + clean upwind bypass attenuates 84% of toxic ambient PM2.5 particles.'
                  : 'Open-air breathing in clean upwind corridor prevents direct particulate bronchial infiltration.'}
              </p>
            </div>
          </div>

          {/* Computed Corridors Cards */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider px-1">
              Computed Satellite Route Corridors ({activeScenario.routes.length})
            </h2>

            {activeScenario.routes.map((route) => {
              const isSelected = selectedRouteId === route.id;
              return (
                <div
                  key={route.id}
                  onClick={() => {
                    setSelectedRouteId(route.id);
                    setIsNavigating(false);
                    setNavStepIndex(0);
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? route.isSafestCleanRoute
                        ? 'bg-slate-900 border-emerald-500 shadow-xl ring-1 ring-emerald-500/30'
                        : 'bg-slate-900 border-cyan-500 shadow-xl ring-1 ring-cyan-500/30'
                      : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        {route.isSafestCleanRoute && (
                          <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase rounded bg-emerald-500 text-slate-950">
                            ⭐ RECOMMENDED SAFEST ROUTE
                          </span>
                        )}
                        <span className="text-xs font-bold text-white">{route.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {route.distanceKm} km • {route.durationMin} mins
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-sm font-bold font-mono ${
                          route.avgAqi <= 50
                            ? 'text-emerald-400'
                            : route.avgAqi <= 100
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        AQI {route.avgAqi}
                      </span>
                      <p className="text-[9px] text-slate-500">Average Exposure</p>
                    </div>
                  </div>

                  {/* Micro stats */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/60">
                      <span className="text-[9px] text-slate-400 block">Peak PM2.5</span>
                      <span className="font-bold text-slate-200">{route.peakPm25} µg/m³</span>
                    </div>
                    <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/60">
                      <span className="text-[9px] text-slate-400 block">Inhaled Mass</span>
                      <span className="font-bold text-emerald-400">{route.estimatedInhaledLoadUg} µg</span>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="mt-3 pt-2 border-t border-slate-800/60">
                    <ul className="text-[10px] text-slate-300 space-y-1">
                      {route.satelliteBypassHighlights.slice(0, 2).map((h, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (7 cols): Map Visualization with Google Maps & Live Simulation */}
        <div className="lg:col-span-7 bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-col space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Satellite Clean-Air Corridor Overlay
              </h3>
            </div>

            {/* Spectral Filter Toggle */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[10px] font-mono">
              {(
                [
                  ['ALL', 'Combined'],
                  ['NO2', 'Sentinel NO2'],
                  ['AOD', 'MODIS AOD'],
                  ['WIND', 'GOES Winds'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setActiveBand(id)}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${
                    activeBand === id ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Map Container with explicit CSS height (CF2 compliance) */}
          <div className="w-full h-[450px] rounded-xl overflow-hidden relative border border-slate-800 bg-slate-950">
            <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
              <Map
                mapId="DEMO_MAP_ID"
                defaultCenter={{ lat: activeScenario.origin.lat, lng: activeScenario.origin.lng }}
                defaultZoom={11}
                gestureHandling="cooperative"
                disableDefaultUI={false}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                className="w-full h-full"
              >
                {/* 1. Draw Direct Polluted Route Polyline (Amber/Rose Dashed) */}
                {directRoute && (
                  <PolylineOverlay
                    path={directRoute.pathCoordinates}
                    strokeColor="#F43F5E"
                    strokeWeight={4}
                    strokeOpacity={0.7}
                    isDashed={true}
                  />
                )}

                {/* 2. Draw Safest Clean Route Polyline (Glowing Emerald) */}
                <PolylineOverlay
                  path={activeRoute.pathCoordinates}
                  strokeColor={activeRoute.isSafestCleanRoute ? '#10B981' : '#06B6D4'}
                  strokeWeight={6}
                  strokeOpacity={0.95}
                />

                {/* 3. Draw Satellite-detected Pollution Hotspot Circles */}
                {hotspots.map((h) => (
                  <HotspotCircle
                    key={h.id}
                    center={{ lat: h.lat, lng: h.lng }}
                    radiusMeters={h.radiusMeters}
                    fillColor="#F43F5E"
                  />
                ))}

                {/* Origin Marker */}
                <AdvancedMarker position={{ lat: activeScenario.origin.lat, lng: activeScenario.origin.lng }}>
                  <Pin background="#10B981" glyphColor="#020617" borderColor="#059669" />
                </AdvancedMarker>

                {/* Destination Marker */}
                <AdvancedMarker
                  position={{ lat: activeScenario.destination.lat, lng: activeScenario.destination.lng }}
                >
                  <Pin background="#F43F5E" glyphColor="#FFFFFF" borderColor="#E11D48" />
                </AdvancedMarker>

                {/* Waypoint Markers */}
                {activeRoute.waypoints.map((wp, idx) => (
                  <AdvancedMarker key={idx} position={{ lat: wp.lat, lng: wp.lng }}>
                    <div className="px-1.5 py-0.5 rounded bg-slate-900 border border-emerald-500 text-[9px] font-mono font-bold text-emerald-300 shadow-lg">
                      {wp.label.split(' ')[0]} (AQI {wp.aqi})
                    </div>
                  </AdvancedMarker>
                ))}

                {/* Live Vehicle Simulation Marker */}
                {isNavigating && currentWaypoint && (
                  <AdvancedMarker position={{ lat: currentWaypoint.lat, lng: currentWaypoint.lng }}>
                    <div className="w-8 h-8 rounded-full bg-cyan-400 text-slate-950 font-bold flex items-center justify-center shadow-2xl ring-4 ring-cyan-500/50 animate-bounce">
                      {transitMode === 'DRIVING' ? (
                        <Car className="w-4 h-4" />
                      ) : transitMode === 'CYCLING' ? (
                        <Bike className="w-4 h-4" />
                      ) : (
                        <Footprints className="w-4 h-4" />
                      )}
                    </div>
                  </AdvancedMarker>
                )}
              </Map>
            </APIProvider>

            {/* Satellite Heatmap & Wind Vector HUD Overlay */}
            <div className="absolute bottom-3 left-3 right-3 bg-slate-950/90 backdrop-blur-md p-3 rounded-xl border border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2 z-10">
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4 text-cyan-400" />
                <div>
                  <span className="font-bold text-white block text-[11px]">
                    Wind Vector: {activeScenario.windDirection} @ {activeScenario.windSpeedKmh} km/h
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Upwind bypass navigates 3.2 km clear of the particulate basin
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">
                  Copernicus S5P Locked
                </span>
                <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded">
                  MODIS AOD 0.12 (Clean)
                </span>
              </div>
            </div>
          </div>

          {/* Live Navigation Simulation Toolbar */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-200 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                  Live Clean-Air Navigation Simulator
                </span>
                <p className="text-[11px] text-slate-400">
                  Step through live satellite air quality readings along the route path
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsNavigating(!isNavigating)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                    isNavigating
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20'
                  }`}
                >
                  {isNavigating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isNavigating ? 'Pause Sim' : 'Start Live Sim'}</span>
                </button>
                <button
                  onClick={() => {
                    setIsNavigating(false);
                    setNavStepIndex(0);
                  }}
                  className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800"
                  title="Reset Navigation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Current Active Waypoint Instruction HUD */}
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">
                    STEP {navStepIndex + 1} OF {activeRoute.waypoints.length}
                  </span>
                  <span className="text-xs font-bold text-white">{currentWaypoint.label}</span>
                </div>
                <p className="text-[11px] text-slate-300 font-medium">
                  {currentWaypoint.instruction || 'Follow clean air upwind corridor heading towards destination'}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`text-base font-black font-mono ${
                    currentWaypoint.aqi <= 50
                      ? 'text-emerald-400'
                      : currentWaypoint.aqi <= 100
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  AQI {currentWaypoint.aqi}
                </span>
                <span className="text-[9px] text-slate-400 block font-mono">
                  PM2.5: {currentWaypoint.pm25} µg/m³
                </span>
              </div>
            </div>

            {/* All Waypoint Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {activeRoute.waypoints.map((wp, idx) => (
                <div
                  key={idx}
                  onClick={() => setNavStepIndex(idx)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                    navStepIndex === idx
                      ? 'bg-cyan-500/10 border-cyan-500/50 text-white font-bold'
                      : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 font-mono text-[9px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <span className="truncate max-w-[170px]">{wp.label}</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">
                    AQI {wp.aqi}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
