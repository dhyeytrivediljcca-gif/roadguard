import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Cpu,
  MapPin,
  Plus,
  Search,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { HazardRecord, NavigationSection } from '../types/hazard';
import {
  getSeverityColor,
  getStatusColor,
  getTrustConfidenceLabel,
} from '../data/demoHazards';
import { RoadNetworkMap } from './RoadNetworkMap';
import { HazardImage } from './HazardImage';

interface LiveMapViewProps {
  hazards: HazardRecord[];
  selectedHazardId: string | null;
  onSelectHazard: (hazard: HazardRecord) => void;
  onNavigate: (section: NavigationSection, hazardId?: string) => void;
}

type MapFilter = 'all' | 'Pothole' | 'Waterlogging' | 'Road Damage' | 'high-risk';

export const LiveMapView: React.FC<LiveMapViewProps> = ({
  hazards,
  selectedHazardId,
  onSelectHazard,
  onNavigate,
}) => {
  const [activeFilter, setActiveFilter] = useState<MapFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(true);

  const filteredHazards = useMemo(() => {
    return hazards.filter((h) => {
      const matchesFilter =
        activeFilter === 'all'
          ? true
          : activeFilter === 'high-risk'
          ? h.severity === 'High' || h.severity === 'Critical' || h.riskScore >= 80
          : h.category === activeFilter;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        h.title.toLowerCase().includes(q) ||
        h.location.toLowerCase().includes(q) ||
        h.corridor.toLowerCase().includes(q) ||
        h.id.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [hazards, activeFilter, searchQuery]);

  const activeHazard = useMemo(() => {
    const match = filteredHazards.find((h) => h.id === selectedHazardId);
    return match ?? filteredHazards[0] ?? null;
  }, [filteredHazards, selectedHazardId]);

  const handleMarkerClick = (hazard: HazardRecord) => {
    onSelectHazard(hazard);
    setDrawerOpen(true);
  };

  const filterButtons: { id: MapFilter; label: string }[] = [
    { id: 'all', label: 'All Hazards' },
    { id: 'Pothole', label: 'Potholes' },
    { id: 'Waterlogging', label: 'Waterlogging' },
    { id: 'Road Damage', label: 'Road Damage' },
    { id: 'high-risk', label: 'High-Risk Zones' },
  ];

  return (
    <div className="space-y-4">
      {/* Map Toolbar */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-4 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setActiveFilter(btn.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                activeFilter === btn.id
                  ? 'bg-[#0B1F3A] text-[#FFFFFF]'
                  : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0B1F3A] border border-[#E2E8F0]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search corridor or ID..."
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:border-[#0B1F3A] focus:bg-[#FFFFFF]"
            />
          </div>

          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-xs font-semibold text-[#FFFFFF] transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Report New Hazard</span>
          </button>
        </div>
      </div>

      {/* Illustrative Data Disclaimer Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#475569]">
        <span>
          Initial focus: <strong className="text-[#0B1F3A]">Ahmedabad, Gujarat</strong> · Markers
          represent illustrative simulated road hazards, not verified live road conditions.
        </span>
        <span className="font-mono tabular-nums font-semibold text-[#0B1F3A]">
          Showing {filteredHazards.length} of {hazards.length} demo markers
        </span>
      </div>

      {/* Map + Detail Panel Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className={drawerOpen && activeHazard ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <RoadNetworkMap
            hazards={filteredHazards}
            selectedHazardId={activeHazard?.id ?? null}
            onSelectHazard={handleMarkerClick}
            heightClass="h-[540px] lg:h-[600px]"
          />

          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
            {filteredHazards.map((h) => {
              const selected = activeHazard?.id === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => handleMarkerClick(h)}
                  className={`shrink-0 text-left px-3 py-2 rounded-md border transition-colors ${
                    selected
                      ? 'bg-[#0B1F3A] border-[#0B1F3A] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0B1F3A]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[11px]">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: getSeverityColor(h.severity) }}
                    />
                    <span className={`font-mono ${selected ? 'text-[#93C5FD]' : 'text-[#64748B]'}`}>
                      {h.id}
                    </span>
                  </div>
                  <div
                    className={`text-xs font-semibold mt-0.5 max-w-[165px] truncate ${
                      selected ? 'text-[#FFFFFF]' : 'text-[#0F172A]'
                    }`}
                  >
                    {h.category} · {h.corridor}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Panel */}
        {drawerOpen && activeHazard && (
          <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg shadow-xs flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#E2E8F0] bg-[#0B1F3A] flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono text-[#93C5FD]">{activeHazard.id}</div>
                <h3 className="text-sm font-semibold text-[#FFFFFF]">Hazard Inspection</h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close detail panel"
                className="p-1.5 rounded hover:bg-[#132D52] text-[#CBD5E1] hover:text-[#FFFFFF] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <HazardImage
              src={activeHazard.imageUrl}
              alt={`${activeHazard.category} at ${activeHazard.location}`}
              category={activeHazard.category}
              className="w-full h-44 object-cover border-b border-[#E2E8F0]"
            />

            <div className="p-5 flex-1 space-y-4 overflow-y-auto">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] mb-1">
                  <span
                    className="font-semibold"
                    style={{ color: getSeverityColor(activeHazard.severity) }}
                  >
                    {activeHazard.severity} Severity
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeHazard.category}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className="font-medium"
                    style={{ color: getStatusColor(activeHazard.status) }}
                  >
                    {activeHazard.status}
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#0B1F3A] leading-snug">
                  {activeHazard.title}
                </h4>
                <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                  {activeHazard.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3">
                  <div className="flex items-center justify-between text-[11px] text-[#475569] mb-1">
                    <span>Hazard Trust Score</span>
                    <Shield className="w-3.5 h-3.5 text-[#15803D]" />
                  </div>
                  <div className="text-xl font-bold font-mono text-[#0B1F3A] tabular-nums">
                    {activeHazard.trustScore}
                    <span className="text-xs font-normal text-[#64748B]">/100</span>
                  </div>
                  <div className="text-[11px] font-medium text-[#15803D] mt-0.5">
                    {getTrustConfidenceLabel(activeHazard.trustScore).label}
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3">
                  <div className="flex items-center justify-between text-[11px] text-[#475569] mb-1">
                    <span>Dynamic Risk Score</span>
                    <Cpu className="w-3.5 h-3.5 text-[#B45309]" />
                  </div>
                  <div className="text-xl font-bold font-mono text-[#0B1F3A] tabular-nums">
                    {activeHazard.riskScore}
                    <span className="text-xs font-normal text-[#64748B]">/100</span>
                  </div>
                  <div className="text-[11px] font-medium text-[#B45309] mt-0.5">
                    Two-Wheeler Profile
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[#E2E8F0] text-xs">
                <div className="py-2.5 flex items-start justify-between gap-3">
                  <span className="text-[#475569] flex items-center gap-1.5 shrink-0">
                    <MapPin className="w-3.5 h-3.5" /> Location
                  </span>
                  <span className="text-[#0F172A] font-medium text-right">
                    {activeHazard.location}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[#475569] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Reported Time
                  </span>
                  <span className="text-[#0F172A] font-mono tabular-nums">
                    {activeHazard.reportedAt} ({activeHazard.reportAgeLabel})
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[#475569] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirmations
                  </span>
                  <span className="text-[#0F172A] font-mono tabular-nums">
                    {activeHazard.confirmations} verified · {activeHazard.contradictions} disputed
                  </span>
                </div>
              </div>

              <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-md p-3.5">
                <div className="text-[11px] font-bold text-[#1D4ED8] mb-1">
                  Recommended Driver Action
                </div>
                <div className="text-xs text-[#0B1F3A] font-medium leading-relaxed">
                  {activeHazard.recommendedAction}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('verification', activeHazard.id)}
                  className="px-3 py-2 rounded-md bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-xs font-semibold text-[#0B1F3A] transition-colors"
                >
                  Verify in Queue
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('intelligence', activeHazard.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-xs font-semibold text-[#FFFFFF] transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Simulate Risk</span>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
