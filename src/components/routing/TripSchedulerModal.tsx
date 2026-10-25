import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Bell,
  Volume2,
  Wind,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  X,
  Play,
  Trash2,
  Sparkles,
  Info,
  Car,
  Bike,
  Footprints,
  Compass,
  ArrowRight,
  TrendingDown,
  Layers,
} from 'lucide-react';
import {
  ScheduledTrip,
  predictFutureTripAtmosphere,
  getScheduledTrips,
  saveScheduledTrip,
  deleteScheduledTrip,
  triggerTripNotification,
  requestTripNotificationPermission,
  playCleanAirTripChime,
} from '../../services/tripSchedulerService';

interface TripSchedulerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultOrigin: { name: string; lat: number; lng: number };
  defaultDestination: { name: string; lat: number; lng: number };
  currentAqi: number;
  onSelectScheduledRoute?: (trip: ScheduledTrip) => void;
}

export const TripSchedulerModal: React.FC<TripSchedulerModalProps> = ({
  isOpen,
  onClose,
  defaultOrigin,
  defaultDestination,
  currentAqi,
  onSelectScheduledRoute,
}) => {
  const [scheduledTrips, setScheduledTrips] = useState<ScheduledTrip[]>([]);
  const [activeTab, setActiveTab] = useState<'NEW' | 'LIST'>('NEW');

  // Form State
  const [originName, setOriginName] = useState(defaultOrigin.name);
  const [destinationName, setDestinationName] = useState(defaultDestination.name);
  
  // Default to 1 hour from now formatted for input datetime-local
  const getDefaultDateTime = () => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0); // round to nearest 15 mins
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const [dateTimeStr, setDateTimeStr] = useState<string>(getDefaultDateTime);
  const [transitMode, setTransitMode] = useState<'CAR' | 'BIKE' | 'WALK'>('CAR');
  const [routePreference, setRoutePreference] = useState<'Lowest Pollution' | 'Minimal Noise' | 'Fastest Traffic'>(
    'Lowest Pollution'
  );
  const [avoidSteepIncline, setAvoidSteepIncline] = useState(false);
  const [avoidHighPollution, setAvoidHighPollution] = useState(true);
  const [minimizeNoise, setMinimizeNoise] = useState(true);
  const [reminderLeadMinutes, setReminderLeadMinutes] = useState<number>(15);
  const [notes, setNotes] = useState('');
  const [permissionState, setPermissionState] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sync scheduled trips from storage
  useEffect(() => {
    setScheduledTrips(getScheduledTrips());

    const handleUpdate = (e: any) => {
      if (e.detail) setScheduledTrips(e.detail);
      else setScheduledTrips(getScheduledTrips());
    };

    window.addEventListener('lifesphere_trips_updated', handleUpdate);
    return () => window.removeEventListener('lifesphere_trips_updated', handleUpdate);
  }, []);

  // Update inputs if defaults change while opening
  useEffect(() => {
    if (isOpen) {
      setOriginName(defaultOrigin.name);
      setDestinationName(defaultDestination.name);
      setSuccessMessage(null);
    }
  }, [isOpen, defaultOrigin.name, defaultDestination.name]);

  if (!isOpen) return null;

  // Selected Date Object
  const selectedDate = new Date(dateTimeStr || Date.now());

  // Real-time atmospheric prediction for the chosen time & mode
  const projection = predictFutureTripAtmosphere(
    isNaN(selectedDate.getTime()) ? new Date() : selectedDate,
    defaultOrigin,
    defaultDestination,
    currentAqi,
    transitMode
  );

  // Quick preset handlers
  const setQuickTime = (minutesOffset: number, customHour?: number) => {
    const d = new Date();
    if (customHour !== undefined) {
      if (d.getHours() >= customHour) {
        d.setDate(d.getDate() + 1); // tomorrow
      }
      d.setHours(customHour, 0, 0, 0);
    } else {
      d.setTime(d.getTime() + minutesOffset * 60 * 1000);
      d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
    }
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    setDateTimeStr(`${year}-${month}-${day}T${hours}:${minutes}`);
  };

  const handleRequestPermission = async () => {
    const res = await requestTripNotificationPermission();
    setPermissionState(res);
  };

  const handleSubmitSchedule = (e: React.FormEvent) => {
    e.preventDefault();

    const trip: ScheduledTrip = {
      id: `trip_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
      scheduledTime: selectedDate.toISOString(),
      originName,
      originCoords: defaultOrigin,
      destinationName,
      destinationCoords: defaultDestination,
      transitMode,
      routePreference,
      avoidSteepIncline,
      avoidHighPollution,
      minimizeNoise,
      projection,
      reminderLeadMinutes,
      reminderTriggered: false,
      status: 'UPCOMING',
      notes,
    };

    saveScheduledTrip(trip);
    setScheduledTrips(getScheduledTrips());
    setSuccessMessage(`Trip scheduled successfully for ${selectedDate.toLocaleDateString()} at ${selectedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}!`);

    // Play confirmation chime
    playCleanAirTripChime();

    setTimeout(() => {
      setActiveTab('LIST');
      setSuccessMessage(null);
    }, 1200);
  };

  const handleDelete = (id: string) => {
    const updated = deleteScheduledTrip(id);
    setScheduledTrips(updated);
  };

  const handleTestReminder = (trip: ScheduledTrip) => {
    triggerTripNotification(trip, true);
  };

  const handleStartNow = (trip: ScheduledTrip) => {
    if (onSelectScheduledRoute) {
      onSelectScheduledRoute(trip);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                  Schedule Future Clean-Air Trip
                </h2>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/30">
                  Predictive AQI
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Predict atmospheric pollution for any future window & set local reminders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('NEW')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activeTab === 'NEW' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                + Schedule Trip
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('LIST')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'LIST' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>My Trips</span>
                {scheduledTrips.length > 0 && (
                  <span className="bg-cyan-900 text-cyan-200 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                    {scheduledTrips.length}
                  </span>
                )}
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {successMessage && (
            <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-2xl flex items-center gap-3 text-emerald-300 text-xs font-semibold animate-in slide-in-from-top-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {activeTab === 'NEW' ? (
            <form onSubmit={handleSubmitSchedule} className="space-y-6">
              {/* Departure Location Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    Origin Departure Point:
                  </label>
                  <input
                    type="text"
                    required
                    value={originName}
                    onChange={(e) => setOriginName(e.target.value)}
                    placeholder="Enter origin location..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    Trip Destination:
                  </label>
                  <input
                    type="text"
                    required
                    value={destinationName}
                    onChange={(e) => setDestinationName(e.target.value)}
                    placeholder="Enter destination location..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Date & Time Picker with Fast Presets */}
              <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    Scheduled Departure Date & Time:
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Selected: {selectedDate.toLocaleDateString()} @ {selectedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="datetime-local"
                    required
                    value={dateTimeStr}
                    onChange={(e) => setDateTimeStr(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                  
                  {/* Quick Preset Buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setQuickTime(30)}
                      className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-[10px] font-semibold border border-slate-800 hover:border-cyan-500/40 transition-colors"
                    >
                      +30 Mins
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickTime(120)}
                      className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-[10px] font-semibold border border-slate-800 hover:border-cyan-500/40 transition-colors"
                    >
                      +2 Hours
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickTime(0, 18)}
                      className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-[10px] font-semibold border border-slate-800 hover:border-cyan-500/40 transition-colors"
                    >
                      Evening (6 PM)
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickTime(0, 7)}
                      className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-[10px] font-semibold border border-slate-800 hover:border-cyan-500/40 transition-colors"
                    >
                      Dawn Clean (7 AM)
                    </button>
                  </div>
                </div>
              </div>

              {/* Transit Mode & Preference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Mode of Transit:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setTransitMode('CAR')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                        transitMode === 'CAR'
                          ? 'bg-cyan-500/20 border-cyan-500 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Car className="w-4 h-4" />
                      <span className="text-[11px]">Car 🚗</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTransitMode('BIKE')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                        transitMode === 'BIKE'
                          ? 'bg-cyan-500/20 border-cyan-500 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Bike className="w-4 h-4" />
                      <span className="text-[11px]">Bike 🚴</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTransitMode('WALK')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                        transitMode === 'WALK'
                          ? 'bg-cyan-500/20 border-cyan-500 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Footprints className="w-4 h-4" />
                      <span className="text-[11px]">Walk 🚶</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Reminder Notification Lead Time:
                  </label>
                  <select
                    value={reminderLeadMinutes}
                    onChange={(e) => setReminderLeadMinutes(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value={0}>At Exact Departure Time</option>
                    <option value={5}>5 Minutes Before Departure</option>
                    <option value={15}>15 Minutes Before Departure (Recommended)</option>
                    <option value={30}>30 Minutes Before Departure</option>
                    <option value={60}>1 Hour Before Departure</option>
                  </select>
                </div>
              </div>

              {/* Pathing Refinement Flags */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-slate-800/80 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                  Active Pathing Criteria for Scheduled Route:
                </span>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setAvoidHighPollution(!avoidHighPollution)}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                      avoidHighPollution
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Avoid High Pollution</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMinimizeNoise(!minimizeNoise)}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                      minimizeNoise
                        ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Minimize Noise</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvoidSteepIncline(!avoidSteepIncline)}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                      avoidSteepIncline
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>Avoid Steep Incline</span>
                  </button>
                </div>
              </div>

              {/* Projected Air Quality & Weather Card for Scheduled Time Window */}
              <div className="p-4 sm:p-5 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-cyan-500/30 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Atmospheric Air Quality Projection for Scheduled Window
                    </span>
                  </div>
                  <span
                    className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: `${projection.categoryColor}25`, color: projection.categoryColor }}
                  >
                    {projection.category}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Projected AQI</span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-2xl font-black text-white" style={{ color: projection.categoryColor }}>
                        {projection.projectedAqi}
                      </span>
                      <span className="text-[10px] text-slate-400">AQI</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Peak PM2.5 Load</span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-2xl font-black text-white">{projection.projectedPm25}</span>
                      <span className="text-[10px] text-slate-400">µg/m³</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Projected Temp</span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-2xl font-black text-white">{projection.weather.tempC}°</span>
                      <span className="text-[10px] text-slate-400">C ({projection.weather.condition})</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Wind & Dust</span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-lg font-black text-white">{projection.weather.windKmh}</span>
                      <span className="text-[10px] text-slate-400">km/h ({projection.weather.dustIndex})</span>
                    </div>
                  </div>
                </div>

                {/* Diurnal Hourly Projections Curve Chips */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                    Diurnal Atmospheric Curve (Nearby Hours):
                  </span>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                    {projection.hourlyProjections.map((item, idx) => (
                      <div
                        key={idx}
                        className={`px-2.5 py-1.5 rounded-xl border text-center shrink-0 min-w-[70px] transition-all ${
                          item.isTargetHour
                            ? 'bg-cyan-500/20 border-cyan-400 ring-1 ring-cyan-400/50 scale-105'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="text-[9px] block text-slate-400 font-mono">{item.timeLabel}</span>
                        <span className="text-xs font-black block" style={{ color: item.color }}>
                          {item.aqi} AQI
                        </span>
                        {item.isTargetHour && (
                          <span className="text-[8px] bg-cyan-500 text-slate-950 font-black px-1 rounded block mt-0.5">
                            DEPART
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Health & Window Recommendation Advisory */}
                <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl space-y-1 text-xs text-cyan-200">
                  <div className="flex items-center gap-1.5 font-bold text-cyan-300">
                    <Info className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Atmospheric Recommendation</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-300">{projection.healthAdvisory}</p>
                  <p className="text-[11px] font-semibold text-emerald-400">
                    ✨ {projection.cleanestWindowRecommendation}
                  </p>
                </div>
              </div>

              {/* Notification Permissions Banner & Audio Chime Preview */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Local Notification Reminder Alert
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      Triggers audible departure chime + browser push reminder at scheduled window
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={playCleanAirTripChime}
                    className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold border border-slate-800 flex items-center gap-1.5 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Test Chime</span>
                  </button>

                  {permissionState !== 'granted' && (
                    <button
                      type="button"
                      onClick={handleRequestPermission}
                      className="px-2.5 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg text-xs font-semibold border border-amber-500/40 transition-colors"
                    >
                      Enable Push
                    </button>
                  )}
                </div>
              </div>

              {/* Submit & Schedule Button */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 text-xs font-black rounded-xl shadow-lg shadow-cyan-500/25 flex items-center gap-2 active:scale-95 transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Schedule Trip & Arm Reminder</span>
                </button>
              </div>
            </form>
          ) : (
            /* Scheduled Trips List View */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  Your Scheduled Clean-Air Trips ({scheduledTrips.length})
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Stored securely & evaluated every 5 seconds
                </span>
              </div>

              {scheduledTrips.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-white">No Scheduled Trips Yet</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Pick a future date and time to forecast atmospheric conditions and receive departure notifications with clean-air route advice.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('NEW')}
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>+ Schedule Your First Trip</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {scheduledTrips.map((trip) => {
                    const tripDate = new Date(trip.scheduledTime);
                    const isPast = tripDate.getTime() < Date.now();
                    const modeEmoji = trip.transitMode === 'CAR' ? '🚗' : trip.transitMode === 'BIKE' ? '🚴' : '🚶';

                    return (
                      <div
                        key={trip.id}
                        className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/70 pb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{modeEmoji}</span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white">
                                  {trip.originName} → {trip.destinationName}
                                </span>
                                <span
                                  className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold ${
                                    isPast
                                      ? 'bg-slate-800 text-slate-400'
                                      : trip.reminderTriggered
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                  }`}
                                >
                                  {isPast ? 'PAST' : trip.reminderTriggered ? 'REMINDED' : 'UPCOMING'}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-400 block font-mono">
                                📅 {tripDate.toLocaleDateString()} @ {tripDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({trip.reminderLeadMinutes}m reminder lead)
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 self-end sm:self-auto">
                            <button
                              type="button"
                              onClick={() => handleTestReminder(trip)}
                              title="Test Local Reminder Notification Now"
                              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 hover:text-amber-300 rounded-lg text-[11px] font-semibold border border-slate-800 flex items-center gap-1 transition-colors"
                            >
                              <Bell className="w-3.5 h-3.5" />
                              <span>Test Alert</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStartNow(trip)}
                              title="Navigate This Scheduled Route Now"
                              className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg text-[11px] font-extrabold flex items-center gap-1 transition-colors shadow-sm"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Navigate</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(trip.id)}
                              title="Delete Scheduled Trip"
                              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Forecast Summary Details */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                          <div className="bg-slate-900/60 p-2 rounded-xl">
                            <span className="text-[9px] text-slate-400 uppercase block font-mono">Projected AQI</span>
                            <span
                              className="font-bold text-xs"
                              style={{ color: trip.projection.categoryColor }}
                            >
                              {trip.projection.projectedAqi} AQI ({trip.projection.category})
                            </span>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded-xl">
                            <span className="text-[9px] text-slate-400 uppercase block font-mono">Weather</span>
                            <span className="font-bold text-xs text-white">
                              {trip.projection.weather.tempC}°C, {trip.projection.weather.condition}
                            </span>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded-xl">
                            <span className="text-[9px] text-slate-400 uppercase block font-mono">Wind & Dust</span>
                            <span className="font-bold text-xs text-white">
                              {trip.projection.weather.windKmh} km/h • Dust {trip.projection.weather.dustIndex}
                            </span>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded-xl">
                            <span className="text-[9px] text-slate-400 uppercase block font-mono">Criteria</span>
                            <span className="font-bold text-xs text-cyan-300">
                              {trip.avoidHighPollution ? 'Clean Air' : ''} {trip.minimizeNoise ? '• Quiet' : ''}{' '}
                              {trip.avoidSteepIncline ? '• Flat' : ''}
                            </span>
                          </div>
                        </div>

                        {/* Recommendation Snippet */}
                        <p className="text-[10px] text-slate-400 italic">
                          💡 {trip.projection.cleanestWindowRecommendation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
