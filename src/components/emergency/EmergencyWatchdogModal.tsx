/**
 * Emergency Watchdog & Safety Modal Component
 * Displays within 5-10 seconds of abnormal vital detection, plays urgent alarm siren,
 * prompts user to confirm if they are OK, and auto-calls family + ambulance if unconscious.
 */

import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  PhoneCall,
  CheckCircle2,
  Heart,
  Thermometer,
  Activity,
  X,
  Bell,
  Clock,
} from 'lucide-react';
import {
  evaluateEmergencyVitals,
  playEmergencySirenChime,
  executeEmergencyEscalation,
} from '../../services/emergencyWatchdogService';
import { storage } from '../../services/storage';

export const EmergencyWatchdogModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [alertReason, setAlertReason] = useState('');
  const [vitalsSummary, setVitalsSummary] = useState('');
  const [countdown, setCountdown] = useState(10);
  const [isEscalated, setIsEscalated] = useState(false);
  const [simulatedCallStatus, setSimulatedCallStatus] = useState<string | null>(null);

  // Background check interval (evaluates vitals every 8 seconds)
  useEffect(() => {
    const checkInterval = setInterval(() => {
      // Don't interrupt if already open
      if (isOpen) return;

      const evaluation = evaluateEmergencyVitals();
      if (evaluation.isEmergency) {
        setAlertReason(evaluation.reason);
        setVitalsSummary(evaluation.summary);
        setCountdown(10);
        setIsEscalated(false);
        setSimulatedCallStatus(null);
        setIsOpen(true);

        // Play urgent sound immediately
        playEmergencySirenChime();
      }
    }, 8000);

    return () => clearInterval(checkInterval);
  }, [isOpen]);

  // Countdown timer when modal is open
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && !isEscalated && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            // Time expired without user confirmation -> automatic escalation!
            handleTriggerEmergencyEscalation();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen, isEscalated, countdown]);

  const handleTriggerEmergencyEscalation = () => {
    setIsEscalated(true);
    setSimulatedCallStatus('Calling Primary Emergency Contact & Dispatching Ambulance...');
    playEmergencySirenChime();
    executeEmergencyEscalation(alertReason);

    // Simulate phone call sequence
    setTimeout(() => {
      setSimulatedCallStatus('📞 Connected to 911 Emergency Dispatch & Family Contact (Raj Sharma)! Location transmitted.');
    }, 2000);
  };

  const handleImOkay = () => {
    storage.markAlertSafe(`alt_watchdog_${Date.now()}`, 'User confirmed safe during vital sign anomaly check.');
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-lg animate-in fade-in duration-200">
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-rose-500 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl shadow-rose-500/30">
        {/* Header */}
        <div className="bg-rose-500/20 border-b border-rose-500/40 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500 text-slate-950 flex items-center justify-center animate-bounce shadow-lg shadow-rose-500/50">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider bg-rose-500 text-slate-950 px-2 py-0.5 rounded">
                  CRITICAL EMERGENCY WATCHDOG
                </span>
              </div>
              <h2 className="text-lg font-black text-white mt-0.5">
                Abnormal Vitals / Unconsciousness Detected!
              </h2>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5">
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl space-y-2">
            <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{alertReason}</span>
            </div>
            <p className="text-xs font-mono text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
              {vitalsSummary}
            </p>
          </div>

          {!isEscalated ? (
            <div className="text-center space-y-4 py-2">
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-white">
                  Are you okay? Please confirm your status.
                </p>
                <p className="text-xs text-slate-400">
                  If no response is received in{' '}
                  <span className="text-rose-400 font-mono font-bold text-base">{countdown}s</span>, an emergency call to family and ambulance dispatch will be automatically triggered.
                </p>
              </div>

              {/* Progress Bar for Countdown */}
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-rose-500 h-full transition-all duration-1000"
                  style={{ width: `${(countdown / 10) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleImOkay}
                  className="py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>I'm OK (False Alarm)</span>
                </button>

                <button
                  type="button"
                  onClick={handleTriggerEmergencyEscalation}
                  className="py-3 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 active:scale-95 transition-all"
                >
                  <PhoneCall className="w-4 h-4 animate-pulse" />
                  <span>Call Emergency Now</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center py-3 animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center mx-auto text-rose-400 animate-pulse">
                <PhoneCall className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-extrabold text-white">
                  Emergency Escalation Activated
                </h3>
                <p className="text-xs text-rose-300 font-mono">
                  {simulatedCallStatus || 'Contacting Emergency Dispatch & Family Contacts...'}
                </p>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1">
                <p className="font-bold text-white">🚨 Automated Actions Taken:</p>
                <p>• SMS & Push sent to Raj Sharma (Parent / Emergency Contact)</p>
                <p>• Automated 911 Ambulance Dispatch initiated with live GPS coordinates</p>
                <p>• Medical ID & Vitals profile shared with first responders</p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition-colors"
              >
                Close Emergency Watchdog Dialog
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
