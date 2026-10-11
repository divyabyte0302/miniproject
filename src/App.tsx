import React from 'react';
import { Header, AppViewMode } from './components/common/Header';
import { Sidebar, WebTab } from './components/common/Sidebar';
import { HealthDashboard } from './components/dashboard/HealthDashboard';
import { WearableManager } from './components/wearable/WearableManager';
import { MedicalRecords } from './components/medical/MedicalRecords';
import { MedicationManager } from './components/medications/MedicationManager';
import { EnvironmentExposure } from './components/environment/EnvironmentExposure';
import { LifestyleTracker } from './components/lifestyle/LifestyleTracker';
import { HealthTrends } from './components/trends/HealthTrends';
import { AIInsightsView } from './components/ai/AIInsightsView';
import { MonthlyCheckupWizard } from './components/checkup/MonthlyCheckupWizard';
import { EmergencyModule } from './components/emergency/EmergencyModule';
import { DoctorPortal } from './components/doctor/DoctorPortal';
import { AdminPortal } from './components/admin/AdminPortal';
import { LandingPage } from './components/landing/LandingPage';
import { AndroidSimulator } from './components/mobile/AndroidSimulator';
import { FlutterCodeExplorer } from './components/flutter/FlutterCodeExplorer';
import { TestSuiteRunner } from './components/testing/TestSuiteRunner';
import { ConsentSettingsView } from './components/consent/ConsentSettingsView';
import { SafestRouteMap } from './components/routing/SafestRouteMap';
import { PersonalAIDigitalTwin } from './components/digitaltwin/PersonalAIDigitalTwin';
import { MLRiskPredictionView } from './components/prediction/MLRiskPredictionView';
import { CityAnalyticsView } from './components/cityanalytics/CityAnalyticsView';
import { NotificationCenter } from './components/notifications/NotificationCenter';
import { UserProfileModal } from './components/profile/UserProfileModal';
import { storage } from './services/storage';

