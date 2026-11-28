import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { HazardRecord, HazardStatus, NavigationSection } from '../types/hazard';
import {
  getSeverityColor,
  getStatusColor,
  getTrustConfidenceLabel,
} from '../data/demoHazards';
import { HazardImage } from './HazardImage';

interface VerificationViewProps {
  hazards: HazardRecord[];
  selectedHazardId: string | null;
  onConfirmHazard: (hazardId: string) => void;
  onDisputeHazard: (hazardId: string) => void;
  onNavigate: (section: NavigationSection, hazardId?: string) => void;
}

const LIFECYCLE_STAGES: HazardStatus[] = [
  'Reported',
  'Under Verification',
  'Verified',
  'Resolved',
];

function LifecycleStepper({ status }: { status: HazardStatus }) {
  const normalizedStage = status === 'Under Repair' ? 'Verified' : status;
  const activeIdx = LIFECYCLE_STAGES.indexOf(normalizedStage);

  return (
    <div className="flex items-center gap-1.5 w-full">
      {LIFECYCLE_STAGES.map((stage, idx) => {
        const reached = idx <= activeIdx;
        const current = idx === activeIdx;
        return (
          <React.Fragment key={stage}>
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  current
                    ? 'bg-[#1D4ED8]'
                    : reached
                    ? 'bg-[#15803D]'
                    : 'bg-[#CBD5E1]'
                }`}
              />
              <span
                className={`text-[10px] font-mono uppercase tracking-wide truncate ${
                  current
                    ? 'text-[#1D4ED8] font-bold'
                    : reached
                    ? 'text-[#0B1F3A] font-medium'
                    : 'text-[#94A3B8]'
                }`}
              >
                {stage}
              </span>
            </div>
            {idx < LIFECYCLE_STAGES.length - 1 && (
              <div
                className={`flex-1 h-px min-w-[10px] ${
                  idx < activeIdx ? 'bg-[#15803D]/50' : 'bg-[#CBD5E1]'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export const VerificationView: React.FC<VerificationViewProps> = ({
  hazards,
  selectedHazardId,
  onConfirmHazard,
  onDisputeHazard,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'pending' | 'all' | 'verified' | 'resolved'>('pending');
  const [detailHazardId, setDetailHazardId] = useState<string | null>(null);

  const filteredHazards = useMemo(() => {
    return hazards.filter((h) => {
      if (filter === 'pending') {
        return h.status === 'Reported' || h.status === 'Under Verification';
      }
      if (filter === 'verified') return h.status === 'Verified' || h.status === 'Under Repair';
      if (filter === 'resolved') return h.status === 'Resolved';
      return true;
    });
  }, [hazards, filter]);

  const detailHazard = useMemo(
    () => hazards.find((h) => h.id === detailHazardId) ?? null,
    [hazards, detailHazardId]
  );

  const pendingCount = hazards.filter(
    (h) => h.status === 'Reported' || h.status === 'Under Verification'
  ).length;
  const verifiedCount = hazards.filter(
    (h) => h.status === 'Verified' || h.status === 'Under Repair'
  ).length;

  return (
    <div className="space-y-6">
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono font-semibold text-[#1D4ED8]">
              CROWD CONSENSUS & TRUST ENGINE
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-0.5">
              Community Verification Queue
            </h2>
            <p className="text-xs text-[#475569] mt-1">
              Confirm or dispute pending hazard reports to observe real-time Hazard Trust Score
              updates and lifecycle transitions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#F1F5F9] p-1 rounded-md border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === 'pending'
                  ? 'bg-[#0B1F3A] text-[#FFFFFF]'
                  : 'text-[#475569] hover:text-[#0B1F3A]'
              }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('verified')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === 'verified'
                  ? 'bg-[#0B1F3A] text-[#FFFFFF]'
                  : 'text-[#475569] hover:text-[#0B1F3A]'
              }`}
            >
              Verified ({verifiedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('resolved')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === 'resolved'
                  ? 'bg-[#0B1F3A] text-[#FFFFFF]'
                  : 'text-[#475569] hover:text-[#0B1F3A]'
              }`}
            >
              Resolved
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-[#0B1F3A] text-[#FFFFFF]'
                  : 'text-[#475569] hover:text-[#0B1F3A]'
              }`}
            >
              All ({hazards.length})
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[#475569] font-medium">Verification Lifecycle:</span>
          <div className="font-mono text-[11px] font-semibold text-[#0B1F3A] flex flex-wrap items-center gap-2">
            <span>REPORTED</span>
            <span className="text-[#94A3B8]">→</span>
            <span className="text-[#B45309]">UNDER VERIFICATION</span>
            <span className="text-[#94A3B8]">→</span>
            <span className="text-[#1D4ED8]">VERIFIED</span>
            <span className="text-[#94A3B8]">→</span>
            <span className="text-[#15803D]">RESOLVED</span>
          </div>
        </div>
      </section>

      {filteredHazards.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-10 text-center space-y-3 shadow-xs">
          <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto" />
          <div className="text-sm font-bold text-[#0B1F3A]">
            No reports currently in this verification filter.
          </div>
          <p className="text-xs text-[#475569] max-w-md mx-auto">
            Submit a new simulated hazard report or switch to All Reports to inspect verified
            records.
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="px-4 py-2 rounded-md bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-semibold text-[#0B1F3A]"
            >
              Show All Reports
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="px-4 py-2 rounded-md bg-[#0B1F3A] text-xs font-semibold text-[#FFFFFF]"
            >
              Report Demo Hazard
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredHazards.map((hazard) => {
            const trustMeta = getTrustConfidenceLabel(hazard.trustScore);
            const isHighlighted = hazard.id === selectedHazardId;

            return (
              <article
                key={hazard.id}
                className={`bg-[#FFFFFF] border rounded-lg overflow-hidden flex flex-col shadow-xs transition-colors ${
                  isHighlighted ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20' : 'border-[#E2E8F0]'
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-5 bg-[#F1F5F9]">
                    <HazardImage
                      src={hazard.imageUrl}
                      alt={`${hazard.category} at ${hazard.corridor}`}
                      category={hazard.category}
                      className="w-full h-44 sm:h-full object-cover"
                    />
                  </div>

                  <div className="sm:col-span-7 p-4 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#475569] mb-1">
                        <span className="font-mono font-semibold text-[#1D4ED8]">{hazard.id}</span>
                        <span className="flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" /> {hazard.reportAgeLabel}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-[#0B1F3A] leading-snug">
                        {hazard.title}
                      </h3>

                      <div className="flex items-center gap-1.5 text-xs text-[#475569] mt-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{hazard.location}</span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span
                          className="font-semibold"
                          style={{ color: getSeverityColor(hazard.severity) }}
                        >
                          {hazard.severity}
                        </span>
                        <span className="text-[#CBD5E1]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#475569]">
                          Confirmations:{' '}
                          <strong className="font-mono text-[#0B1F3A] tabular-nums">
                            {hazard.confirmations}
                          </strong>
                        </span>
                        <span className="text-[#CBD5E1]" aria-hidden="true">
                          ·
                        </span>
                        <span
                          style={{ color: getStatusColor(hazard.status) }}
                          className="font-semibold"
                        >
                          {hazard.status}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                      <span className="text-[#475569] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
                        Trust Score
                      </span>
                      <span className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                        {hazard.trustScore}/100{' '}
                        <span
                          className={`text-[11px] font-semibold ml-1 ${
                            trustMeta.tone === 'green'
                              ? 'text-[#15803D]'
                              : trustMeta.tone === 'amber'
                              ? 'text-[#B45309]'
                              : 'text-[#DC2626]'
                          }`}
                        >
                          ({trustMeta.label})
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-3">
                  <LifecycleStepper status={hazard.status} />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onConfirmHazard(hazard.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#86EFAC] text-xs font-semibold text-[#15803D] transition-colors"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Confirm Hazard</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDisputeHazard(hazard.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FFFFFF] hover:bg-[#FEF2F2] border border-[#CBD5E1] hover:border-[#FCA5A5] text-xs font-medium text-[#475569] hover:text-[#DC2626] transition-colors"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        <span>Dispute Report</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDetailHazardId(hazard.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-xs font-semibold text-[#FFFFFF] transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {detailHazard && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1F3A]/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDetailHazardId(null)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#CBD5E1] rounded-lg max-w-xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#0B1F3A] flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-[#93C5FD]">{detailHazard.id}</span>
                <h3 className="text-base font-bold text-[#FFFFFF]">{detailHazard.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailHazardId(null)}
                className="p-1.5 rounded hover:bg-[#132D52] text-[#CBD5E1] hover:text-[#FFFFFF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <HazardImage
              src={detailHazard.imageUrl}
              alt={detailHazard.title}
              category={detailHazard.category}
              className="w-full h-52 object-cover border-b border-[#E2E8F0]"
            />

            <div className="p-5 space-y-4">
              <LifecycleStepper status={detailHazard.status} />

              <p className="text-xs text-[#475569] leading-relaxed">{detailHazard.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5">
                  <div className="text-[#475569]">Trust Score</div>
                  <div className="text-base font-bold font-mono text-[#15803D] tabular-nums">
                    {detailHazard.trustScore}/100
                  </div>
                </div>
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5">
                  <div className="text-[#475569]">Risk Score</div>
                  <div className="text-base font-bold font-mono text-[#B45309] tabular-nums">
                    {detailHazard.riskScore}/100
                  </div>
                </div>
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5">
                  <div className="text-[#475569]">Confirmations</div>
                  <div className="text-base font-bold font-mono text-[#0B1F3A] tabular-nums">
                    {detailHazard.confirmations}
                  </div>
                </div>
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5">
                  <div className="text-[#475569]">Disputes</div>
                  <div className="text-base font-bold font-mono text-[#0B1F3A] tabular-nums">
                    {detailHazard.contradictions}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onConfirmHazard(detailHazard.id)}
                    className="px-3.5 py-2 rounded-md bg-[#15803D] hover:bg-[#166534] text-xs font-semibold text-[#FFFFFF] transition-colors"
                  >
                    Confirm Hazard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailHazardId(null);
                      onNavigate('intelligence', detailHazard.id);
                    }}
                    className="px-3.5 py-2 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-xs font-semibold text-[#FFFFFF]"
                  >
                    Open in Intelligence
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailHazardId(null)}
                  className="text-xs font-medium text-[#475569] hover:text-[#0B1F3A]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
