import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { HazardRecord, HazardStatus, NavigationSection } from '../types/hazard';
import { getSeverityColor, getStatusColor } from '../data/demoHazards';
import { HazardImage } from './HazardImage';

interface AdminConsoleViewProps {
  hazards: HazardRecord[];
  onUpdateStatus: (hazardId: string, status: HazardStatus) => void;
  onNavigate: (section: NavigationSection, hazardId?: string) => void;
}

const ALL_STATUSES: HazardStatus[] = [
  'Reported',
  'Under Verification',
  'Verified',
  'Under Repair',
  'Resolved',
];

export const AdminConsoleView: React.FC<AdminConsoleViewProps> = ({
  hazards,
  onUpdateStatus,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<HazardStatus | 'All'>('All');
  const [drawerHazardId, setDrawerHazardId] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      total: hazards.length,
      pending: hazards.filter(
        (h) => h.status === 'Reported' || h.status === 'Under Verification'
      ).length,
      verified: hazards.filter((h) => h.status === 'Verified').length,
      underRepair: hazards.filter((h) => h.status === 'Under Repair').length,
      resolved: hazards.filter((h) => h.status === 'Resolved').length,
    };
  }, [hazards]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hazards.filter((h) => {
      const matchesStatus = statusFilter === 'All' || h.status === statusFilter;
      const matchesSearch =
        !q ||
        h.id.toLowerCase().includes(q) ||
        h.category.toLowerCase().includes(q) ||
        h.location.toLowerCase().includes(q) ||
        h.corridor.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [hazards, search, statusFilter]);

  const drawerHazard = useMemo(
    () => hazards.find((h) => h.id === drawerHazardId) ?? null,
    [hazards, drawerHazardId]
  );

  return (
    <div className="space-y-6">
      {/* 5 Summary Metric Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Total Reports</span>
            <ClipboardList className="w-4 h-4 text-[#0B1F3A]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#0B1F3A] tabular-nums mt-2">
            {counts.total}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Pending Verification</span>
            <Clock className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#B45309] tabular-nums mt-2">
            {counts.pending}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Verified Hazards</span>
            <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#1D4ED8] tabular-nums mt-2">
            {counts.verified}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Under Repair</span>
            <Wrench className="w-4 h-4 text-[#0369A1]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#0369A1] tabular-nums mt-2">
            {counts.underRepair}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Resolved Hazards</span>
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#15803D] tabular-nums mt-2">
            {counts.resolved}
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg overflow-hidden shadow-xs">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...ALL_STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-[#0B1F3A] text-[#FFFFFF]'
                    : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0B1F3A] border border-[#E2E8F0]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by ID, corridor, category..."
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:border-[#0B1F3A] focus:bg-[#FFFFFF]"
            />
          </div>
        </div>

        {/* High-Density Management Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                <th className="py-3 px-4 font-semibold">Report ID</th>
                <th className="py-3 px-4 font-semibold">Hazard Type</th>
                <th className="py-3 px-4 font-semibold">Location</th>
                <th className="py-3 px-4 font-semibold">Severity</th>
                <th className="py-3 px-4 font-semibold text-right">Trust Score</th>
                <th className="py-3 px-4 font-semibold text-right">Risk Score</th>
                <th className="py-3 px-4 font-semibold">Report Date</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((hazard) => (
                <tr
                  key={hazard.id}
                  onClick={() => setDrawerHazardId(hazard.id)}
                  className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-mono font-semibold text-[#1D4ED8] whitespace-nowrap">
                    {hazard.id}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#0B1F3A] whitespace-nowrap">
                    {hazard.category}
                  </td>
                  <td className="py-3 px-4 text-[#475569] max-w-[230px] truncate">
                    {hazard.location}
                  </td>
                  <td
                    className="py-3 px-4 font-semibold whitespace-nowrap"
                    style={{ color: getSeverityColor(hazard.severity) }}
                  >
                    {hazard.severity}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-[#15803D] tabular-nums">
                    {hazard.trustScore}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-[#B45309] tabular-nums">
                    {hazard.riskScore}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#64748B] whitespace-nowrap tabular-nums">
                    {hazard.reportedAt}
                  </td>
                  <td
                    className="py-3 px-4 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <select
                      aria-label={`Update status for ${hazard.id}`}
                      value={hazard.status}
                      onChange={(e) =>
                        onUpdateStatus(hazard.id, e.target.value as HazardStatus)
                      }
                      style={{ color: getStatusColor(hazard.status) }}
                      className="bg-[#FFFFFF] border border-[#CBD5E1] rounded px-2 py-1 text-xs font-semibold focus:outline-none focus:border-[#0B1F3A]"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st} className="text-[#0F172A] bg-[#FFFFFF]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td
                    className="py-3 px-4 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setDrawerHazardId(hazard.id)}
                      className="px-2.5 py-1 rounded bg-[#F8FAFC] hover:bg-[#0B1F3A] border border-[#CBD5E1] hover:border-[#0B1F3A] text-xs font-semibold text-[#0B1F3A] hover:text-[#FFFFFF] transition-colors"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="p-8 text-center text-xs text-[#475569]">
            No hazard records match your current search or status filter.
          </div>
        )}
      </section>

      {/* Side Drawer for Hazard Details */}
      {drawerHazard && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1F3A]/45 backdrop-blur-xs flex justify-end"
          onClick={() => setDrawerHazardId(null)}
        >
          <aside
            className="w-full max-w-md bg-[#FFFFFF] border-l border-[#CBD5E1] h-full flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#0B1F3A] flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono text-[#93C5FD]">
                  ADMIN RECORD · {drawerHazard.id}
                </div>
                <h3 className="text-base font-bold text-[#FFFFFF]">{drawerHazard.category}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerHazardId(null)}
                className="p-1.5 rounded hover:bg-[#132D52] text-[#CBD5E1] hover:text-[#FFFFFF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <HazardImage
                src={drawerHazard.imageUrl}
                alt={drawerHazard.title}
                category={drawerHazard.category}
                className="w-full h-44 object-cover rounded-md border border-[#E2E8F0]"
              />

              <div>
                <h4 className="text-sm font-bold text-[#0B1F3A]">{drawerHazard.title}</h4>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                  {drawerHazard.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3">
                  <div className="text-[#475569]">Hazard Trust Score</div>
                  <div className="text-lg font-bold font-mono text-[#15803D] tabular-nums">
                    {drawerHazard.trustScore}/100
                  </div>
                </div>
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3">
                  <div className="text-[#475569]">Dynamic Risk Score</div>
                  <div className="text-lg font-bold font-mono text-[#B45309] tabular-nums">
                    {drawerHazard.riskScore}/100
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[#E2E8F0] text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#475569]">Location</span>
                  <span className="text-[#0F172A] font-medium text-right">
                    {drawerHazard.location}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#475569]">Reporter</span>
                  <span className="text-[#0F172A] font-medium">{drawerHazard.reporterHandle}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#475569]">AI Demo Confidence</span>
                  <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
                    {drawerHazard.aiDemoConfidence}%
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#475569]">Community Consensus</span>
                  <span className="font-mono text-[#0F172A] tabular-nums">
                    {drawerHazard.confirmations} confirms · {drawerHazard.contradictions} disputes
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-[#0B1F3A]">
                  Update Lifecycle Status (Frontend Demo State)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_STATUSES.map((st) => {
                    const active = drawerHazard.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateStatus(drawerHazard.id, st)}
                        className={`px-3 py-2 rounded text-xs font-semibold border text-left transition-colors ${
                          active
                            ? 'bg-[#0B1F3A] border-[#0B1F3A] text-[#FFFFFF]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0B1F3A]'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setDrawerHazardId(null);
                  onNavigate('map', drawerHazard.id);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Locate on Map</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerHazardId(null)}
                className="px-4 py-1.5 rounded bg-[#0B1F3A] text-xs font-semibold text-[#FFFFFF]"
              >
                Done
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
