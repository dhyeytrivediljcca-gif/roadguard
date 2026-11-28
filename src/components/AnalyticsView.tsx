import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { AnalyticsTimeframe } from '../types/hazard';
import { ANALYTICS_SERIES_BY_TIMEFRAME } from '../data/demoHazards';

const TIMEFRAMES: { id: AnalyticsTimeframe; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
];

export const AnalyticsView: React.FC = () => {
  const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>('7d');
  const dataset = ANALYTICS_SERIES_BY_TIMEFRAME[timeframe];

  return (
    <div className="space-y-6">
      {/* Header & Interactive Date Filter */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#1D4ED8]">
            CORRIDOR ANALYTICS · SIMULATED INSIGHTS
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B1F3A] mt-0.5">
            Road Safety Intelligence
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            Transforming individual hazard reports into actionable road safety insights.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-md shrink-0 self-start lg:self-auto">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => setTimeframe(tf.id)}
              className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                timeframe === tf.id
                  ? 'bg-[#0B1F3A] text-[#FFFFFF]'
                  : 'text-[#475569] hover:text-[#0B1F3A]'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </section>

      {/* Summary Metric Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            <span>Reports ({dataset.label})</span>
            <BarChart3 className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#0B1F3A] tabular-nums mt-2">
            {dataset.totalReports}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            <span>Verification Performance</span>
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#15803D] tabular-nums mt-2">
            {dataset.verifiedRate}%
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            <span>Median Time to Verify</span>
            <Clock className="w-4 h-4 text-[#0B1F3A]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#0B1F3A] tabular-nums mt-2">
            {dataset.avgVerifyTime}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            <span>Hazards Resolved</span>
            <ShieldAlert className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#0B1F3A] tabular-nums mt-2">
            {dataset.resolvedCount}
          </div>
        </div>
      </section>

      {/* Row 1: Daily Reporting Trends + Hazards by Category */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              Reporting, Verification & Resolution Trends
            </h3>
            <p className="text-xs text-[#475569]">
              Simulated corridor volume across lifecycle stages ({dataset.label})
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataset.dailyTrends} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="rg-rep-navy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B1F3A" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0B1F3A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="rg-ver-green" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15803D" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#15803D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#0F172A',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#475569' }} />
                <Area
                  type="monotone"
                  dataKey="reported"
                  name="Reported"
                  stroke="#0B1F3A"
                  strokeWidth={2}
                  fill="url(#rg-rep-navy)"
                />
                <Area
                  type="monotone"
                  dataKey="verified"
                  name="Verified"
                  stroke="#15803D"
                  strokeWidth={2}
                  fill="url(#rg-ver-green)"
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#1D4ED8"
                  strokeWidth={1.75}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#0B1F3A]">Hazards by Category</h3>
            <p className="text-xs text-[#475569]">Volume and average dynamic risk</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dataset.categoryCounts}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" horizontal={false} />
                <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="category"
                  stroke="#475569"
                  fontSize={11}
                  width={95}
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
                <Bar dataKey="count" name="Hazard Count" fill="#0B1F3A" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Row 2: Resolution Statistics + Vehicle Exposure Analysis */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#0B1F3A]">Hazard Resolution Statistics</h3>
            <p className="text-xs text-[#475569]">
              Distribution across operational remediation stages
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataset.resolutionBreakdown} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                <XAxis dataKey="stage" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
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
                <Bar dataKey="count" name="Hazards" radius={[4, 4, 0, 0]} maxBarSize={44}>
                  {dataset.resolutionBreakdown.map((item) => (
                    <Cell key={item.stage} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#0B1F3A]">Vehicle Exposure Analysis</h3>
            <p className="text-xs text-[#475569]">
              Illustrative vulnerability & average dynamic risk by vehicle class
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataset.vehicleExposure} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                <XAxis dataKey="vehicle" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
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
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="exposure" name="Exposure Score" fill="#0B1F3A" radius={[4, 4, 0, 0]} barSize={18} />
                <Bar dataKey="avgRisk" name="Avg Risk Score" fill="#1D4ED8" radius={[4, 4, 0, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Row 3: High-Risk Zones Corridor Table */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              High-Risk Zones — Ahmedabad Corridor Ranking
            </h3>
            <p className="text-xs text-[#475569]">
              Aggregated simulated clusters requiring proactive speed advisories
            </p>
          </div>
          <span className="text-xs font-mono text-[#64748B]">{dataset.label}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#475569] bg-[#F8FAFC]">
                <th className="py-3 px-5 font-semibold">Zone Segment</th>
                <th className="py-3 px-4 font-semibold">Corridor</th>
                <th className="py-3 px-4 font-semibold text-right">Hazards</th>
                <th className="py-3 px-4 font-semibold text-right">Avg Risk</th>
                <th className="py-3 px-4 font-semibold text-right">Avg Trust</th>
                <th className="py-3 px-5 font-semibold text-right">Operational Posture</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {dataset.highRiskZones.map((zone) => (
                <tr key={zone.zone} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-5 font-semibold text-[#0B1F3A]">{zone.zone}</td>
                  <td className="py-3 px-4 text-[#475569]">{zone.corridor}</td>
                  <td className="py-3 px-4 text-right font-mono text-[#0F172A] tabular-nums">
                    {zone.hazards}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-[#B45309] tabular-nums">
                    {zone.avgRisk}/100
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-[#15803D] tabular-nums">
                    {zone.trustAvg}/100
                  </td>
                  <td className="py-3 px-5 text-right font-semibold text-[#1D4ED8]">
                    {zone.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