export default function App() {
  const [viewMode, setViewMode] = React.useState<AppViewMode>('web_dashboard');
  const [webTab, setWebTab] = React.useState<WebTab>('dashboard');
  const [showCheckupModal, setShowCheckupModal] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [showProfileModal, setShowProfileModal] = React.useState(false);
  const [hasQuotaError, setHasQuotaError] = React.useState(false);

  React.useEffect(() => {
    const handleQuotaExceeded = () => setHasQuotaError(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const handleTriggerEmergency = () => {
    storage.triggerSimulatedEmergency();
    if (viewMode === 'landing_page') {
      setViewMode('web_dashboard');
    }
    setWebTab('emergency');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Tier 2 Quota Banner (as required by Google Maps Platform guidelines) */}
      {hasQuotaError && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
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

      {/* Universal Top Header */}
      <Header
        currentView={viewMode}
        onSelectView={(v) => {
          setViewMode(v);
          setShowCheckupModal(false);
        }}
        onTriggerEmergency={handleTriggerEmergency}
        onOpenNotifications={() => setShowNotifications(true)}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      {/* Notification Center Slide-over Modal */}
      <NotificationCenter
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        onNavigateTab={(tab) => {
          if (tab in {
            dashboard: 1,
            safest_route: 1,
            measurements: 1,
            wearables: 1,
            records: 1,
            medications: 1,
            environment: 1,
            lifestyle: 1,
            trends: 1,
            ai_insights: 1,
            checkup: 1,
            diet_plan: 1,
            consent: 1,
            emergency: 1,
            settings: 1,
            digital_twin: 1,
            risk_prediction: 1,
            city_analytics: 1,
          }) {
            setWebTab(tab as WebTab);
          }
        }}
      />

      {/* User Profile & Medical ID Modal */}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />

      {/* Main Body Routing */}
      <main className="flex-1 flex flex-col">
        {/* VIEW 1: Public SaaS Landing Page */}
        {viewMode === 'landing_page' && (
          <LandingPage
            onGetStarted={() => setViewMode('web_dashboard')}
            onExploreFeatures={() => {
              setViewMode('web_dashboard');
              setWebTab('ai_insights');
            }}
          />
        )}

        {/* VIEW 2: Android Mobile Simulator (Google Pixel 8 Material 3) */}
        {viewMode === 'android_mobile' && (
          <div className="flex-1 p-4 sm:p-8 flex items-center justify-center bg-slate-950">
            <AndroidSimulator onTriggerEmergency={handleTriggerEmergency} />
          </div>
        )}

        {/* VIEW 3: Doctor Clinical Portal */}
        {viewMode === 'doctor_portal' && (
          <div className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">
            <DoctorPortal />
          </div>
        )}

        {/* VIEW 4: Admin Portal */}
        {viewMode === 'admin_portal' && (
          <div className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">
            <AdminPortal />
          </div>
        )}

        {/* VIEW 5: Flutter Codebase & Architecture Explorer */}
        {viewMode === 'flutter_code' && (
          <div className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">
            <FlutterCodeExplorer />
          </div>
        )}

        {/* VIEW 6: Cross-Platform Automated Test Runner (Prompt 15) */}
        {viewMode === 'test_suite' && (
          <div className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">
            <TestSuiteRunner />
          </div>
        )}

        {/* VIEW 7: Full Responsive Web SaaS App (Desktop/Tablet/Mobile Layout) */}
        {viewMode === 'web_dashboard' && (
          <div className="flex-1 flex overflow-hidden">
            {/* Desktop Left Sidebar Navigation */}
            <div className="hidden lg:block">
              <Sidebar
                currentTab={webTab}
                onSelectTab={(tab) => {
                  setWebTab(tab);
                  setShowCheckupModal(false);
                }}
              />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
              <div className="max-w-7xl mx-auto space-y-6">
                {/* Mobile Tab Navigation Pill Row */}
                <div className="lg:hidden flex items-center gap-1 overflow-x-auto pb-2 scrollbar-none">
                  {(
                    [
                      ['dashboard', 'Dashboard'],
                      ['safest_route', 'Clean Route 🛰️'],
                      ['measurements', 'Vitals'],
                      ['wearables', 'Wearables'],
                      ['records', 'Reports'],
                      ['medications', 'Meds'],
                      ['environment', 'Environment'],
                      ['lifestyle', 'Lifestyle 💧'],
                      ['trends', 'Trends'],
                      ['ai_insights', 'AI Insights'],
                      ['checkup', 'Check-up'],
                      ['consent', 'Privacy'],
                      ['emergency', 'Emergency'],
                    ] as [WebTab, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setWebTab(id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                        webTab === id
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Sub-view router inside Web SaaS */}
                {showCheckupModal || webTab === 'checkup' ? (
                  <MonthlyCheckupWizard
                    onFinished={() => {
                      setShowCheckupModal(false);
                      setWebTab('dashboard');
                    }}
                  />
                ) : webTab === 'digital_twin' ? (
                  <PersonalAIDigitalTwin />
                ) : webTab === 'risk_prediction' ? (
                  <MLRiskPredictionView />
                ) : webTab === 'city_analytics' ? (
                  <CityAnalyticsView />
                ) : webTab === 'safest_route' ? (
                  <SafestRouteMap />
                ) : webTab === 'dashboard' ? (
                  <HealthDashboard
                    onNavigateTab={(tab) => setWebTab(tab)}
                    onOpenCheckupWizard={() => setShowCheckupModal(true)}
                  />
                ) : webTab === 'wearables' ? (
                  <WearableManager />
                ) : webTab === 'records' ? (
                  <MedicalRecords />
                ) : webTab === 'medications' ? (
                  <MedicationManager />
                ) : webTab === 'environment' ? (
                  <EnvironmentExposure />
                ) : webTab === 'lifestyle' ? (
                  <LifestyleTracker />
                ) : webTab === 'trends' || webTab === 'measurements' ? (
                  <HealthTrends />
                ) : webTab === 'ai_insights' || webTab === 'diet_plan' ? (
                  <AIInsightsView />
                ) : webTab === 'emergency' ? (
                  <EmergencyModule />
                ) : webTab === 'consent' || webTab === 'settings' ? (
                  <ConsentSettingsView />
                ) : (
                  <HealthDashboard
                    onNavigateTab={(tab) => setWebTab(tab)}
                    onOpenCheckupWizard={() => setShowCheckupModal(true)}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
