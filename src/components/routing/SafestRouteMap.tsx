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
  ArrowRight,
  RefreshCw,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Info,
  Activity,
  Zap,
  Volume2,
  CloudRain,
  Sun,
  Thermometer,
  Filter,
  Locate,
  Crosshair,
  HelpCircle,
  Calendar,
  Bell,
  X,
} from 'lucide-react';
import {
  SatelliteRoutingService,
  RouteScenario,
  CleanRouteComparison,
  SatelliteSignal,
  PollutionHotspot,
} from '../../services/satelliteRoutingService';
import { TripSchedulerModal } from './TripSchedulerModal';
import {
  ScheduledTrip,
  getScheduledTrips,
  checkUpcomingScheduledTrips,
} from '../../services/tripSchedulerService';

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
 * DirectionsOverlay using google.maps.DirectionsService & DirectionsRenderer
 * for real road path rendering (matching Google Maps driving/cycling/walking routes).
 */
interface DirectionsOverlayProps {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  travelMode: 'DRIVING' | 'CYCLING' | 'WALKING';
}

const DirectionsOverlay: React.FC<DirectionsOverlayProps> = ({
  origin,
  destination,
  travelMode,
}) => {
  const map = useMap();
  const [directionsRenderer, setDirectionsRenderer] = React.useState<any>(null);

  React.useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps) return;

    const renderer = new google.maps.DirectionsRenderer({
      map,
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#2563EB',
        strokeWeight: 6,
        strokeOpacity: 0.9,
      },
    });

    setDirectionsRenderer(renderer);

    return () => {
      renderer.setMap(null);
    };
  }, [map]);

  React.useEffect(() => {
    if (!directionsRenderer || !map || typeof google === 'undefined' || !google.maps) return;

    const directionsService = new google.maps.DirectionsService();
    const gMode =
      travelMode === 'CYCLING'
        ? google.maps.TravelMode.BICYCLING
        : travelMode === 'WALKING'
        ? google.maps.TravelMode.WALKING
        : google.maps.TravelMode.DRIVING;

    directionsService.route(
      {
        origin,
        destination,
        travelMode: gMode,
      },
      (result: any, status: any) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          directionsRenderer.setDirections(result);
        } else {
          directionsRenderer.setDirections({ routes: [] });
        }
      }
    );
  }, [directionsRenderer, origin.lat, origin.lng, destination.lat, destination.lng, travelMode, map]);

  return null;
};

/**
 * Circle overlay helper for satellite-detected pollution plumes or noise zones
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

/**
 * Map Legend Component explaining AQI, Noise Level (dB), and Traffic indicators
 */
