import React, { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  LayoutDashboard,
  Map,
  Menu,
  PlusCircle,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  AlertItem,
  HazardRecord,
  HazardStatus,
  NavigationSection,
  VerificationActivityItem,
} from './types/hazard';
import {
  DEMO_IMAGES,
  INITIAL_ACTIVITY,
  INITIAL_ALERTS,
  INITIAL_HAZARDS,
  SEVERITY_BASE_SCORE,
  calculateDynamicRiskScore,
  calculateHazardTrustScore,
} from './data/demoHazards';
import { BrandLogo } from './components/BrandLogo';
import { OverviewView } from './components/OverviewView';
import { LiveMapView } from './components/LiveMapView';
import { ReportHazardView } from './components/ReportHazardView';
import { HazardIntelligenceView } from './components/HazardIntelligenceView';
import { VerificationView } from './components/VerificationView';
import { AnalyticsView } from './components/AnalyticsView';
import { AdminConsoleView } from './components/AdminConsoleView';
import { DemoStoryGuideModal } from './components/DemoStoryGuideModal';
import { IntroRevealOverlay } from './components/IntroRevealOverlay';

interface ToastMessage {
  id: string;
  title: string;
  detail: string;
}

const NAV_ITEMS: {
  id: NavigationSection;
  label: string;
  breadcrumb: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', breadcrumb: 'Overview Dashboard', icon: LayoutDashboard },
  { id: 'map', label: 'Live Map', breadcrumb: 'Live Hazard Map', icon: Map },
  { id: 'report', label: 'Report Hazard', breadcrumb: 'Report a Hazard', icon: PlusCircle },
  { id: 'verification', label: 'Verification', breadcrumb: 'Community Verification', icon: ShieldCheck },
  { id: 'intelligence', label: 'Intelligence', breadcrumb: 'Hazard Intelligence', icon: Cpu },
  { id: 'analytics', label: 'Analytics', breadcrumb: 'Safety Analytics', icon: BarChart3 },
  { id: 'admin', label: 'Admin Console', breadcrumb: 'Admin Console', icon: SlidersHorizontal },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<NavigationSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [hazards, setHazards] = useState<HazardRecord[]>(INITIAL_HAZARDS);
  const [selectedHazardId, setSelectedHazardId] = useState<string | null>(INITIAL_HAZARDS[0].id);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [activities, setActivities] = useState<VerificationActivityItem[]>(INITIAL_ACTIVITY);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [storyGuideOpen, setStoryGuideOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (title: string, detail: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const handleNavigate = (section: NavigationSection, hazardId?: string) => {
    setActiveSection(section);
    if (hazardId) {
      setSelectedHazardId(hazardId);
    }
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
  };

  const handleSelectHazard = (hazard: HazardRecord) => {
    setSelectedHazardId(hazard.id);
  };

  const handleCreateHazard = (newHazard: HazardRecord) => {
    setHazards((prev) => [newHazard, ...prev]);
    setSelectedHazardId(newHazard.id);

    const newAlert: AlertItem = {
      id: `AL-${Date.now()}`,
      hazardId: newHazard.id,
      title: `New ${newHazard.category} Report Logged`,
      corridor: newHazard.corridor,
      severity: newHazard.severity,
      timeAgo: 'Just now',
      summary: `Simulated report ${newHazard.id} queued for community verification.`,
      read: false,
    };
    setAlerts((prev) => [newAlert, ...prev]);

    const newActivity: VerificationActivityItem = {
      id: `ACT-${Date.now()}`,
      hazardId: newHazard.id,
      actor: 'Aarav Mehta (Demo)',
      action: 'Submitted',
      targetLabel: `${newHazard.category} (${newHazard.id})`,
      timeAgo: 'Just now',
    };
    setActivities((prev) => [newActivity, ...prev]);

    pushToast('Demo Report Submitted', `${newHazard.id} added to Verification Queue.`);
  };

  const handleConfirmHazard = (hazardId: string) => {
    let updatedScore = 0;
    let updatedStatus: HazardStatus = 'Under Verification';

    setHazards((prev) =>
      prev.map((h) => {
        if (h.id !== hazardId) return h;
        const nextConfirmations = h.confirmations + 1;
        const nextTrust = calculateHazardTrustScore({
          reportAgeHours: h.reportAgeHours,
          confirmations: nextConfirmations,
          contradictions: h.contradictions,
          evidenceQuality: h.evidenceQuality,
          adminReviewed: h.adminReviewed || nextConfirmations >= 5,
        });
        const nextStatus: HazardStatus =
          h.status === 'Resolved' || h.status === 'Under Repair'
            ? h.status
            : nextConfirmations >= 4 || nextTrust >= 74
            ? 'Verified'
            : 'Under Verification';

        const nextRisk = calculateDynamicRiskScore(
          SEVERITY_BASE_SCORE[h.severity],
          90,
          Math.max(30, Math.round(100 - h.reportAgeHours * 2.5)),
          nextTrust
        );

        updatedScore = nextTrust;
        updatedStatus = nextStatus;

        return {
          ...h,
          confirmations: nextConfirmations,
          trustScore: nextTrust,
          riskScore: nextRisk,
          status: nextStatus,
          adminReviewed: h.adminReviewed || nextConfirmations >= 5,
        };
      })
    );

    const target = hazards.find((h) => h.id === hazardId);
    if (target) {
      setActivities((prev) => [
        {
          id: `ACT-${Date.now()}`,
          hazardId,
          actor: 'Aarav Mehta (Demo)',
          action: 'Confirmed',
          targetLabel: `${target.category} (${hazardId})`,
          timeAgo: 'Just now',
        },
        ...prev,
      ]);
      pushToast(
        'Hazard Confirmed',
        `${hazardId} Trust Score updated to ${updatedScore}/100 (${updatedStatus}).`
      );
    }
  };

  const handleDisputeHazard = (hazardId: string) => {
    let updatedScore = 0;
    setHazards((prev) =>
      prev.map((h) => {
        if (h.id !== hazardId) return h;
        const nextContradictions = h.contradictions + 1;
        const nextTrust = calculateHazardTrustScore({
          reportAgeHours: h.reportAgeHours,
          confirmations: h.confirmations,
          contradictions: nextContradictions,
          evidenceQuality: h.evidenceQuality,
          adminReviewed: h.adminReviewed,
        });
        const nextStatus: HazardStatus =
          nextTrust < 55 && h.status === 'Verified' ? 'Under Verification' : h.status;
        updatedScore = nextTrust;
        return {
          ...h,
          contradictions: nextContradictions,
          trustScore: nextTrust,
          status: nextStatus,
        };
      })
    );

    const target = hazards.find((h) => h.id === hazardId);
    if (target) {
      setActivities((prev) => [
        {
          id: `ACT-${Date.now()}`,
          hazardId,
          actor: 'Aarav Mehta (Demo)',
          action: 'Disputed',
          targetLabel: `${target.category} (${hazardId})`,
          timeAgo: 'Just now',
        },
        ...prev,
      ]);
      pushToast('Report Disputed', `${hazardId} Trust Score adjusted to ${updatedScore}/100.`);
    }
  };

  const handleUpdateStatus = (hazardId: string, status: HazardStatus) => {
    setHazards((prev) =>
      prev.map((h) => {
        if (h.id !== hazardId) return h;
        const adminReviewed = status !== 'Reported';
        const nextTrust = calculateHazardTrustScore({
          reportAgeHours: h.reportAgeHours,
          confirmations: h.confirmations,
          contradictions: h.contradictions,
          evidenceQuality: h.evidenceQuality,
          adminReviewed,
        });
        return {
          ...h,
          status,
          adminReviewed,
          trustScore: nextTrust,
          riskScore: status === 'Resolved' ? Math.min(35, h.riskScore) : h.riskScore,
        };
      })
    );

    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        hazardId,
        actor: 'Admin Console (Demo)',
        action: status === 'Resolved' ? 'Marked Resolved' : 'Flagged Repair',
        targetLabel: `${hazardId} → ${status}`,
        timeAgo: 'Just now',
      },
      ...prev,
    ]);

    pushToast('Status Updated', `${hazardId} set to ${status}.`);
  };

  const unreadCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);
  const activeNav = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  const markAllAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  return (
    <MotionConfig reducedMotion="user">
      {showIntro && <IntroRevealOverlay onComplete={() => setShowIntro(false)} />}

      <div className="min-h-screen bg-[#F4F7FB] text-[#0F172A] flex">
        {/* Desktop Persistent Corporate Navy Sidebar */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 bg-[#0B1F3A] border-r border-[#0B1F3A] transition-all duration-200 sticky top-0 h-screen ${
            sidebarCollapsed ? 'w-[74px]' : 'w-[252px]'
          }`}
        >
          {/* Logo Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#FFFFFF]/12">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="focus-visible:outline-2 focus-visible:outline-[#60A5FA] rounded"
            >
              <BrandLogo collapsed={sidebarCollapsed} variant="navy" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded hover:bg-[#132D52] text-[#CBD5E1] hover:text-[#FFFFFF] transition-colors"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FFFFFF] text-[#0B1F3A] font-semibold shadow-xs'
                      : 'text-[#CBD5E1] hover:text-[#FFFFFF] hover:bg-[#132D52]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#1D4ED8]' : 'text-[#93C5FD]'
                    }`}
                  />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Bottom User Profile */}
          <div className="p-3 border-t border-[#FFFFFF]/12">
            <button
              type="button"
              onClick={() => setStoryGuideOpen(true)}
              className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-[#132D52] transition-colors text-left"
              title="Open Judge Demo Tour"
            >
              <img
                src={DEMO_IMAGES.avatar}
                alt="Aarav Mehta profile avatar"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[#FFFFFF]/30 shrink-0"
              />
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#FFFFFF] truncate">Aarav Mehta</div>
                  <div className="text-[11px] text-[#93C5FD] truncate">
                    Mobility Ops · Demo Tour
                  </div>
                </div>
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 bg-[#0B1F3A]/50 lg:hidden flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              className="w-72 bg-[#0B1F3A] border-r border-[#FFFFFF]/15 h-full flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-[#FFFFFF]/12">
                <BrandLogo variant="navy" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded text-[#CBD5E1] hover:text-[#FFFFFF]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium ${
                        isActive
                          ? 'bg-[#FFFFFF] text-[#0B1F3A] font-semibold'
                          : 'text-[#CBD5E1] hover:text-[#FFFFFF] hover:bg-[#132D52]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${isActive ? 'text-[#1D4ED8]' : 'text-[#93C5FD]'}`}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-[#FFFFFF]/12 flex items-center gap-3">
                <img
                  src={DEMO_IMAGES.avatar}
                  alt="Aarav Mehta"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-[#FFFFFF]/30"
                />
                <div>
                  <div className="text-xs font-semibold text-[#FFFFFF]">Aarav Mehta</div>
                  <div className="text-[11px] text-[#93C5FD]">Mobility Ops Lead</div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top White Corporate Header */}
          <header className="sticky top-0 z-30 h-16 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-2 rounded-md text-[#475569] hover:text-[#0B1F3A] hover:bg-[#F1F5F9]"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                <div className="hidden sm:flex items-center gap-2 text-[11px] text-[#64748B]">
                  <span className="font-semibold text-[#0B1F3A]">ROADGUARD AI</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-medium text-[#1D4ED8]">{activeNav.breadcrumb}</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-[#0B1F3A] truncate">
                  {activeNav.breadcrumb}
                </div>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <span className="hidden md:inline text-[11px] font-mono font-semibold text-[#1D4ED8] whitespace-nowrap">
                DEMO PROTOTYPE
              </span>

              <span className="hidden sm:inline text-xs font-mono text-[#475569] tabular-nums whitespace-nowrap">
                Nov 27, 2026
              </span>

              {/* Notification Bell & Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((o) => !o)}
                  aria-label="Toggle safety alerts"
                  className="relative p-2 rounded-md bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0B1F3A] transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#DC2626] text-[10px] font-mono font-bold text-[#FFFFFF] flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FFFFFF] border border-[#CBD5E1] rounded-lg shadow-xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B1F3A]">
                        Simulated Safety Alerts
                      </span>
                      <button
                        type="button"
                        onClick={markAllAlertsRead}
                        className="text-[11px] font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="divide-y divide-[#E2E8F0] max-h-80 overflow-y-auto">
                      {alerts.map((alert) => (
                        <button
                          key={alert.id}
                          type="button"
                          onClick={() => {
                            setAlerts((prev) =>
                              prev.map((a) => (a.id === alert.id ? { ...a, read: true } : a))
                            );
                            handleNavigate('map', alert.hazardId);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F1F5F9] transition-colors ${
                            !alert.read ? 'bg-[#EFF6FF]/60' : 'bg-[#FFFFFF]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                            <span className="font-semibold text-[#B45309]">{alert.severity}</span>
                            <span className="tabular-nums">{alert.timeAgo}</span>
                          </div>
                          <div className="text-xs font-bold text-[#0B1F3A] mt-0.5">
                            {alert.title}
                          </div>
                          <div className="text-[11px] text-[#475569] mt-0.5">{alert.summary}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar */}
              <button
                type="button"
                onClick={() => setStoryGuideOpen(true)}
                aria-label="Open Demo Tour & Profile"
                className="flex items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-[#0B1F3A]"
              >
                <img
                  src={DEMO_IMAGES.avatar}
                  alt="User profile"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-[#CBD5E1]"
                />
              </button>
            </div>
          </header>

              {/* Main Content Viewport */}
          <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
            {!showIntro && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activeSection === 'overview' && (
                    <OverviewView
                      hazards={hazards}
                      alerts={alerts}
                      activities={activities}
                      selectedHazardId={selectedHazardId}
                      onSelectHazard={handleSelectHazard}
                      onNavigate={handleNavigate}
                      onOpenStoryGuide={() => setStoryGuideOpen(true)}
                      onReplayIntro={() => setShowIntro(true)}
                    />
                  )}

                {activeSection === 'map' && (
                  <LiveMapView
                    hazards={hazards}
                    selectedHazardId={selectedHazardId}
                    onSelectHazard={handleSelectHazard}
                    onNavigate={handleNavigate}
                  />
                )}

                {activeSection === 'report' && (
                  <ReportHazardView
                    onCreateHazard={handleCreateHazard}
                    onNavigate={handleNavigate}
                  />
                )}

                {activeSection === 'verification' && (
                  <VerificationView
                    hazards={hazards}
                    selectedHazardId={selectedHazardId}
                    onConfirmHazard={handleConfirmHazard}
                    onDisputeHazard={handleDisputeHazard}
                    onNavigate={handleNavigate}
                  />
                )}

                {activeSection === 'intelligence' && (
                  <HazardIntelligenceView
                    hazards={hazards}
                    selectedHazardId={selectedHazardId}
                    onSelectHazard={handleSelectHazard}
                  />
                )}

                {activeSection === 'analytics' && <AnalyticsView />}

                {activeSection === 'admin' && (
                  <AdminConsoleView
                    hazards={hazards}
                    onUpdateStatus={handleUpdateStatus}
                    onNavigate={handleNavigate}
                  />
                )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>

          {/* Quiet Prototype Disclaimer Footer */}
          <footer className="border-t border-[#E2E8F0] px-6 py-4 text-xs text-[#475569] flex flex-col sm:flex-row items-center justify-between gap-2 max-w-[1440px] w-full mx-auto">
            <span className="font-medium text-[#0B1F3A]">
              ROADGUARD AI · Beyond Navigation. Towards Predictive Road Safety.
            </span>
            <span>
              Visual Demo Prototype · Simulated data & heuristic scoring only (not live telemetry)
            </span>
          </footer>
        </div>

        {/* Guided Demo Walkthrough Modal */}
        <DemoStoryGuideModal
          open={storyGuideOpen}
          onClose={() => setStoryGuideOpen(false)}
          onNavigate={handleNavigate}
        />

        {/* Toast Notifications */}
        <div className="fixed bottom-4 right-4 z-[60] space-y-2 pointer-events-none">
          <AnimatePresence>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.16 }}
                className="pointer-events-auto bg-[#0B1F3A] border border-[#1E3A8A] rounded-md px-4 py-3 shadow-xl flex items-start gap-2.5 max-w-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-[#FFFFFF]">{toast.title}</div>
                  <div className="text-[11px] text-[#CBD5E1] mt-0.5">{toast.detail}</div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
