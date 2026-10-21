import React from 'react';
import {
  Heart,
  Activity,
  Watch,
  FileText,
  Pill,
  Wind,
  Calendar,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  Moon,
  Footprints,
  RefreshCw,
  Bell,
  User,
  Settings,
  ArrowRight,
  PhoneCall,
  CheckCircle2,
  Share2,
  Satellite,
  Compass,
  AlertTriangle,
  Bluetooth,
} from 'lucide-react';
import { storage } from '../../services/storage';
import {
  UserProfile,
  HealthSnapshot,
  EnvironmentalMeasurement,
  Checkup,
  Medication,
  AIInsight,
  MedicalRecord,
} from '../../types';

export const AndroidSimulator: React.FC<{ onTriggerEmergency: () => void }> = ({
  onTriggerEmergency,
}) => {
  const [mobileTab, setMobileTab] = React.useState<'home' | 'route' | 'vitals' | 'records' | 'checkup' | 'profile'>('home');
  const [user, setUser] = React.useState<UserProfile>(storage.getUser());
  const [snapshot, setSnapshot] = React.useState<HealthSnapshot>(storage.getLatestSnapshot());
  const [environment, setEnvironment] = React.useState<EnvironmentalMeasurement>(storage.getEnvironment());
  const [medications, setMedications] = React.useState<Medication[]>(storage.getMedications());
  const [checkups, setCheckups] = React.useState<Checkup[]>(storage.getCheckups());
  const [insights, setInsights] = React.useState<AIInsight[]>(storage.getInsights());
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    return storage.subscribe(() => {
      setUser(storage.getUser());
      setSnapshot(storage.getLatestSnapshot());
      setEnvironment(storage.getEnvironment());
      setMedications(storage.getMedications());
      setCheckups(storage.getCheckups());
      setInsights(storage.getInsights());
    });
  }, []);

  const handlePullToRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      storage.touchSync();
      setIsRefreshing(false);
      setToastMessage('Biometrics & Environmental metrics refreshed');
      setTimeout(() => setToastMessage(null), 3000);
    }, 600);
  };

  const upcoming = checkups.find((c) => c.status === 'UPCOMING');

  return (
    <div className="flex flex-col items-center justify-center p-2 sm:p-6">
      {/* Phone Wrapper (Google Pixel 8 Chassis) */}
      <div className="w-[380px] sm:w-[410px] h-[840px] bg-slate-950 rounded-[48px] p-3 shadow-2xl border-4 border-slate-700/80 ring-1 ring-slate-800 relative flex flex-col overflow-hidden">
        {/* Outer Phone Bezel & Camera Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-5 bg-slate-950 rounded-b-xl z-50 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-slate-900 border border-slate-800" />
        </div>

        {/* Android Material 3 Status Bar */}
        <div className="h-7 pt-1 px-6 flex items-center justify-between text-[11px] font-mono text-slate-300 z-40 select-none">
          <span className="font-semibold">08:40</span>
          <div className="flex items-center gap-2">
            <span className="text-[10px]">5G</span>
            <span>98%</span>
          </div>
        </div>

        {/* Top Material 3 AppBar */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-900 bg-slate-950/95 z-30">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
              <Activity className="w-4 h-4 text-slate-950" />
            </div>
            <div>
              <h1 className="text-xs font-black tracking-tight text-white uppercase">LifeSphere AI</h1>
              <p className="text-[9px] text-emerald-400 font-medium">Personal Health & Environment</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handlePullToRefresh}
              className="p-2 text-slate-400 hover:text-white"
              title="Pull to Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
            <button
              onClick={onTriggerEmergency}
              className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30"
              title="Emergency SOS"
            >
              <PhoneCall className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Toast Snackbar */}
        {toastMessage && (
          <div className="absolute top-20 left-4 right-4 z-50 bg-slate-800 text-white text-xs px-3 py-2 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Scrollable Screen Content (Mobile View) */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-20 text-slate-100">
          {/* TAB 1: HOME */}
          {mobileTab === 'home' && (
            <>
              {/* Greeting Card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-4 rounded-3xl border border-slate-800/80 shadow-md">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Continuous Profile Active
                </span>
                <h2 className="text-base font-extrabold text-white mt-0.5">
                  Hello, {user.fullName.split(' ')[0]}
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Synchronizing Wear OS vitals with Bay Area atmospheric intelligence.
                </p>

                {/* Micro Vitals Row */}
                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80">
                  <div className="text-center p-2 bg-slate-950/70 rounded-2xl border border-slate-800/60">
                    <span className="text-[9px] text-slate-400 uppercase block">Resting HR</span>
                    <span className="text-sm font-bold font-mono text-emerald-400">
                      {snapshot.restingHeartRate} <span className="text-[9px]">bpm</span>
                    </span>
                  </div>
                  <div className="text-center p-2 bg-slate-950/70 rounded-2xl border border-slate-800/60">
                    <span className="text-[9px] text-slate-400 uppercase block">Blood Pressure</span>
                    <span className="text-sm font-bold font-mono text-white">
                      {snapshot.bloodPressureSystolic}/{snapshot.bloodPressureDiastolic}
                    </span>
                  </div>
                  <div className="text-center p-2 bg-slate-950/70 rounded-2xl border border-slate-800/60">
                    <span className="text-[9px] text-slate-400 uppercase block">Oxygen SpO2</span>
                    <span className="text-sm font-bold font-mono text-cyan-300">
                      {snapshot.bloodOxygen}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Environmental Exposure Card */}
              <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5" />
                    Atmospheric Exposure
                  </span>
                  <span className="text-[10px] text-slate-400">AQI {environment.aqi}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-white font-mono">{environment.aqiCategory}</span>
                  <span className="text-[11px] text-slate-400">PM2.5: {environment.pm25} ug/m³</span>
                </div>
                <p className="text-[10px] text-slate-300 mt-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800/60">
                  {environment.healthAdvisory}
                </p>
                <button
                  onClick={() => setMobileTab('route')}
                  className="w-full mt-2 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Satellite className="w-3 h-3 text-cyan-400" />
                  <span>Safest Clean-Air Route (-68% Exposure)</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Connected Wearable Devices (Bluetooth LE) */}
              <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Bluetooth className="w-3.5 h-3.5 text-emerald-400" />
                    Connected Wearables (BLE)
                  </span>
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    5 Active Hubs
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                  <div className="p-2 bg-slate-950/70 rounded-xl border border-slate-800/60">
                    <span className="text-[8px] text-slate-400 block">Smartwatch</span>
                    <span className="font-bold text-white text-[10px]">Pixel Watch 2</span>
                  </div>
                  <div className="p-2 bg-slate-950/70 rounded-xl border border-slate-800/60">
                    <span className="text-[8px] text-slate-400 block">Smartphone</span>
                    <span className="font-bold text-white text-[10px]">Pixel 8 Pro Hub</span>
                  </div>
                  <div className="p-2 bg-slate-950/70 rounded-xl border border-slate-800/60">
                    <span className="text-[8px] text-slate-400 block">Wristband</span>
                    <span className="font-bold text-white text-[10px]">Whoop 4.0 Strap</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Firestore Cloud Sync Active</span>
                  </span>
                  <span className="font-mono text-emerald-300">GATT 247 MTU</span>
                </div>
              </div>

              {/* Upcoming Checkup Card */}
              <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold uppercase text-emerald-400 block">
                    Upcoming Check-up
                  </span>
                  <h3 className="text-xs font-bold text-white mt-0.5">
                    {upcoming?.checkupDate || 'October 18, 2026'}
                  </h3>
                  <p className="text-[10px] text-slate-400 truncate max-w-[200px]">
                    {upcoming?.clinicOrDoctor || 'Dr. Sarah Mitchell, MD'}
                  </p>
                </div>
                <button
                  onClick={() => setMobileTab('checkup')}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-bold rounded-xl transition-all"
                >
                  Update
                </button>
              </div>

              {/* AI Assisted Insight Card */}
              <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    AI-Assisted Observation
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">Non-Diagnostic</span>
                </div>
                <h3 className="text-xs font-bold text-white leading-tight">
                  {insights[0]?.title || 'Restful Recovery Pattern'}
                </h3>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {insights[0]?.observation}
                </p>
                <div className="p-2 bg-slate-950 rounded-xl text-[10px] text-emerald-300 border border-slate-800">
                  💡 {insights[0]?.recommendation}
                </div>
              </div>
            </>
          )}

          {/* TAB: SATELLITE CLEAN-AIR ROUTING */}
          {mobileTab === 'route' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Satellite className="w-3.5 h-3.5 text-cyan-400" />
                  Satellite Clean Air Routing
                </h2>
                <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                  Sentinel-5P Locked
                </span>
              </div>

              {/* Pollution Warning Banner */}
              <div className="p-3 bg-rose-950/70 border border-rose-500/40 rounded-2xl space-y-1">
                <div className="flex items-center gap-1 text-[9px] font-bold text-rose-300 uppercase">
                  <AlertTriangle className="w-3 h-3 text-rose-400" />
                  Destination Atmosphere Polluted
                </div>
                <p className="text-[10px] text-white font-bold leading-tight">
                  Oakland/Emeryville Hub (AQI 148 — Unhealthy)
                </p>
                <p className="text-[9px] text-slate-300">
                  High diesel drayage PM2.5 plume detected by TROPOMI sensor.
                </p>
              </div>

              {/* Safest Route vs Direct */}
              <div className="p-3 bg-slate-900 rounded-2xl border-2 border-emerald-500/80 shadow-md space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-1.5 py-0.5 text-[8px] font-bold uppercase rounded bg-emerald-500 text-slate-950">
                    Recommended Safest Bypass
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">AQI 42</span>
                </div>
                <p className="text-xs font-bold text-white">Upwind Coastal Parkway Route</p>
                <p className="text-[10px] text-slate-400">18.4 km • 24 mins (Only +5 min detour)</p>
                
                <div className="p-2 bg-slate-950 rounded-xl text-[10px] text-emerald-300 border border-slate-800 space-y-1">
                  <p className="font-semibold">✓ 68.2% Lower Inhaled Particulate Load</p>
                  <p className="text-slate-400 text-[9px]">Steers 3.2 km upwind of diesel pollution corridor</p>
                </div>
              </div>

              {/* Direct Route Warning Card */}
              <div className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-1 opacity-75">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-slate-400 font-semibold">Direct I-880 Highway</span>
                  <span className="text-xs font-mono font-bold text-rose-400">AQI 138</span>
                </div>
                <p className="text-[10px] text-slate-400">15.1 km • 19 mins (Traverses Toxic Plume)</p>
                <p className="text-[9px] text-rose-300">⚠️ High cumulative respiratory toxin dose (43.6 µg)</p>
              </div>

              {/* Turn-by-Turn Waypoints */}
              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[9px] font-bold uppercase text-slate-300 block">
                  Turn-by-Turn Clean Air Waypoints
                </span>
                <div className="space-y-1 text-[10px]">
                  <div className="flex items-center justify-between p-1.5 bg-slate-950 rounded-lg">
                    <span>1. Market St ➔ Embarcadero Upwind</span>
                    <span className="text-emerald-400 font-mono">AQI 38</span>
                  </div>
                  <div className="flex items-center justify-between p-1.5 bg-slate-950 rounded-lg">
                    <span>2. Bay Bridge Ventilated Deck</span>
                    <span className="text-emerald-400 font-mono">AQI 36</span>
                  </div>
                  <div className="flex items-center justify-between p-1.5 bg-slate-950 rounded-lg">
                    <span>3. Berkeley Marina Coastal Bypass</span>
                    <span className="text-emerald-400 font-mono">AQI 41</span>
                  </div>
                  <div className="flex items-center justify-between p-1.5 bg-slate-950 rounded-lg">
                    <span>4. Destination Clean Approach</span>
                    <span className="text-emerald-400 font-mono">AQI 48</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VITALS & TRENDS */}
          {mobileTab === 'vitals' && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                Vitals & Wearable Telemetry
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-400">Resting Pulse</span>
                  <p className="text-lg font-bold text-emerald-400 font-mono mt-1">
                    {snapshot.restingHeartRate} bpm
                  </p>
                </div>
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-400">Sleep Duration</span>
                  <p className="text-lg font-bold text-indigo-400 font-mono mt-1">
                    {snapshot.sleepHours} hrs
                  </p>
                </div>
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-400">Daily Steps</span>
                  <p className="text-lg font-bold text-amber-400 font-mono mt-1">
                    {snapshot.steps.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-400">Blood Pressure</span>
                  <p className="text-lg font-bold text-white font-mono mt-1">
                    {snapshot.bloodPressureSystolic}/{snapshot.bloodPressureDiastolic}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                <span className="text-[10px] font-bold text-slate-300 uppercase block mb-1">
                  Connected Sensor Source
                </span>
                <p className="text-xs text-emerald-400 font-semibold">Google Pixel Watch 2 (Wear OS)</p>
                <p className="text-[10px] text-slate-400">Continuous photoplethysmography & accelerometer</p>
              </div>
            </div>
          )}

          {/* TAB 3: RECORDS */}
          {mobileTab === 'records' && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                Medical Records & Lab Reports
              </h2>
              {storage.getRecords().map((r) => (
                <div key={r.id} className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white">{r.reportName}</h3>
                    <span className="text-[9px] uppercase px-1.5 py-0.5 bg-slate-800 rounded font-mono">
                      {r.fileType}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{r.reportDate} • {r.reportType}</p>
                  <p className="text-[10px] text-slate-300 mt-1 line-clamp-2">{r.extractedSummary}</p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: CHECKUP WORKFLOW */}
          {mobileTab === 'checkup' && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                Monthly Check-up Workflow
              </h2>
              <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
                <p className="text-xs text-slate-300">
                  Update your clinical vitals after attending your appointment with Dr. Sarah Mitchell.
                </p>
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
                  ✓ Blood pressure, fasting glucose, and lab reports are cross-compared to your baseline.
                </div>
                <button
                  onClick={() => {
                    setToastMessage('Monthly workflow triggered on mobile');
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                  className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl"
                >
                  Start Post Check-up Wizard
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: PROFILE & CONSENTS */}
          {mobileTab === 'profile' && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                Profile & Consent Controls
              </h2>
              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                <p className="text-xs font-bold text-white">{user.fullName}</p>
                <p className="text-[10px] text-slate-400">{user.email}</p>
                <div className="mt-2 pt-2 border-t border-slate-800 text-[10px] text-emerald-400">
                  ✓ Wearable, Medical & Environmental Consents Active
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Material 3 Bottom Navigation Bar */}
        <div className="h-16 bg-slate-950 border-t border-slate-900 flex items-center justify-around px-2 z-40">
          <button
            onClick={() => setMobileTab('home')}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-all ${
              mobileTab === 'home' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`px-3 py-1 rounded-full ${
                mobileTab === 'home' ? 'bg-emerald-500/20' : 'bg-transparent'
              }`}
            >
              <Activity className="w-4 h-4" />
            </div>
            <span>Home</span>
          </button>

          <button
            onClick={() => setMobileTab('vitals')}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-all ${
              mobileTab === 'vitals' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`px-3 py-1 rounded-full ${
                mobileTab === 'vitals' ? 'bg-emerald-500/20' : 'bg-transparent'
              }`}
            >
              <Heart className="w-4 h-4" />
            </div>
            <span>Vitals</span>
          </button>

          <button
            onClick={() => setMobileTab('records')}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-all ${
              mobileTab === 'records' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`px-3 py-1 rounded-full ${
                mobileTab === 'records' ? 'bg-emerald-500/20' : 'bg-transparent'
              }`}
            >
              <FileText className="w-4 h-4" />
            </div>
            <span>Reports</span>
          </button>

          <button
            onClick={() => setMobileTab('checkup')}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-all ${
              mobileTab === 'checkup' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`px-3 py-1 rounded-full ${
                mobileTab === 'checkup' ? 'bg-emerald-500/20' : 'bg-transparent'
              }`}
            >
              <Calendar className="w-4 h-4" />
            </div>
            <span>Check-up</span>
          </button>

          <button
            onClick={() => setMobileTab('profile')}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-all ${
              mobileTab === 'profile' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`px-3 py-1 rounded-full ${
                mobileTab === 'profile' ? 'bg-emerald-500/20' : 'bg-transparent'
              }`}
            >
              <User className="w-4 h-4" />
            </div>
            <span>Profile</span>
          </button>
        </div>

        {/* Android Gesture Bar */}
        <div className="h-4 flex items-center justify-center bg-slate-950">
          <div className="w-28 h-1 rounded-full bg-slate-600" />
        </div>
      </div>
    </div>
  );
};
