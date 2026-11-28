import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Play,
  ShieldCheck,
  TrendingUp,
  Activity,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertItem,
  HazardRecord,
  NavigationSection,
  VerificationActivityItem,
} from '../types/hazard';
import {
  ANALYTICS_SERIES_BY_TIMEFRAME,
  getSeverityColor,
  getStatusColor,
} from '../data/demoHazards';
import { RoadNetworkMap } from './RoadNetworkMap';
import { RoadCorridor3DScene } from './RoadCorridor3DScene';

interface OverviewViewProps {
  hazards: HazardRecord[];
  alerts: AlertItem[];
  activities: VerificationActivityItem[];
  selectedHazardId: string | null;
  onSelectHazard: (hazard: HazardRecord) => void;
  onNavigate: (section: NavigationSection, hazardId?: string) => void;
  onOpenStoryGuide: () => void;
  onReplayIntro: () => void;
}

const KPI_SPARKLINES = {
  reported: [18, 22, 19, 25, 21, 27, 29],
  verified: [12, 15, 14, 18, 17, 21, 22],
  highRisk: [19, 20, 22, 21, 24, 22, 23],
  rate: [71, 73, 72, 74, 75, 75, 76],
};

function MiniSparkline({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);
  const points = values
    .map((v, idx) => {
      const x = (idx / (values.length - 1)) * 76;
      const y = 24 - ((v - min) / range) * 18 - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width="76" height="26" viewBox="0 0 76 26" className="shrink-0" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  hazards,
  alerts,
  activities,
  selectedHazardId,
  onSelectHazard,
  onNavigate,
  onOpenStoryGuide,
  onReplayIntro,
}) => {
  const [feedTab, setFeedTab] = useState<'alerts' | 'reports' | 'activity'>('alerts');

  const userSubmittedDelta = hazards.filter((h) => h.isUserSubmitted).length;
  const userVerifiedDelta = hazards.filter(
    (h) => h.isUserSubmitted && h.status === 'Verified'
  ).length;
  const baseVerifiedExtra =
    hazards.filter((h) => !h.isUserSubmitted && h.status === 'Verified').length - 4;

  const totalReportedKpi = 128 + userSubmittedDelta;
  const verifiedKpi = Math.max(94, 94 + userVerifiedDelta + Math.max(0, baseVerifiedExtra));
  const highRiskZonesKpi =
    23 +
    hazards.filter(
      (h) => h.isUserSubmitted && (h.severity === 'High' || h.severity === 'Critical')
    ).length;
  const verificationRateKpi = Math.min(
    98,
    Math.round((verifiedKpi / totalReportedKpi) * 100 + 3)
  );

  const selectedHazard = useMemo(
    () => hazards.find((h) => h.id === selectedHazardId) ?? hazards[0],
    [hazards, selectedHazardId]
  );

  const severityDistribution = useMemo(() => {
    const counts = { Low: 0, Moderate: 0, High: 0, Critical: 0 };
    hazards.forEach((h) => {
      counts[h.severity] += 1;
    });
    return [
      { name: 'Low', count: counts.Low * 4 + 14, color: '#15803D' },
      { name: 'Moderate', count: counts.Moderate * 5 + 22, color: '#B45309' },
      { name: 'High', count: counts.High * 6 + 18, color: '#C2410C' },
      { name: 'Critical', count: counts.Critical * 5 + 11, color: '#DC2626' },
    ];
  }, [hazards]);

  const analytics7d = ANALYTICS_SERIES_BY_TIMEFRAME['7d'];

  const lifecycleSteps: { step: string; target: NavigationSection }[] = [
    { step: 'DETECT', target: 'report' },
    { step: 'LOCATE', target: 'map' },
    { step: 'VERIFY', target: 'verification' },
    { step: 'ASSESS', target: 'intelligence' },
    { step: 'ALERT', target: 'map' },
    { step: 'RESOLVE', target: 'admin' },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Corporate Navy Hero Banner with Live 3D Corridor Twin */}
      <section className="relative overflow-hidden bg-[#0B1F3A] border border-[#0B1F3A] rounded-lg p-6 lg:p-7 shadow-md">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Hero Copy & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="text-[11px] font-mono font-medium tracking-wider text-[#93C5FD]">
                DEMO ENVIRONMENT · SIMULATED LIVE DATA
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-[#FFFFFF] leading-[1.15] [text-wrap:balance]">
                See the Risk Before It Becomes an Accident.
              </h1>
              <p className="text-sm sm:text-[15px] text-[#CBD5E1] leading-relaxed max-w-xl">
                AI-assisted hazard intelligence, community verification, and dynamic risk alerts for
                safer roads. Beyond navigation — predictive road safety for urban corridors.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#FFFFFF] hover:bg-[#F1F5F9] text-sm font-semibold text-[#0B1F3A] transition-colors whitespace-nowrap"
                >
                  <span>Explore Live Map</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#132D52] hover:bg-[#1B3B6B] border border-[#FFFFFF]/20 text-sm font-medium text-[#FFFFFF] transition-colors whitespace-nowrap"
                >
                  <span>Report Demo Hazard</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenStoryGuide}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md text-xs font-medium text-[#93C5FD] hover:bg-[#132D52] border border-[#93C5FD]/30 transition-colors whitespace-nowrap"
                >
                  <span>Judge Demo Tour</span>
                </button>
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-md text-xs font-medium text-[#CBD5E1] hover:text-[#FFFFFF] hover:bg-[#132D52] transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 text-[#60A5FA]" />
                  <span>Replay 3D Intro</span>
                </button>
              </div>

              {/* Product Storytelling Lifecycle Strip */}
              <div className="pt-4 border-t border-[#FFFFFF]/12 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
                <span className="text-[#CBD5E1] font-medium mr-1">System Pipeline:</span>
                {lifecycleSteps.map((item, idx) => (
                  <React.Fragment key={item.step}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.target)}
                      className="font-mono text-[11px] font-semibold tracking-wide text-[#FFFFFF] hover:text-[#93C5FD] transition-colors"
                    >
                      {item.step}
                    </button>
                    {idx < lifecycleSteps.length - 1 && (
                      <span className="text-[#94A3B8]" aria-hidden="true">
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Interactive 3D Corridor Twin */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col"
          >
            <RoadCorridor3DScene onInspectHazard={() => onNavigate('map', hazards[0]?.id)} />
          </motion.div>
        </div>
      </section>

      {/* Four Crisp White KPI Metric Cards */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className="text-left bg-[#FFFFFF] hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-lg p-5 shadow-xs hover:shadow-sm transition-all duration-150 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs text-[#475569] mb-3">
            <span className="font-semibold">Reported Hazards</span>
            <AlertTriangle className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-3xl font-bold text-[#0B1F3A] tabular-nums">
                {totalReportedKpi}
              </div>
              <div className="mt-1 text-xs font-medium text-[#15803D] tabular-nums">
                +12% vs prior 7d · Demo
              </div>
            </div>
            <MiniSparkline values={KPI_SPARKLINES.reported} color="#1D4ED8" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('verification')}
          className="text-left bg-[#FFFFFF] hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-lg p-5 shadow-xs hover:shadow-sm transition-all duration-150 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs text-[#475569] mb-3">
            <span className="font-semibold">Community Verified</span>
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-3xl font-bold text-[#0B1F3A] tabular-nums">{verifiedKpi}</div>
              <div className="mt-1 text-xs font-medium text-[#15803D] tabular-nums">
                +9% trust consensus · Demo
              </div>
            </div>
            <MiniSparkline values={KPI_SPARKLINES.verified} color="#15803D" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="text-left bg-[#FFFFFF] hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-lg p-5 shadow-xs hover:shadow-sm transition-all duration-150 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs text-[#475569] mb-3">
            <span className="font-semibold">High-Risk Zones</span>
            <MapPin className="w-4 h-4 text-[#DC2626]" />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-3xl font-bold text-[#0B1F3A] tabular-nums">
                {highRiskZonesKpi}
              </div>
              <div className="mt-1 text-xs font-medium text-[#B45309] tabular-nums">
                4 critical corridors · Demo
              </div>
            </div>
            <MiniSparkline values={KPI_SPARKLINES.highRisk} color="#B45309" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('intelligence')}
          className="text-left bg-[#FFFFFF] hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-lg p-5 shadow-xs hover:shadow-sm transition-all duration-150 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs text-[#475569] mb-3">
            <span className="font-semibold">Verification Rate</span>
            <ShieldCheck className="w-4 h-4 text-[#0B1F3A]" />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-3xl font-bold text-[#0B1F3A] tabular-nums">
                {verificationRateKpi}%
              </div>
              <div className="mt-1 text-xs font-medium text-[#1D4ED8] tabular-nums">
                28m median verify · Demo
              </div>
            </div>
            <MiniSparkline values={KPI_SPARKLINES.rate} color="#0B1F3A" />
          </div>
        </button>
      </motion.section>

      {/* Main Split Dashboard Layout: Map Left + Feeds Right */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Ahmedabad Corridor Risk Map
              </h2>
              <p className="text-xs text-[#475569]">
                Click any severity marker to preview trust and dynamic risk metrics
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#0B1F3A] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Full Map View</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <RoadNetworkMap
            hazards={hazards}
            selectedHazardId={selectedHazard?.id ?? null}
            onSelectHazard={onSelectHazard}
            heightClass="h-[370px]"
            compactLegend
          />

          {selectedHazard && (
            <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] mb-1">
                  <span
                    className="font-semibold"
                    style={{ color: getSeverityColor(selectedHazard.severity) }}
                  >
                    {selectedHazard.severity} Risk
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedHazard.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#0B1F3A]">
                    {selectedHazard.id}
                  </span>
                </div>
                <div className="text-sm font-bold text-[#0F172A] truncate">
                  {selectedHazard.title}
                </div>
                <div className="text-xs text-[#475569] truncate">{selectedHazard.location}</div>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <div className="text-right">
                  <div className="text-[11px] text-[#475569]">Trust Score</div>
                  <div className="text-base font-bold font-mono text-[#15803D] tabular-nums">
                    {selectedHazard.trustScore}/100
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#475569]">Risk Score</div>
                  <div className="text-base font-bold font-mono text-[#B45309] tabular-nums">
                    {selectedHazard.riskScore}/100
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('intelligence', selectedHazard.id)}
                  className="px-3.5 py-2 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-xs font-semibold text-[#FFFFFF] transition-colors whitespace-nowrap"
                >
                  Inspect
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Operational Feed */}
        <div className="lg:col-span-5 flex flex-col bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-[#0B1F3A]">Operational Feed</h2>
            <span className="text-[11px] text-[#64748B]">Simulated stream</span>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-md mb-4">
            <button
              type="button"
              onClick={() => setFeedTab('alerts')}
              className={`py-1.5 px-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                feedTab === 'alerts'
                  ? 'bg-[#FFFFFF] text-[#0B1F3A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0B1F3A]'
              }`}
            >
              Safety Alerts
            </button>
            <button
              type="button"
              onClick={() => setFeedTab('reports')}
              className={`py-1.5 px-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                feedTab === 'reports'
                  ? 'bg-[#FFFFFF] text-[#0B1F3A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0B1F3A]'
              }`}
            >
              Recent Reports
            </button>
            <button
              type="button"
              onClick={() => setFeedTab('activity')}
              className={`py-1.5 px-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                feedTab === 'activity'
                  ? 'bg-[#FFFFFF] text-[#0B1F3A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0B1F3A]'
              }`}
            >
              Verification
            </button>
          </div>

          <div className="flex-1 divide-y divide-[#E2E8F0] overflow-y-auto max-h-[400px] pr-1">
            {feedTab === 'alerts' &&
              alerts.map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => onNavigate('map', alert.hazardId)}
                  className="w-full text-left py-3.5 first:pt-1 hover:bg-[#F8FAFC] px-2 -mx-2 rounded transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span
                      className="font-semibold"
                      style={{ color: getSeverityColor(alert.severity) }}
                    >
                      {alert.severity} Advisory
                    </span>
                    <span className="text-[#64748B] tabular-nums">{alert.timeAgo}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#0F172A]">{alert.title}</div>
                  <div className="text-xs text-[#475569] mt-0.5">{alert.corridor}</div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{alert.summary}</p>
                </button>
              ))}

            {feedTab === 'reports' &&
              hazards.slice(0, 6).map((hazard) => (
                <button
                  key={hazard.id}
                  type="button"
                  onClick={() => onSelectHazard(hazard)}
                  className="w-full text-left py-3 first:pt-1 hover:bg-[#F8FAFC] px-2 -mx-2 rounded transition-colors"
                >
                  <div className="flex items-center justify-between text-xs text-[#475569] mb-1">
                    <span>
                      {hazard.category} ·{' '}
                      <span
                        className="font-medium"
                        style={{ color: getStatusColor(hazard.status) }}
                      >
                        {hazard.status}
                      </span>
                    </span>
                    <span className="tabular-nums">{hazard.reportAgeLabel}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#0F172A] truncate">
                    {hazard.title}
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#475569] mt-1">
                    <span className="truncate max-w-[200px]">{hazard.corridor}</span>
                    <span className="font-mono tabular-nums text-[#0B1F3A] font-medium">
                      Trust {hazard.trustScore} · Risk {hazard.riskScore}
                    </span>
                  </div>
                </button>
              ))}

            {feedTab === 'activity' &&
              activities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate('verification', act.hazardId)}
                  className="w-full text-left py-3.5 first:pt-1 hover:bg-[#F8FAFC] px-2 -mx-2 rounded transition-colors"
                >
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-1">
                    <span className="font-semibold text-[#1D4ED8]">{act.action}</span>
                    <span className="tabular-nums">{act.timeAgo}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#0F172A]">{act.targetLabel}</div>
                  <div className="text-xs text-[#475569] mt-0.5">Reviewer: {act.actor}</div>
                </button>
              ))}
          </div>

          <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
            <span className="text-[#475569]">Queue requires human review</span>
            <button
              type="button"
              onClick={() => onNavigate('verification')}
              className="font-semibold text-[#1D4ED8] hover:text-[#0B1F3A] transition-colors inline-flex items-center gap-1"
            >
              <span>Open Verification Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Bottom 3 Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#0B1F3A]">Hazard Severity Distribution</h3>
              <p className="text-xs text-[#475569]">Simulated corridor totals</p>
            </div>
            <Activity className="w-4 h-4 text-[#475569]" />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityDistribution} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(15,23,42,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#0F172A',
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={38}>
                  {severityDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#0B1F3A]">7-Day Corridor Risk Index</h3>
              <p className="text-xs text-[#475569]">Simulated composite exposure trend</p>
            </div>
            <TrendingUp className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics7d.dailyTrends} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="rg-risk-area-navy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[40, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#0F172A',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="riskIndex"
                  name="Avg Risk Index"
                  stroke="#0B1F3A"
                  strokeWidth={2.2}
                  fill="url(#rg-risk-area-navy)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#0B1F3A]">Hazard Category Breakdown</h3>
              <p className="text-xs text-[#475569]">Reports by surface & traffic hazard type</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#0B1F3A] transition-colors"
            >
              Details
            </button>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={analytics7d.categoryCounts}
                margin={{ top: 4, right: 16, left: 16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" horizontal={false} />
                <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="category"
                  stroke="#475569"
                  fontSize={11}
                  width={92}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(15,23,42,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#0F172A',
                  }}
                />
                <Bar dataKey="count" name="Reports" fill="#0B1F3A" radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};
