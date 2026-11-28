import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Car,
  Cpu,
  Info,
  RotateCcw,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { HazardRecord, VehicleProfile } from '../types/hazard';
import {
  SEVERITY_BASE_SCORE,
  VEHICLE_EXPOSURE_PROFILE,
  calculateDynamicRiskScore,
  calculateHazardTrustScore,
  getRiskLevel,
  getTrustConfidenceLabel,
} from '../data/demoHazards';
import { VehicleHazard3DPreview } from './VehicleHazard3DPreview';

interface HazardIntelligenceViewProps {
  hazards: HazardRecord[];
  selectedHazardId: string | null;
  onSelectHazard: (hazard: HazardRecord) => void;
}

const VEHICLE_PROFILES: VehicleProfile[] = [
  'Two-Wheeler',
  'Auto-Rickshaw',
  'Passenger Car',
  'Heavy Commercial',
  'Bicycle',
];

function RadialScoreGauge({
  score,
  color,
  label,
}: {
  score: number;
  color: string;
  label: string;
}) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="9"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 280ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-bold font-mono text-[#0B1F3A] tabular-nums">{score}</span>
        <span className="text-[10px] font-semibold text-[#64748B]">{label}</span>
      </div>
    </div>
  );
}

export const HazardIntelligenceView: React.FC<HazardIntelligenceViewProps> = ({
  hazards,
  selectedHazardId,
  onSelectHazard,
}) => {
  const activeHazard = hazards.find((h) => h.id === selectedHazardId) ?? hazards[0];

  const [reportAgeHours, setReportAgeHours] = useState<number>(activeHazard?.reportAgeHours ?? 1.5);
  const [confirmations, setConfirmations] = useState<number>(activeHazard?.confirmations ?? 8);
  const [contradictions, setContradictions] = useState<number>(activeHazard?.contradictions ?? 0);
  const [evidenceQuality, setEvidenceQuality] = useState<number>(
    activeHazard?.evidenceQuality ?? 92
  );
  const [adminReviewed, setAdminReviewed] = useState<boolean>(activeHazard?.adminReviewed ?? true);

  const [vehicleProfile, setVehicleProfile] = useState<VehicleProfile>('Two-Wheeler');
  const [severityInput, setSeverityInput] = useState<number>(
    activeHazard ? SEVERITY_BASE_SCORE[activeHazard.severity] : 95
  );
  const [vehicleExposure, setVehicleExposure] = useState<number>(92);
  const [freshnessInput, setFreshnessInput] = useState<number>(88);
  const [communityConfidenceInput, setCommunityConfidenceInput] = useState<number>(87);

  useEffect(() => {
    if (!activeHazard) return;
    setReportAgeHours(activeHazard.reportAgeHours);
    setConfirmations(activeHazard.confirmations);
    setContradictions(activeHazard.contradictions);
    setEvidenceQuality(activeHazard.evidenceQuality);
    setAdminReviewed(activeHazard.adminReviewed);

    const baseS = SEVERITY_BASE_SCORE[activeHazard.severity];
    const profileExposure =
      VEHICLE_EXPOSURE_PROFILE[vehicleProfile].categoryModifiers[activeHazard.category];
    const freshVal = Math.max(25, Math.round(100 - activeHazard.reportAgeHours * 2.5));

    setSeverityInput(baseS);
    setVehicleExposure(profileExposure);
    setFreshnessInput(freshVal);
    setCommunityConfidenceInput(activeHazard.trustScore);
  }, [activeHazard?.id]);

  const handleVehicleChange = (profile: VehicleProfile) => {
    setVehicleProfile(profile);
    if (activeHazard) {
      setVehicleExposure(VEHICLE_EXPOSURE_PROFILE[profile].categoryModifiers[activeHazard.category]);
    } else {
      setVehicleExposure(VEHICLE_EXPOSURE_PROFILE[profile].baseExposure);
    }
  };

  const resetToBenchmark = () => {
    setReportAgeHours(1.5);
    setConfirmations(8);
    setContradictions(0);
    setEvidenceQuality(92);
    setAdminReviewed(true);

    setVehicleProfile('Two-Wheeler');
    setSeverityInput(95);
    setVehicleExposure(92);
    setFreshnessInput(88);
    setCommunityConfidenceInput(87);
  };

  const trustScore = calculateHazardTrustScore({
    reportAgeHours,
    confirmations,
    contradictions,
    evidenceQuality,
    adminReviewed,
  });
  const trustStatus = getTrustConfidenceLabel(trustScore);

  const dynamicRiskScore = calculateDynamicRiskScore(
    severityInput,
    vehicleExposure,
    freshnessInput,
    communityConfidenceInput
  );
  const riskMeta = getRiskLevel(dynamicRiskScore);

  const trustFactors = [
    {
      label: 'Independent Community Confirmations',
      value: `${confirmations} confirmations`,
      contribution: Math.min(42, confirmations * 7),
      max: 42,
      color: '#15803D',
    },
    {
      label: 'Photographic Evidence Quality',
      value: `${evidenceQuality}/100`,
      contribution: Math.round((evidenceQuality / 100) * 24),
      max: 24,
      color: '#1D4ED8',
    },
    {
      label: 'Report Age & Temporal Freshness',
      value: `${reportAgeHours.toFixed(1)}h old`,
      contribution: Math.max(4, 22 - Math.min(20, Math.floor(reportAgeHours * 0.45))),
      max: 22,
      color: '#0284C7',
    },
    {
      label: 'Admin Review Verification',
      value: adminReviewed ? 'Reviewed' : 'Pending',
      contribution: adminReviewed ? 12 : 0,
      max: 12,
      color: '#B45309',
    },
  ];

  const trustColor =
    trustStatus.tone === 'green'
      ? '#15803D'
      : trustStatus.tone === 'amber'
      ? '#B45309'
      : '#DC2626';

  return (
    <div className="space-y-6">
      {/* Header & Hazard Selector */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#1D4ED8]">
            DUAL-ENGINE ARCHITECTURE · STRICTLY SEPARATED SCORING
          </div>
          <h2 className="text-lg font-bold text-[#0B1F3A] mt-0.5">
            Hazard Trust Engine vs. Dynamic Risk Engine
          </h2>
          <p className="text-xs text-[#475569] mt-1 max-w-2xl">
            Trust measures whether a report is authentic and current. Dynamic Risk estimates how
            dangerous that hazard is for a specific vehicle profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex flex-col">
            <label htmlFor="rg-intel-select" className="text-[11px] text-[#475569] mb-1">
              Inspect Simulated Hazard
            </label>
            <select
              id="rg-intel-select"
              value={activeHazard?.id ?? ''}
              onChange={(e) => {
                const found = hazards.find((h) => h.id === e.target.value);
                if (found) onSelectHazard(found);
              }}
              className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-md px-3 py-1.5 text-xs text-[#0B1F3A] font-medium focus:outline-none focus:border-[#0B1F3A]"
            >
              {hazards.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.id} · {h.category} ({h.corridor})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={resetToBenchmark}
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-xs font-semibold text-[#FFFFFF] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#93C5FD]" />
            <span>Load Benchmark (87 / 91)</span>
          </button>
        </div>
      </div>

      {/* Side-by-Side Separate Engines */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
        {/* ENGINE A: HAZARD TRUST ENGINE */}
        <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-6 shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Engine A · Hazard Trust Engine</span>
                </div>
                <h3 className="text-base font-bold text-[#0B1F3A] mt-1">
                  Credibility & Data Currency Estimation
                </h3>
                <p className="text-xs text-[#475569] mt-1">
                  Estimates how trustworthy and up-to-date a hazard report is before alerting
                  commuters.
                </p>
              </div>
              <RadialScoreGauge score={trustScore} color={trustColor} label="TRUST / 100" />
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#475569]">Hazard Trust Score</div>
                <div className="text-xl font-bold font-mono text-[#0B1F3A] tabular-nums">
                  {trustScore}/100
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#475569]">Confidence Classification</div>
                <div className="text-sm font-bold font-mono" style={{ color: trustColor }}>
                  {trustStatus.label}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold text-[#0B1F3A]">
                Weighted Factor Contribution
              </div>
              {trustFactors.map((factor) => {
                const pct = Math.round((factor.contribution / factor.max) * 100);
                return (
                  <div key={factor.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#475569]">{factor.label}</span>
                      <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                        {factor.value} (+{factor.contribution} pts)
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: factor.color }}
                      />
                    </div>
                  </div>
                );
              })}

              {contradictions > 0 && (
                <div className="flex items-center justify-between text-xs pt-1 font-medium text-[#DC2626]">
                  <span>Contradictory Reports Penalty</span>
                  <span className="font-mono tabular-nums">
                    {contradictions} disputes (-{contradictions * 11} pts)
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#0B1F3A]">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#1D4ED8]" />
                Simulate Trust Inputs
              </span>
              <span className="text-[11px] text-[#64748B] font-normal">
                Adjust to test consensus impact
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#475569]">Confirmations</span>
                  <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {confirmations}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={confirmations}
                  onChange={(e) => setConfirmations(Number(e.target.value))}
                  className="w-full accent-[#15803D]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#475569]">Contradictory Reports</span>
                  <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {contradictions}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={contradictions}
                  onChange={(e) => setContradictions(Number(e.target.value))}
                  className="w-full accent-[#DC2626]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#475569]">Report Age (hours)</span>
                  <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {reportAgeHours.toFixed(1)}h
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={48}
                  step={0.5}
                  value={reportAgeHours}
                  onChange={(e) => setReportAgeHours(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#475569]">Evidence Quality</span>
                  <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {evidenceQuality}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={evidenceQuality}
                  onChange={(e) => setEvidenceQuality(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-[#475569]">Admin Review Status</span>
              <button
                type="button"
                onClick={() => setAdminReviewed((v) => !v)}
                className={`px-3 py-1 rounded border text-xs font-semibold transition-colors ${
                  adminReviewed
                    ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#15803D]'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#475569]'
                }`}
              >
                {adminReviewed ? 'Reviewed (+12 pts)' : 'Unreviewed (0 pts)'}
              </button>
            </div>
          </div>
        </section>

        {/* ENGINE B: DYNAMIC RISK ENGINE */}
        <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-6 shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#B45309]">
                  <Cpu className="w-4 h-4" />
                  <span>Engine B · Dynamic Risk Engine</span>
                </div>
                <h3 className="text-base font-bold text-[#0B1F3A] mt-1">
                  Vehicle-Specific Hazard Exposure Model
                </h3>
                <p className="text-xs text-[#475569] mt-1">
                  Estimates potential physical risk posed by a hazard to a particular vehicle type.
                </p>
              </div>
              <RadialScoreGauge
                score={dynamicRiskScore}
                color={riskMeta.color}
                label="RISK / 100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#0B1F3A] flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  Select Vehicle Profile
                </span>
                <span className="text-[#64748B]">Updates exposure weight V</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VEHICLE_PROFILES.map((profile) => {
                  const active = vehicleProfile === profile;
                  return (
                    <button
                      key={profile}
                      type="button"
                      onClick={() => handleVehicleChange(profile)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0B1F3A] border-[#0B1F3A] text-[#FFFFFF]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0B1F3A]'
                      }`}
                    >
                      {profile}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive 3D Vehicle-Hazard Exposure Model */}
            <VehicleHazard3DPreview
              vehicleProfile={vehicleProfile}
              riskScore={dynamicRiskScore}
              riskColor={riskMeta.color}
            />

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-4 space-y-3">
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <div className="text-[#475569]">Dynamic Risk Score</div>
                  <div className="text-lg font-bold font-mono text-[#0B1F3A] tabular-nums">
                    {dynamicRiskScore}/100
                  </div>
                </div>
                <div>
                  <div className="text-[#475569]">Risk Level</div>
                  <div className="text-lg font-bold font-mono" style={{ color: riskMeta.color }}>
                    {riskMeta.level}
                  </div>
                </div>
                <div>
                  <div className="text-[#475569]">Vehicle Profile</div>
                  <div className="text-sm font-bold text-[#0B1F3A] mt-0.5">{vehicleProfile}</div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#E2E8F0] flex items-start gap-2 text-xs">
                <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#475569]">Recommended Action: </span>
                  <span className="text-[#0B1F3A] font-semibold">
                    {VEHICLE_EXPOSURE_PROFILE[vehicleProfile].guidancePrefix}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-md p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                  Risk Score = 0.35S + 0.25V + 0.20F + 0.20C
                </span>
                <span className="font-mono text-[11px] text-[#1D4ED8] font-medium tabular-nums">
                  = {(0.35 * severityInput).toFixed(1)} + {(0.25 * vehicleExposure).toFixed(1)} +{' '}
                  {(0.2 * freshnessInput).toFixed(1)} + {(0.2 * communityConfidenceInput).toFixed(1)}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-[11px] text-[#475569]">
                <Info className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <span>
                  Illustrative prototype heuristic (inputs 0–100), not a scientifically validated
                  accident prediction model.
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] space-y-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#0B1F3A]">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#B45309]" />
                Adjust Heuristic Inputs (0–100)
              </span>
              <span className="text-[11px] text-[#64748B] font-normal">
                See real-time score sensitivity
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#475569]">S · Severity (35%)</span>
                  <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {severityInput}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={severityInput}
                  onChange={(e) => setSeverityInput(Number(e.target.value))}
                  className="w-full accent-[#DC2626]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#475569]">V · Vehicle Exposure (25%)</span>
                  <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {vehicleExposure}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={vehicleExposure}
                  onChange={(e) => setVehicleExposure(Number(e.target.value))}
                  className="w-full accent-[#D97706]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#475569]">F · Freshness (20%)</span>
                  <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {freshnessInput}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={freshnessInput}
                  onChange={(e) => setFreshnessInput(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#475569]">C · Community Confidence (20%)</span>
                  <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {communityConfidenceInput}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={communityConfidenceInput}
                  onChange={(e) => setCommunityConfidenceInput(Number(e.target.value))}
                  className="w-full accent-[#15803D]"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