const MapLegend: React.FC<{ activeOverlay: 'AQI' | 'TRAFFIC' | 'NOISE' }> = ({ activeOverlay }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="absolute top-3 right-3 z-20 max-w-xs bg-slate-950/95 backdrop-blur-md p-2.5 rounded-xl border border-slate-800 text-[11px] shadow-2xl space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="font-bold text-slate-200 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
          Map Legend ({activeOverlay})
        </span>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-[10px] text-cyan-400 hover:text-cyan-300 font-mono font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800 transition-colors"
        >
          {isOpen ? 'Collapse ✖' : 'Expand 🔍'}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-2 font-mono pt-1 border-t border-slate-800">
          {activeOverlay === 'AQI' && (
            <div className="space-y-1">
              <span className="text-[10px] font-sans font-semibold text-slate-400 block">Air Quality Index (AQI)</span>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> 0-50 Good
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 51-100 Mod
                </span>
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> &gt;100 High
                </span>
              </div>
            </div>
          )}

          {activeOverlay === 'TRAFFIC' && (
            <div className="space-y-1">
              <span className="text-[10px] font-sans font-semibold text-slate-400 block">Traffic Flow Density</span>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Clear
                </span>
                <span className="flex items-center gap-1.5 text-orange-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Moderate
                </span>
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Heavy Jam
                </span>
              </div>
            </div>
          )}

          {activeOverlay === 'NOISE' && (
            <div className="space-y-1">
              <span className="text-[10px] font-sans font-semibold text-slate-400 block">Ambient Noise (Decibels dB)</span>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-cyan-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> &lt;55 dB Quiet
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 55-70 dB Moderate
                </span>
                <span className="flex items-center gap-1.5 text-purple-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> &gt;70 dB Loud
                </span>
              </div>
            </div>
          )}

          <div className="pt-1.5 border-t border-slate-800 text-[9px] text-slate-400 font-sans flex items-center justify-between">
            <span>Dashed: Highway Plume</span>
            <span>Solid: Clean Bypass</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const SafestRouteMap: React.FC = () => {
  const scenarios = SatelliteRoutingService.getRouteScenarios();
  const [customScenarios, setCustomScenarios] = React.useState<RouteScenario[]>([]);
  const allScenarios = [...scenarios, ...customScenarios];
  const [activeScenario, setActiveScenario] = React.useState<RouteScenario>(scenarios[0]);
  const [selectedRouteId, setSelectedRouteId] = React.useState<string>(activeScenario.routes[0].id);
  const [satellites, setSatellites] = React.useState<SatelliteSignal[]>(
    SatelliteRoutingService.getSatelliteConstellation()
  );
  const [hotspots] = React.useState<PollutionHotspot[]>(SatelliteRoutingService.getPollutionHotspots());
  const [transitMode, setTransitMode] = React.useState<'DRIVING' | 'CYCLING' | 'WALKING'>('DRIVING');
  const [isScanning, setIsScanning] = React.useState(false);
  const [hasQuotaError, setHasQuotaError] = React.useState(false);

  // New Requirements State
  // 1. Real-time Browser Geolocation State
  const [userLocation, setUserLocation] = React.useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = React.useState(false);
  const [locationError, setLocationError] = React.useState<string | null>(null);
  const [usingLiveLocation, setUsingLiveLocation] = React.useState(false);

  // 2. User Pathing Refinement Criteria Toggles
  const [avoidHighPollution, setAvoidHighPollution] = React.useState(true);
  const [minimizeNoise, setMinimizeNoise] = React.useState(true);
  const [avoidSteepIncline, setAvoidSteepIncline] = React.useState(false);

  // Route Prioritization Preset
  const [routePreference, setRoutePreference] = React.useState<'Lowest Pollution' | 'Minimal Noise' | 'Fastest Traffic'>('Lowest Pollution');

  // 3. Map Overlay Controls: 'AQI' | 'TRAFFIC' | 'NOISE'
  const [mapOverlay, setMapOverlay] = React.useState<'AQI' | 'TRAFFIC' | 'NOISE'>('AQI');

  // Live Navigation Simulation state
  const [isNavigating, setIsNavigating] = React.useState(false);
  const [navStepIndex, setNavStepIndex] = React.useState(0);

  // Future Clean-Air Trip Scheduling & Local Notification Reminders
  const [isSchedulerOpen, setIsSchedulerOpen] = React.useState(false);
  const [activeTripReminder, setActiveTripReminder] = React.useState<ScheduledTrip | null>(null);
  const [scheduledTripsCount, setScheduledTripsCount] = React.useState<number>(() => getScheduledTrips().length);

  // Background evaluation interval for upcoming scheduled trips (checks every 8s)
  React.useEffect(() => {
    checkUpcomingScheduledTrips();
    const interval = setInterval(() => {
      checkUpcomingScheduledTrips();
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Listen for scheduled trip reminder triggers and storage changes
  React.useEffect(() => {
    const handleReminderTriggered = (e: any) => {
      if (e.detail?.trip) {
        setActiveTripReminder(e.detail.trip);
      }
    };

    const handleTripsChanged = (e: any) => {
      if (e.detail) {
        setScheduledTripsCount(e.detail.length);
      } else {
        setScheduledTripsCount(getScheduledTrips().length);
      }
    };

    window.addEventListener('lifesphere_trip_reminder_triggered', handleReminderTriggered);
    window.addEventListener('lifesphere_trips_updated', handleTripsChanged);

    return () => {
      window.removeEventListener('lifesphere_trip_reminder_triggered', handleReminderTriggered);
      window.removeEventListener('lifesphere_trips_updated', handleTripsChanged);
    };
  }, []);

  // Custom GPS Location Input state
  const [customLatInput, setCustomLatInput] = React.useState('11.6558');
  const [customLngInput, setCustomLngInput] = React.useState('78.1381');
  const [customLocationName, setCustomLocationName] = React.useState('Live GPS Pin');

  // Apply Live Location Pin & trigger route recalculation
  const applyLiveLocationPin = (lat: number, lng: number, labelName: string) => {
    const livePos = { lat, lng };
    setUserLocation(livePos);
    setUsingLiveLocation(true);
    setIsLocating(false);
    setLocationError(null);

    // Dynamically generate clean-air scenario from user's live coordinates & target destination
    const targetDestName = activeScenario.destination?.name || 'Clean Air Sanctuary';
    const liveScenario = SatelliteRoutingService.generateCustomScenario(
      targetDestName,
      labelName,
      lat,
      lng
    );

    setCustomScenarios((prev) => [liveScenario, ...prev]);
    setActiveScenario(liveScenario);
    setSelectedRouteId(liveScenario.routes[0].id);
    setIsNavigating(false);
    setNavStepIndex(0);
  };

  // Request & Update Browser Location with automatic route re-calculation & explicit error fallback
  const requestLiveLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation API is not supported by your browser environment. Please set your starting point manually below.');
      return;
    }
    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        applyLiveLocationPin(
          position.coords.latitude,
          position.coords.longitude,
          'Live GPS Position'
        );
      },
      (err) => {
        setIsLocating(false);
        const msg = err.message || '';
        if (err.code === 1 || msg.toLowerCase().includes('permissions policy') || msg.toLowerCase().includes('denied')) {
          setLocationError('Location Permission Denied / Policy Restricted: Browser location access is blocked or disabled in this preview window. You can manually select your starting point below to trigger route recalculation.');
        } else if (err.code === 2) {
          setLocationError('Position Unavailable: Unable to detect device coordinates. Please select your starting point manually below.');
        } else if (err.code === 3) {
          setLocationError('Geolocation Timeout: Request timed out fetching GPS signal. Try again or select a starting point manually below.');
        } else {
          setLocationError(`Geolocation Notice (${msg}). Select your starting point manually below:`);
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  // Custom Origin & Destination Inputs
  const [customOriginInput, setCustomOriginInput] = React.useState('Salem Junction Station');
  const [customDestInput, setCustomDestInput] = React.useState('Yercaud Lake Sanctuary');
  const [manualOriginInput, setManualOriginInput] = React.useState('');

  const handleGenerateCustomRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customDestInput.trim()) return;
    const orig = customOriginInput.trim() || 'Salem Junction Station';
    const dest = customDestInput.trim();

    if (typeof google !== 'undefined' && google.maps && google.maps.Geocoder) {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: dest }, (results: any, status: any) => {
        let destLat: number | undefined;
        let destLng: number | undefined;
        if (status === 'OK' && results && results[0]) {
          destLat = results[0].geometry.location.lat();
          destLng = results[0].geometry.location.lng();
        }

        geocoder.geocode({ address: orig }, (origResults: any, origStatus: any) => {
          let origLat: number | undefined;
          let origLng: number | undefined;
          if (origStatus === 'OK' && origResults && origResults[0]) {
            origLat = origResults[0].geometry.location.lat();
            origLng = origResults[0].geometry.location.lng();
          }

          const newSc = SatelliteRoutingService.generateCustomScenario(dest, orig, origLat, origLng, destLat, destLng);
          setCustomScenarios((prev) => [newSc, ...prev]);
          setActiveScenario(newSc);
          setSelectedRouteId(newSc.routes[0].id);
          setIsNavigating(false);
          setNavStepIndex(0);
        });
      });
    } else {
      const newSc = SatelliteRoutingService.generateCustomScenario(dest, orig);
      setCustomScenarios((prev) => [newSc, ...prev]);
      setActiveScenario(newSc);
      setSelectedRouteId(newSc.routes[0].id);
      setIsNavigating(false);
      setNavStepIndex(0);
    }
  };

  const handleManualFallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualOriginInput.trim()) return;
    const targetDest = activeScenario.destination?.name || 'Clean Air Sanctuary';
    const newSc = SatelliteRoutingService.generateCustomScenario(targetDest, manualOriginInput.trim());
    setCustomScenarios((prev) => [newSc, ...prev]);
    setActiveScenario(newSc);
    setSelectedRouteId(newSc.routes[0].id);
    setUsingLiveLocation(true);
    setIsNavigating(false);
    setNavStepIndex(0);
    setLocationError(null);
  };

  // Launch and navigate a scheduled trip directly from a reminder or trip list
  const handleSelectScheduledRoute = (trip: ScheduledTrip) => {
    const sc = SatelliteRoutingService.generateCustomScenario(
      trip.destinationName,
      trip.originName,
      trip.originCoords.lat,
      trip.originCoords.lng
    );
    setCustomScenarios((prev) => [sc, ...prev]);
    setActiveScenario(sc);
    setSelectedRouteId(sc.routes[0].id);
    setCustomOriginInput(trip.originName);
    setCustomDestInput(trip.destinationName);
    setTransitMode(
      trip.transitMode === 'CAR' ? 'DRIVING' : trip.transitMode === 'BIKE' ? 'CYCLING' : 'WALKING'
    );
    setRoutePreference(trip.routePreference);
    setAvoidHighPollution(trip.avoidHighPollution);
    setMinimizeNoise(trip.minimizeNoise);
    setAvoidSteepIncline(trip.avoidSteepIncline);
    setIsNavigating(false);
    setNavStepIndex(0);
    setActiveTripReminder(null);
  };

  // Active chosen route
  const activeRoute =
    activeScenario.routes.find((r) => r.id === selectedRouteId) || activeScenario.routes[0];
  const directRoute =
    activeScenario.routes.find((r) => !r.isSafestCleanRoute) || activeScenario.routes[1];

  const inhalationReductionPct = directRoute
    ? SatelliteRoutingService.calculateInhalationReduction(activeRoute, directRoute)
    : 68;

  // AI Cumulative PM2.5 Exposure Prediction Model
  // Formula: Exposure (ug*min/m3) = Duration * Peak_PM2.5 * ModeMultiplier
  const modeMultiplier = transitMode === 'DRIVING' ? 0.35 : transitMode === 'CYCLING' ? 2.2 : 1.8;
  const cumulativePm25Exposure = Math.round(
    activeRoute.durationMin * activeRoute.peakPm25 * modeMultiplier * 10
  );
  const directCumulativePm25Exposure = directRoute
    ? Math.round(directRoute.durationMin * directRoute.peakPm25 * modeMultiplier * 10)
    : cumulativePm25Exposure * 2.8;

  // Personal biometric inhalation dosage in ug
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

  // Auto-prompt browser geolocation on component mount
  React.useEffect(() => {
    requestLiveLocation();
  }, []);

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

  // Route matching and scoring algorithm
  const getRouteMatchScore = React.useCallback(
    (route: CleanRouteComparison) => {
      let score = 100;
      if (avoidHighPollution) {
        score -= route.avgAqi * 0.45;
        if (route.dustIndex === 'HIGH') score -= 20;
      }
      if (minimizeNoise) {
        score -= (route.avgNoiseDb || 45) * 0.4;
      }
      if (avoidSteepIncline) {
        score -= (route.maxInclinePct || 2.5) * 9;
        score -= (route.elevationGainM || 30) * 0.15;
      }
      if (routePreference === 'Fastest Traffic') {
        score -= route.durationMin * 1.2;
      }
      return score;
    },
    [avoidHighPollution, minimizeNoise, avoidSteepIncline, routePreference]
  );

  // Auto-switch to highest scoring route when criteria toggles change
  React.useEffect(() => {
    if (!activeScenario.routes.length) return;
    const scores = activeScenario.routes.map((r) => ({
      id: r.id,
      score: getRouteMatchScore(r),
    }));
    scores.sort((a, b) => b.score - a.score);
    if (scores[0] && scores[0].id !== selectedRouteId) {
      setSelectedRouteId(scores[0].id);
      setIsNavigating(false);
      setNavStepIndex(0);
    }
  }, [avoidHighPollution, minimizeNoise, avoidSteepIncline, routePreference, activeScenario.id, getRouteMatchScore]);

  // Route preference badges
  const getPreferenceBadges = (route: CleanRouteComparison) => {
    const badges: { text: string; bg: string }[] = [];

    const scores = activeScenario.routes.map((r) => ({ id: r.id, score: getRouteMatchScore(r) }));
    scores.sort((a, b) => b.score - a.score);
    if (scores[0]?.id === route.id) {
      badges.push({ text: '⭐ BEST CRITERIA MATCH', bg: 'bg-emerald-500 text-slate-950 font-black' });
    }

    if (avoidHighPollution) {
      if (route.avgAqi <= 40) {
        badges.push({ text: '🛡️ CLEAN AIR (<40 AQI)', bg: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' });
      } else if (route.avgAqi > 100) {
        badges.push({ text: '⚠️ HIGH POLLUTION', bg: 'bg-rose-500/20 text-rose-300 border border-rose-500/30' });
      }
    }

    if (minimizeNoise) {
      if ((route.avgNoiseDb || 45) <= 42) {
        badges.push({ text: '🔇 QUIET (<42 dB)', bg: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' });
      } else if ((route.avgNoiseDb || 45) >= 70) {
        badges.push({ text: '⚠️ LOUD TRAFFIC', bg: 'bg-purple-500/20 text-purple-300 border border-purple-500/30' });
      }
    }

    if (avoidSteepIncline) {
      if ((route.maxInclinePct || 2.5) <= 2.0) {
        badges.push({ text: '⛰️ GENTLE INCLINE (≤2%)', bg: 'bg-teal-500/20 text-teal-300 border border-teal-500/30' });
      } else if ((route.maxInclinePct || 2.5) >= 5.0) {
        badges.push({ text: '⚠️ STEEP SLOPE (≥5%)', bg: 'bg-amber-500/20 text-amber-300 border border-amber-500/30' });
      }
    }

    return badges;
  };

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

      {/* Header Banner & Live Geolocation Control */}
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
              onClick={() => setIsSchedulerOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-cyan-500/20 active:scale-95"
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule Future Trip</span>
              {scheduledTripsCount > 0 && (
                <span className="bg-slate-950 text-cyan-300 text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold">
                  {scheduledTripsCount}
                </span>
              )}
            </button>

            <button
              onClick={requestLiveLocation}
              disabled={isLocating}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
            >
              <Locate className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? 'Requesting Location...' : usingLiveLocation ? '📍 Live GPS Active' : 'Use Live Location'}</span>
            </button>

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

        {/* Live Location Status / Error Notice & Interactive Pin Selector */}
        {locationError && (
          <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 space-y-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">{locationError}</p>
                <p className="text-[11px] text-slate-300">
                  Select a live location pin below to set your exact origin and trigger instant clean-air route recalculation:
                </p>
              </div>
            </div>

            {/* Manual Location Search Entry Field (Fallback for Geolocation API) */}
            <form onSubmit={handleManualFallbackSubmit} className="pt-2 border-t border-amber-500/20 space-y-1.5">
              <label className="text-[10px] font-bold text-slate-200 uppercase font-mono flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                Manual Location Search Entry (Fallback for Geolocation API):
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={manualOriginInput}
                  onChange={(e) => setManualOriginInput(e.target.value)}
                  placeholder="Enter your origin address, city or landmark (e.g. Central Terminal, Indiranagar, Home...)"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-sans"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-colors shrink-0 flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Set Origin & Recalculate</span>
                </button>
              </div>
            </form>



            {/* Custom Lat/Lng Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const lat = parseFloat(customLatInput);
                const lng = parseFloat(customLngInput);
                if (!isNaN(lat) && !isNaN(lng)) {
                  applyLiveLocationPin(lat, lng, customLocationName || 'Custom Location Pin');
                }
              }}
              className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-500/20"
            >
              <span className="text-[10px] font-bold text-slate-300 uppercase font-mono">Custom GPS Coordinates:</span>
              <input
                type="text"
                value={customLatInput}
                onChange={(e) => setCustomLatInput(e.target.value)}
                placeholder="Lat"
                className="w-24 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs font-mono text-white"
              />
              <input
                type="text"
                value={customLngInput}
                onChange={(e) => setCustomLngInput(e.target.value)}
                placeholder="Lng"
                className="w-24 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs font-mono text-white"
              />
              <button
                type="submit"
                className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs transition-colors"
              >
                Set Coordinates & Recalculate
              </button>
            </form>
          </div>
        )}

        {usingLiveLocation && userLocation && (
          <div className="mt-3 p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center justify-between gap-2 font-mono">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Live GPS Position Active: {userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)} • Clean-air route recalculated
              </span>
            </div>
            <button
              onClick={requestLiveLocation}
              className="text-[10px] text-cyan-300 hover:text-white underline font-sans"
            >
              Change Origin
            </button>
          </div>
        )}
      </div>

      {/* Active Scheduled Trip Departure Reminder Notification Banner */}
      {activeTripReminder && (
        <div className="p-4 sm:p-5 bg-gradient-to-r from-cyan-950/90 via-slate-900/95 to-slate-900/95 border-2 border-cyan-400/80 rounded-2xl shadow-2xl shadow-cyan-500/10 animate-in slide-in-from-top-3 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/30 border border-cyan-400 flex items-center justify-center text-cyan-300 shrink-0 animate-bounce">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
                    Clean-Air Departure Window Reminder
                  </span>
                  <span className="text-[10px] bg-cyan-400 text-slate-950 font-black px-2 py-0.2 rounded-full font-mono">
                    SCHEDULED TRIP DUE
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                  {activeTripReminder.transitMode === 'CAR' ? '🚗' : activeTripReminder.transitMode === 'BIKE' ? '🚴' : '🚶'}{' '}
                  {activeTripReminder.originName} ➔ {activeTripReminder.destinationName}
                </h4>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mt-1">
                  <span>
                    Projected Air Quality:{' '}
                    <strong style={{ color: activeTripReminder.projection.categoryColor }}>
                      {activeTripReminder.projection.projectedAqi} AQI ({activeTripReminder.projection.category})
                    </strong>
                  </span>
                  <span>•</span>
                  <span>
                    PM2.5: <strong className="text-white">{activeTripReminder.projection.projectedPm25} µg/m³</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Weather: <strong className="text-white">{activeTripReminder.projection.weather.tempC}°C ({activeTripReminder.projection.weather.condition})</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <button
                onClick={() => handleSelectScheduledRoute(activeTripReminder)}
                className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Navigate This Route Now</span>
              </button>
              <button
                onClick={() => setActiveTripReminder(null)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="text-[11px] text-cyan-200 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5">
              <span>💡</span>
              <span>{activeTripReminder.projection.healthAdvisory}</span>
            </span>
            <span className="text-emerald-400 font-semibold shrink-0">
              {activeTripReminder.projection.cleanestWindowRecommendation}
            </span>
          </div>
        </div>
      )}

      {/* Weather Conditions along Calculated Route Widget */}
      <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
            <Sun className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                Predicted Route Weather Assessment
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Real-time Satellite Atmosphere</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                {transitMode === 'WALKING' ? 'Pedestrian Advisory' : transitMode === 'CYCLING' ? 'Cycling Aerodynamics' : 'Vehicle Cabin Advisory'}
              </span>
            </div>
            <h2 className="text-xs font-bold text-white mt-0.5">
              Clear Skies & Gentle Breeze • Ideal Route Atmosphere
            </h2>
            <p className="text-[11px] text-slate-300 max-w-2xl leading-relaxed">
              {transitMode === 'WALKING'
                ? `Walking corridor has mild 12% precip risk and low road dust. Gentle slopes along ${activeRoute.name} ensure minimal cardiovascular strain.`
                : transitMode === 'CYCLING'
                ? `Cycling route benefits from 14 km/h tailwinds and flat ${activeRoute.maxInclinePct || 2.5}% gradient. Zero heavy dust plumes detected.`
                : `Driving corridor clear of adverse storms. Tailwinds disperse ground emissions; cabin HEPA recirculate recommended on highway crossings.`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center shrink-0 font-mono text-xs">
          <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[9px] text-slate-400 uppercase block font-sans">Temp</span>
            <span className="font-bold text-white flex items-center justify-center gap-1">
              <Thermometer className="w-3 h-3 text-amber-400" /> 28°C
            </span>
          </div>
          <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[9px] text-slate-400 uppercase block font-sans">Precip</span>
            <span className="font-bold text-cyan-300 flex items-center justify-center gap-1">
              <CloudRain className="w-3 h-3 text-cyan-400" /> 12%
            </span>
          </div>
          <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[9px] text-slate-400 uppercase block font-sans">Wind</span>
            <span className="font-bold text-emerald-300 flex items-center justify-center gap-1">
              <Wind className="w-3 h-3 text-emerald-400" /> 14 km/h
            </span>
          </div>
          <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[9px] text-slate-400 uppercase block font-sans">Humidity</span>
            <span className="font-bold text-indigo-300 flex items-center justify-center gap-1">
              54%
            </span>
          </div>
          <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[9px] text-slate-400 uppercase block font-sans">Dust Level</span>
            <span className="font-bold text-teal-300 flex items-center justify-center gap-1">
              {activeRoute.dustIndex || 'LOW'}
            </span>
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
        {/* Left Column (5 cols): Controls, User Preferences & AI PM2.5 Prediction */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active Scenario Corridor Quick Selector */}
          <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Active Route Scenario Corridors ({allScenarios.length})
            </span>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {allScenarios.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => handleSelectScenario(sc)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between ${
                    activeScenario.id === sc.id
                      ? 'bg-cyan-500/15 border-cyan-500/60 text-white font-bold shadow-md'
                      : 'bg-slate-950/70 border-slate-800/80 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <div className="truncate max-w-[240px]">
                    <span className="block truncate">{sc.title}</span>
                    <span className="text-[9px] text-slate-500 font-mono block">
                      {sc.origin.name} ➔ {sc.destination.name}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      sc.destination.currentAqi > 100
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    AQI {sc.destination.currentAqi}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Origin & Destination Route Generator Panel */}
          <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                Custom Clean-Air Route Search (Any Location)
              </label>
              <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                Custom Origin Active
              </span>
            </div>

            <form onSubmit={handleGenerateCustomRoute} className="space-y-2">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Origin (From):</span>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                  <input
                    type="text"
                    value={customOriginInput}
                    onChange={(e) => setCustomOriginInput(e.target.value)}
                    placeholder="Enter origin location (e.g. Home, Chennai, Bangalore...)"
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Destination (To):</span>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                  <input
                    type="text"
                    value={customDestInput}
                    onChange={(e) => setCustomDestInput(e.target.value)}
                    placeholder="Enter destination (e.g. Yercaud Lake, Tech Park...)"
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold rounded-xl text-xs transition-colors shrink-0 shadow-md shadow-cyan-500/20 flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Predict Atmosphere & Calculate Route</span>
              </button>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-slate-400">Planning travel for a future time?</span>
                <button
                  type="button"
                  onClick={() => setIsSchedulerOpen(true)}
                  className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 underline underline-offset-2"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Schedule Trip & Set Alert →</span>
                </button>
              </div>
            </form>
          </div>

          {/* User-Toggleable Pathing Refinement Criteria & Route Preferences */}
          <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-cyan-400" />
                Refined Pathing Criteria Toggles
              </span>
              <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">
                Dynamic Routing
              </span>
            </div>

            {/* 3 Explicit Toggles: 'Avoid High Pollution', 'Minimize Noise', 'Avoid Steep Incline' */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setAvoidHighPollution(!avoidHighPollution)}
                className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                  avoidHighPollution
                    ? 'bg-emerald-500/15 border-emerald-500/60 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${avoidHighPollution ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'}`}>
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className={`text-xs font-bold block ${avoidHighPollution ? 'text-white' : 'text-slate-300'}`}>
                      Avoid High Pollution
                    </span>
                    <span className="text-[10px] text-slate-400 block font-sans">
                      Bypass PM2.5, NO2 & industrial emission plumes
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${avoidHighPollution ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                  {avoidHighPollution ? 'ACTIVE' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMinimizeNoise(!minimizeNoise)}
                className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                  minimizeNoise
                    ? 'bg-cyan-500/15 border-cyan-500/60 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${minimizeNoise ? 'bg-cyan-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'}`}>
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className={`text-xs font-bold block ${minimizeNoise ? 'text-white' : 'text-slate-300'}`}>
                      Minimize Noise
                    </span>
                    <span className="text-[10px] text-slate-400 block font-sans">
                      Route via quiet acoustic buffers (&lt;45 dB) avoiding highways
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${minimizeNoise ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                  {minimizeNoise ? 'ACTIVE' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAvoidSteepIncline(!avoidSteepIncline)}
                className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                  avoidSteepIncline
                    ? 'bg-amber-500/15 border-amber-500/60 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${avoidSteepIncline ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'}`}>
                    <TrendingDown className="w-4 h-4" />
                  </div>
                  <div>
                    <span className={`text-xs font-bold block ${avoidSteepIncline ? 'text-white' : 'text-slate-300'}`}>
                      Avoid Steep Incline
                    </span>
                    <span className="text-[10px] text-slate-400 block font-sans">
                      Gentle gradient (&lt;2% grade) for cycling, walking & low strain
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${avoidSteepIncline ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                  {avoidSteepIncline ? 'ACTIVE' : 'OFF'}
                </span>
              </button>
            </div>

            {/* Prioritization Preset Buttons */}
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                Priority Focus Mode:
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['Lowest Pollution', 'Minimal Noise', 'Fastest Traffic'] as const).map((pref) => (
                  <button
                    key={pref}
                    onClick={() => setRoutePreference(pref)}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold text-center transition-all ${
                      routePreference === pref
                        ? 'bg-cyan-500 text-slate-950 shadow-md'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Transit Mode Selector */}
          <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                Transit Mode Selection
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-medium">Wearable Synced</span>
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
                Car 🚗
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
                Bike 🚴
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
                Walking 🚶
              </button>
            </div>
          </div>

          {/* AI-Based Cumulative PM2.5 Exposure Prediction Model */}
          <div className="p-4 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 rounded-2xl border border-cyan-500/40 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                AI Cumulative PM2.5 Exposure Prediction Model
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">
                {transitMode} Multiplier ({modeMultiplier}x)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Trip Cumulative PM2.5</span>
                <span className="text-base font-black text-emerald-400">
                  {cumulativePm25Exposure} <span className="text-[10px]">µg·min/m³</span>
                </span>
                <span className="text-[9px] text-emerald-300 block font-sans">Safest Clean Route</span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Direct Highway Plume</span>
                <span className="text-base font-black text-rose-400">
                  {directCumulativePm25Exposure} <span className="text-[10px]">µg·min/m³</span>
                </span>
                <span className="text-[9px] text-rose-300 block font-sans">Unoptimized Corridor</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Inhaled Particle Load:</span>
                <span className="font-bold text-emerald-400">{activeDoseUg} µg PM2.5</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, (cumulativePm25Exposure / Math.max(1, directCumulativePm25Exposure)) * 100)}%`,
                  }}
                />
              </div>
              <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
                {transitMode === 'DRIVING'
                  ? 'Cabin recirculating HEPA filtration + clean upwind bypass mitigates 84% of airborne PM2.5 particulate mass.'
                  : 'Open-air transit along green forest contour prevents direct pulmonary inflammation and cardiovascular surge.'}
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
              const badges = getPreferenceBadges(route);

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
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        {badges.map((b, i) => (
                          <span key={i} className={`px-2 py-0.5 text-[9px] font-bold rounded ${b.bg}`}>
                            {b.text}
                          </span>
                        ))}
                        <span className="text-xs font-bold text-white block mt-0.5">{route.name}</span>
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
                      <p className="text-[9px] text-slate-500">Avg Exposure</p>
                    </div>
                  </div>

                  {/* 4 Micro stats: Peak PM2.5, Noise, Incline/Slope, Inhaled Load */}
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                    <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/60">
                      <span className="text-[9px] text-slate-400 block font-sans">Peak PM2.5</span>
                      <span className="font-bold text-slate-200">{route.peakPm25} µg/m³</span>
                    </div>
                    <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/60">
                      <span className="text-[9px] text-slate-400 block font-sans">Noise Level</span>
                      <span className="font-bold text-cyan-400">{route.avgNoiseDb || 45} dB</span>
                    </div>
                    <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/60">
                      <span className="text-[9px] text-slate-400 block font-sans">Max Slope</span>
                      <span className={`font-bold ${(route.maxInclinePct || 2.5) > 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {route.maxInclinePct || 2.5}%
                      </span>
                    </div>
                    <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/60">
                      <span className="text-[9px] text-slate-400 block font-sans">Inhaled Load</span>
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

        {/* Right Column (7 cols): Map Visualization with Layer Controls & Legend */}
        <div className="lg:col-span-7 bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-col space-y-4">
          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Interactive Map & Atmosphere Overlays
                </h3>
                <span className="text-[10px] text-slate-400 font-mono block">
                  Live Satellite Telemetry Layer Active
                </span>
              </div>
            </div>

            {/* Map Layer Controls: Toggle 'Real-time AQI' | 'Traffic Heatmap' | 'Noise Pollution' */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-[10px] font-mono shrink-0">
              <span className="text-slate-400 px-1.5 text-[9px] font-sans font-semibold">Overlay:</span>
              {(
                [
                  ['AQI', 'Real-time AQI'],
                  ['TRAFFIC', 'Traffic Heatmap'],
                  ['NOISE', 'Noise Pollution'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setMapOverlay(id)}
                  className={`px-2.5 py-1 rounded-lg transition-colors font-bold ${
                    mapOverlay === id ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Map Container with explicit CSS height & Map Legend Overlay */}
          <div className="w-full h-[470px] rounded-xl overflow-hidden relative border border-slate-800 bg-slate-950">
            {/* Map Legend Overlay */}
            <MapLegend activeOverlay={mapOverlay} />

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
                {/* Real Google Maps Directions Road Routing Overlay */}
                <DirectionsOverlay
                  origin={{ lat: activeScenario.origin.lat, lng: activeScenario.origin.lng }}
                  destination={{ lat: activeScenario.destination.lat, lng: activeScenario.destination.lng }}
                  travelMode={transitMode}
                />

                {/* 1. Draw Direct Polluted Route Polyline (Rose Dashed) */}
                {directRoute && (
                  <PolylineOverlay
                    path={directRoute.pathCoordinates}
                    strokeColor={mapOverlay === 'NOISE' ? '#A855F7' : mapOverlay === 'TRAFFIC' ? '#F97316' : '#F43F5E'}
                    strokeWeight={4}
                    strokeOpacity={0.7}
                    isDashed={true}
                  />
                )}

                {/* 2. Draw Safest Clean Route Polyline */}
                <PolylineOverlay
                  path={activeRoute.pathCoordinates}
                  strokeColor={activeRoute.isSafestCleanRoute ? '#10B981' : '#06B6D4'}
                  strokeWeight={6}
                  strokeOpacity={0.95}
                />

                {/* 3. Render Overlays Based on User Toggle */}
                {mapOverlay === 'AQI' &&
                  hotspots.map((h) => (
                    <HotspotCircle
                      key={h.id}
                      center={{ lat: h.lat, lng: h.lng }}
                      radiusMeters={h.radiusMeters}
                      fillColor="#F43F5E"
                    />
                  ))}

                {mapOverlay === 'TRAFFIC' &&
                  hotspots.map((h) => (
                    <HotspotCircle
                      key={`traffic_${h.id}`}
                      center={{ lat: h.lat, lng: h.lng }}
                      radiusMeters={h.radiusMeters * 0.8}
                      fillColor="#F97316"
                    />
                  ))}

                {mapOverlay === 'NOISE' &&
                  hotspots.map((h) => (
                    <HotspotCircle
                      key={`noise_${h.id}`}
                      center={{ lat: h.lat, lng: h.lng }}
                      radiusMeters={h.radiusMeters * 0.6}
                      fillColor="#A855F7"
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
                {activeRoute.waypoints.map((wp, idx) => {
                  const cleanLabel = wp.label
                    .replace(/^Origin\s*\(/i, '')
                    .replace(/^Destination\s*\(/i, '')
                    .replace(/\)$/, '')
                    .trim();
                  const displayLabel = cleanLabel.length > 22 ? cleanLabel.slice(0, 20) + '…' : cleanLabel;

                  return (
                    <AdvancedMarker key={idx} position={{ lat: wp.lat, lng: wp.lng }}>
                      <div className="px-2 py-1 rounded-lg bg-slate-950/90 backdrop-blur-md border border-emerald-500/80 text-[10px] font-mono font-bold text-emerald-300 shadow-xl flex items-center gap-1.5 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span>{displayLabel}</span>
                        <span className="px-1 py-0.2 rounded bg-slate-800 text-cyan-300 text-[9px]">
                          {mapOverlay === 'NOISE'
                            ? `${Math.round(40 + wp.aqi * 0.25)} dB`
                            : mapOverlay === 'TRAFFIC'
                            ? 'Flow OK'
                            : `AQI ${wp.aqi}`}
                        </span>
                      </div>
                    </AdvancedMarker>
                  );
                })}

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
                  Simulating: <strong className="text-cyan-300">{activeRoute.name}</strong> ({activeScenario.origin.name} ➔ {activeScenario.destination.name})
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
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">
                    STEP {navStepIndex + 1} OF {activeRoute.waypoints.length}
                  </span>
                  <span className="text-xs font-bold text-white">{currentWaypoint.label}</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    Grade: {activeRoute.maxInclinePct || 2.5}% slope
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 font-medium">
                  {currentWaypoint.instruction || 'Follow clean air upwind corridor heading towards destination'}
                </p>
              </div>

              <div className="flex items-center gap-4 text-right shrink-0">
                <div className="text-right">
                  <span className="text-[9px] text-slate-400 block font-sans">Noise Level</span>
                  <span className="text-xs font-bold font-mono text-cyan-300">
                    {activeRoute.avgNoiseDb || 44} dB
                  </span>
                </div>
                <div className="text-right">
                  <span
                    className={`text-base font-black font-mono block ${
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
                    <span className="truncate max-w-[150px]">{wp.label}</span>
                  </div>
                  <div className="text-right font-mono flex items-center gap-2 shrink-0">
                    <span className="text-[9px] text-slate-400">
                      {activeRoute.maxInclinePct || 2.5}%
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold">
                      AQI {wp.aqi}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Future Clean-Air Trip Scheduling & Local Notification Reminder Modal */}
      <TripSchedulerModal
        isOpen={isSchedulerOpen}
        onClose={() => setIsSchedulerOpen(false)}
        defaultOrigin={{
          name: activeScenario.origin.name,
          lat: activeScenario.origin.lat,
          lng: activeScenario.origin.lng,
        }}
        defaultDestination={{
          name: activeScenario.destination.name,
          lat: activeScenario.destination.lat,
          lng: activeScenario.destination.lng,
        }}
        currentAqi={activeScenario.destination.currentAqi || 48}
        onSelectScheduledRoute={handleSelectScheduledRoute}
      />
    </div>
  );
};
