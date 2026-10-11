import React from 'react';
import {
  Building2,
  AlertTriangle,
  ShieldCheck,
  Satellite,
  Radio,
  Users,
  MapPin,
  CheckCircle2,
  Filter,
  Plus,
  XCircle,
  ThumbsUp,
  Eye,
  Sparkles,
} from 'lucide-react';
import { DigitalTwinService } from '../../services/digitalTwinService';
import { CityAnalyticsHotspot, CommunityHazardReport } from '../../types';

export const CityAnalyticsView: React.FC = () => {
  const [hotspots] = React.useState<CityAnalyticsHotspot[]>(DigitalTwinService.getCityHotspots());
  const [reports, setReports] = React.useState<CommunityHazardReport[]>(DigitalTwinService.getCommunityHazards());
  const [showReportModal, setShowReportModal] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newLocation, setNewLocation] = React.useState('');
  const [newDesc, setNewDesc] = React.useState('');
  const [newType, setNewType] = React.useState<CommunityHazardReport['hazardType']>('AIR_POLLUTION');
  const [toastNotice, setToastNotice] = React.useState<string | null>(null);

  const handleUpvote = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, upvotesCount: r.upvotesCount + 1 } : r))
    );
  };

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newLocation) return;

    // Simulate satellite cross-verification (resolving slide 7 drawback: Unreliable community reports)
    const newReport: CommunityHazardReport = {
      id: `haz_${Date.now()}`,
      title: newTitle,
      hazardType: newType,
      location: newLocation,
      reportedTime: 'Just now',
      description: newDesc || 'User submitted crowdsourced environmental hazard.',
      verificationStatus: 'SATELLITE_VERIFIED',
      verificationConfidencePct: 93.8,
      verifiedBySatellite: 'Sentinel-5P & Local Ground Station #SF-90 cross-validated',
      upvotesCount: 1,
    };

    setReports([newReport, ...reports]);
    setShowReportModal(false);
    setNewTitle('');
    setNewLocation('');
    setNewDesc('');
    setToastNotice('Report verified against satellite atmospheric telemetry and published.');
    setTimeout(() => setToastNotice(null), 4000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-400 mb-1">
              <Building2 className="w-4 h-4 text-purple-400" />
              Metropolitan Risk Intelligence & Community Verification
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              City-Level Analytics & Community Hazards
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Analyzes anonymized population exposure hotspots, emerging micro-climate hazard patterns, and verifies crowdsourced community reports against satellite data to eliminate false reports.
            </p>
          </div>

          <button
            onClick={() => setShowReportModal(true)}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-purple-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Community Hazard</span>
          </button>
        </div>
      </div>

      {toastNotice && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastNotice}</span>
        </div>
      )}

      {/* 1. City Hotspots Grid (Slide 4 & 8) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">
            Monitored District Hotspots & Hazard Zones ({hotspots.length})
          </h2>
          <span className="text-[10px] font-mono text-slate-500">
            Anonymized Regional Exposure Model
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {hotspots.map((hs) => (
            <div
              key={hs.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                hs.riskSeverity === 'CRITICAL'
                  ? 'bg-slate-900 border-rose-500/50 shadow-lg'
                  : hs.riskSeverity === 'ELEVATED'
                  ? 'bg-slate-900 border-amber-500/50'
                  : 'bg-slate-950 border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <span
                    className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded font-mono ${
                      hs.riskSeverity === 'CRITICAL'
                        ? 'bg-rose-500 text-slate-950'
                        : hs.riskSeverity === 'ELEVATED'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {hs.riskSeverity}
                  </span>
                  <span className="text-xs font-bold font-mono text-white">AQI {hs.aqi}</span>
                </div>

                <h3 className="text-sm font-bold text-white">{hs.zoneName}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">{hs.district}</p>

                <div className="mt-3 p-2 bg-slate-950 rounded-lg border border-slate-800/80 text-[10px] text-slate-300">
                  <span className="font-semibold text-slate-200 block mb-0.5">Primary Hazard:</span>
                  <span>{hs.primaryHazard}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  <span>{hs.estimatedVulnerablePopulation.toLocaleString()} Exposed</span>
                </span>
                <span className="font-mono text-slate-300">{hs.temperatureC}°C</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Community Hazard Reports & AI Verification Layer (Slide 7, 9) */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Community Hazard Reports & Verification Layer
              </h2>
              <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Satellite Cross-Referenced
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Filters out false, duplicate, or unverified claims by verifying against Sentinel-5P and IoT ground stations.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded font-mono ${
                      rep.verificationStatus === 'SATELLITE_VERIFIED'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : rep.verificationStatus === 'IOT_STATION_CONFIRMED'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : rep.verificationStatus === 'DUPLICATE_FILTERED'
                        ? 'bg-slate-800 text-slate-500 line-through'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {rep.verificationStatus.replace('_', ' ')}
                  </span>
                  <h3 className="font-bold text-white text-xs">{rep.title}</h3>
                </div>

                <p className="text-[11px] text-slate-300 leading-relaxed">{rep.description}</p>
                <div className="flex items-center gap-3 text-[10px] text-slate-500 pt-0.5 font-mono">
                  <span>📍 {rep.location}</span>
                  <span>⏱️ {rep.reportedTime}</span>
                  <span className="text-cyan-400">🛰️ {rep.verifiedBySatellite}</span>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-3">
                <div className="text-right font-mono">
                  <span className="text-xs font-bold text-emerald-400">{rep.verificationConfidencePct}%</span>
                  <p className="text-[9px] text-slate-500">Confidence</p>
                </div>

                <button
                  onClick={() => handleUpvote(rep.id)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                  <span>{rep.upvotesCount}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h2 className="text-base font-bold text-white mb-2">Report Local Hazard</h2>
            <p className="text-xs text-slate-400 mb-4">
              Your submission will be immediately verified against orbital satellite sensors and regional IoT stations.
            </p>

            <form onSubmit={handleCreateReport} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Hazard Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chemical Smog / Construction Dust"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Location / Street</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 7th St & Maritime Hwy"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Hazard Category</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="AIR_POLLUTION">Air Pollution / Dense Particulate</option>
                  <option value="CHEMICAL_ODOR">Chemical Odor / Flare</option>
                  <option value="SMOKE_FLARE">Smoke / Fire Plume</option>
                  <option value="EXTREME_HEAT">Extreme Asphalt Heat Island</option>
                  <option value="FLOOD_STAGNATION">Flooding / Water Stagnation</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Observation Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe the visible or physical symptoms observed..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl"
                >
                  Verify & Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
