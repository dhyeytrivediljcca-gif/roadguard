import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FileImage,
  Loader2,
  MapPin,
  ShieldAlert,
  Upload,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import {
  HazardCategory,
  HazardRecord,
  HazardSeverity,
  NavigationSection,
} from '../types/hazard';
import {
  AHMEDABAD_CORRIDORS,
  DEMO_IMAGES,
  SEVERITY_BASE_SCORE,
  calculateDynamicRiskScore,
  calculateHazardTrustScore,
  getDefaultRecommendation,
  getSeverityColor,
} from '../data/demoHazards';
import { HazardImage } from './HazardImage';

interface ReportHazardViewProps {
  onCreateHazard: (hazard: HazardRecord) => void;
  onNavigate: (section: NavigationSection, hazardId?: string) => void;
}

const CATEGORIES: HazardCategory[] = [
  'Pothole',
  'Waterlogging',
  'Road Damage',
  'Unmarked Speed Breaker',
  'Accident-Prone Zone',
  'Obstruction',
];

const SEVERITIES: HazardSeverity[] = ['Low', 'Moderate', 'High', 'Critical'];

const SAMPLE_EVIDENCE_PRESETS: { label: string; category: HazardCategory; url: string }[] = [
  { label: 'Dashcam Pothole', category: 'Pothole', url: DEMO_IMAGES.pothole },
  { label: 'Monsoon Waterlogging', category: 'Waterlogging', url: DEMO_IMAGES.waterlogging },
  { label: 'Cracked Shoulder', category: 'Road Damage', url: DEMO_IMAGES.roadDamage },
  { label: 'Unmarked Speed Hump', category: 'Unmarked Speed Breaker', url: DEMO_IMAGES.speedBreaker },
];

const PROCESSING_STEPS = [
  { code: 'STEP 01', label: 'Image Received', detail: 'Validating frame dimensions and road surface crop' },
  { code: 'STEP 02', label: 'AI-Assisted Detection (Simulated)', detail: 'Simulating bounding classification & severity estimation' },
  { code: 'STEP 03', label: 'Location Attached (Demo)', detail: 'Snapping coordinates to Ahmedabad arterial corridor' },
  { code: 'STEP 04', label: 'Report Created', detail: 'Generating structured demo hazard record' },
  { code: 'STEP 05', label: 'Community Verification Pending', detail: 'Queued for peer confirmation before wide alert' },
];

export const ReportHazardView: React.FC<ReportHazardViewProps> = ({
  onCreateHazard,
  onNavigate,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [category, setCategory] = useState<HazardCategory>('Pothole');
  const [severity, setSeverity] = useState<HazardSeverity>('High');
  const [location, setLocation] = useState('SG Highway, Near Prahlad Nagar Crossroad, Ahmedabad');
  const [selectedCorridorIndex, setSelectedCorridorIndex] = useState(0);
  const [description, setDescription] = useState(
    'Deep surface cavity along the left commuter lane causing sudden swerving near peak traffic.'
  );
  const [previewUrl, setPreviewUrl] = useState<string>(DEMO_IMAGES.pothole);
  const [fileName, setFileName] = useState<string>('sample_dashcam_pothole.jpg');

  const [phase, setPhase] = useState<'form' | 'processing' | 'success'>('form');
  const [completedStepIndex, setCompletedStepIndex] = useState<number>(-1);
  const [createdReport, setCreatedReport] = useState<HazardRecord | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setFileName(file.name);
  };

  const handleSelectSample = (preset: (typeof SAMPLE_EVIDENCE_PRESETS)[number]) => {
    setPreviewUrl(preset.url);
    setCategory(preset.category);
    setFileName(`${preset.label.toLowerCase().replace(/\s+/g, '_')}.jpg`);
  };

  const handleSelectCorridor = (idx: number) => {
    setSelectedCorridorIndex(idx);
    setLocation(AHMEDABAD_CORRIDORS[idx].name + ', Ahmedabad');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;

    setPhase('processing');
    setCompletedStepIndex(0);

    const corridorPreset = AHMEDABAD_CORRIDORS[selectedCorridorIndex] ?? AHMEDABAD_CORRIDORS[0];
    const jitterLat = (Math.random() - 0.5) * 0.008;
    const jitterLng = (Math.random() - 0.5) * 0.008;

    const aiConfidence = severity === 'Critical' ? 94 : severity === 'High' ? 91 : 86;
    const initialTrust = calculateHazardTrustScore({
      reportAgeHours: 0.1,
      confirmations: 1,
      contradictions: 0,
      evidenceQuality: 88,
      adminReviewed: false,
    });
    const initialRisk = calculateDynamicRiskScore(
      SEVERITY_BASE_SCORE[severity],
      90,
      98,
      initialTrust
    );

    const reportId = `RG-2026-${Math.floor(420 + Math.random() * 570)}`;
    const newHazard: HazardRecord = {
      id: reportId,
      category,
      title: `${category} — ${corridorPreset.corridor}`,
      location: location.trim(),
      corridor: corridorPreset.corridor,
      lat: +(corridorPreset.lat + jitterLat).toFixed(5),
      lng: +(corridorPreset.lng + jitterLng).toFixed(5),
      reportedAt: 'Nov 27, Just now',
      reportAgeLabel: 'Just now',
      reportAgeHours: 0.1,
      severity,
      status: 'Under Verification',
      confirmations: 1,
      contradictions: 0,
      evidenceQuality: 88,
      adminReviewed: false,
      aiDemoConfidence: aiConfidence,
      trustScore: initialTrust,
      riskScore: initialRisk,
      recommendedAction: getDefaultRecommendation(category, severity),
      description:
        description.trim() ||
        `Simulated commuter submission for ${category.toLowerCase()} along ${corridorPreset.corridor}.`,
      imageUrl: previewUrl,
      reporterHandle: 'Aarav Mehta (Demo)',
      isUserSubmitted: true,
    };

    PROCESSING_STEPS.forEach((_, idx) => {
      window.setTimeout(() => {
        setCompletedStepIndex(idx + 1);
        if (idx === PROCESSING_STEPS.length - 1) {
          window.setTimeout(() => {
            onCreateHazard(newHazard);
            setCreatedReport(newHazard);
            setPhase('success');
          }, 420);
        }
      }, (idx + 1) * 520);
    });
  };

  const resetForm = () => {
    setPhase('form');
    setCompletedStepIndex(-1);
    setCreatedReport(null);
  };

  if (phase === 'processing') {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-6 sm:p-8 shadow-xs">
          <div className="text-xs font-mono font-semibold text-[#1D4ED8] mb-2">
            SIMULATED INGESTION PIPELINE
          </div>
          <h2 className="text-xl font-bold text-[#0B1F3A]">Processing Hazard Report</h2>
          <p className="text-xs text-[#475569] mt-1 mb-6">
            Demonstrating client-side simulated detection and verification staging. No live AI
            inference or municipal dispatch is triggered.
          </p>

          <div className="space-y-3">
            {PROCESSING_STEPS.map((step, idx) => {
              const isDone = completedStepIndex > idx;
              const isCurrent = completedStepIndex === idx;
              return (
                <div
                  key={step.code}
                  className={`flex items-start gap-3.5 p-3.5 rounded-md border transition-colors ${
                    isDone
                      ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                      : isCurrent
                      ? 'bg-[#EFF6FF] border-[#93C5FD]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-60'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-[#1D4ED8] animate-spin" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-[#CBD5E1]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#0B1F3A]">{step.code}</span>
                      <span className="text-[#94A3B8]" aria-hidden="true">
                        —
                      </span>
                      <span className="font-semibold text-[#0F172A]">{step.label}</span>
                    </div>
                    <div className="text-xs text-[#475569] mt-0.5">{step.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'success' && createdReport) {
    return (
      <div className="max-w-3xl mx-auto py-6">
        <div className="bg-[#FFFFFF] border border-[#CBD5E1] rounded-lg overflow-hidden shadow-xs">
          <div className="p-6 sm:p-8 border-b border-[#E2E8F0] bg-[#0B1F3A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-md bg-[#15803D] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <div>
                <div className="text-xs font-mono text-[#93C5FD]">DEMO SUBMISSION COMPLETE</div>
                <h2 className="text-xl font-bold text-[#FFFFFF] mt-0.5">
                  Your report has been submitted.
                </h2>
                <p className="text-xs text-[#CBD5E1] mt-1">
                  Added to the simulated Ahmedabad corridor feed and queued for community
                  verification.
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <div className="text-[11px] text-[#CBD5E1]">Report ID</div>
              <div className="text-base font-mono font-bold text-[#FFFFFF] tabular-nums">
                {createdReport.id}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5">
              <HazardImage
                src={createdReport.imageUrl}
                alt={createdReport.title}
                category={createdReport.category}
                className="w-full h-44 object-cover rounded-md border border-[#E2E8F0]"
              />
            </div>

            <div className="md:col-span-7 divide-y divide-[#E2E8F0] text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#475569]">Hazard Category</span>
                <span className="font-semibold text-[#0B1F3A]">{createdReport.category}</span>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-4">
                <span className="text-[#475569] shrink-0">Location</span>
                <span className="font-medium text-[#0F172A] text-right">
                  {createdReport.location}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#475569]">Initial Severity</span>
                <span
                  className="font-semibold"
                  style={{ color: getSeverityColor(createdReport.severity) }}
                >
                  {createdReport.severity}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#475569]">AI Demo Confidence (Simulated)</span>
                <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
                  {createdReport.aiDemoConfidence}%
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#475569]">Verification Status</span>
                <span className="font-semibold text-[#B45309]">
                  Community Verification Pending
                </span>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] text-xs font-medium text-[#475569] hover:text-[#0B1F3A] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Submit Another Demo Report</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('map', createdReport.id)}
                className="px-4 py-2 rounded-md bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-xs font-semibold text-[#0B1F3A] transition-colors"
              >
                View on Live Map
              </button>
              <button
                type="button"
                onClick={() => onNavigate('verification', createdReport.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-xs font-semibold text-[#FFFFFF] transition-colors"
              >
                <span>Review in Community Verification</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-8 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-6 shadow-xs space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">Report a Road Hazard</h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Interactive prototype workflow — creates a live simulated record across Map,
              Verification, and Admin Console.
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[#1D4ED8]">
            SIMULATED WORKFLOW
          </span>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0B1F3A] mb-2.5">
            1. Hazard Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`text-left px-3.5 py-2.5 rounded-md border text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0B1F3A] border-[#0B1F3A] text-[#FFFFFF]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0B1F3A] hover:border-[#CBD5E1]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <label className="text-xs font-bold text-[#0B1F3A]">
              2. Photographic Evidence (Upload or Select Sample)
            </label>
            <span className="text-[11px] text-[#64748B]">{fileName}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="sm:col-span-6 border border-dashed border-[#94A3B8] hover:border-[#0B1F3A] bg-[#F8FAFC] rounded-md p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <Upload className="w-6 h-6 text-[#1D4ED8] mb-2" />
              <div className="text-xs font-semibold text-[#0B1F3A]">
                Click to attach dashcam or phone photo
              </div>
              <div className="text-[11px] text-[#64748B] mt-1">
                JPG, PNG previewed locally in browser
              </div>
            </div>

            <div className="sm:col-span-6 relative rounded-md overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
              <HazardImage
                src={previewUrl}
                alt="Selected hazard preview"
                category={category}
                className="w-full h-40 object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0B1F3A]/90 via-[#0B1F3A]/60 to-transparent px-3 py-2 flex items-center justify-between text-[11px]">
                <span className="text-[#FFFFFF] flex items-center gap-1.5 font-medium">
                  <FileImage className="w-3.5 h-3.5 text-[#93C5FD]" />
                  Evidence Preview
                </span>
                <span className="text-[#CBD5E1] font-mono">DEMO</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#475569] font-medium">Quick demo frames:</span>
            {SAMPLE_EVIDENCE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleSelectSample(preset)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                  previewUrl === preset.url
                    ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0B1F3A]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="rg-location-input" className="block text-xs font-bold text-[#0B1F3A] mb-2">
            3. Corridor Location (Ahmedabad Demo Network)
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#1D4ED8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="rg-location-input"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              placeholder="Enter street, intersection, or landmark..."
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-md pl-9 pr-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:border-[#0B1F3A] focus:bg-[#FFFFFF]"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {AHMEDABAD_CORRIDORS.map((c, idx) => (
              <button
                key={c.corridor}
                type="button"
                onClick={() => handleSelectCorridor(idx)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                  selectedCorridorIndex === idx
                    ? 'bg-[#0B1F3A] border-[#0B1F3A] text-[#FFFFFF]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0B1F3A]'
                }`}
              >
                {c.corridor}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0B1F3A] mb-2">
            4. Initial Severity Assessment
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {SEVERITIES.map((sev) => {
              const active = severity === sev;
              const color = getSeverityColor(sev);
              return (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverity(sev)}
                  style={active ? { borderColor: color } : undefined}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-md border text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#F8FAFC] text-[#0B1F3A] ring-1 ring-[#0B1F3A]/15'
                      : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#475569] hover:text-[#0B1F3A]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  <span>{sev}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="rg-desc-input" className="block text-xs font-bold text-[#0B1F3A] mb-2">
            5. Hazard Observation Notes
          </label>
          <textarea
            id="rg-desc-input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe lane position, depth, visibility at night, or vehicle impact..."
            className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-md px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:border-[#0B1F3A] focus:bg-[#FFFFFF]"
          />
        </div>

        <div className="pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0]">
          <span className="text-xs text-[#475569]">
            Simulated submission enters Community Verification immediately.
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-sm font-semibold text-[#FFFFFF] transition-colors whitespace-nowrap"
          >
            <span>Submit Demo Report</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      <aside className="lg:col-span-4 space-y-4">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0B1F3A]">
            <ShieldAlert className="w-4 h-4 text-[#1D4ED8]" />
            <span>How Reporting Works (Demo)</span>
          </div>
          <p className="text-xs text-[#475569] leading-relaxed">
            In the ROADGUARD AI product concept, individual reports never immediately broadcast
            unverified alerts. Instead, every submission passes through simulated detection staging
            and community consensus scoring before elevating corridor risk.
          </p>

          <div className="divide-y divide-[#E2E8F0] text-xs">
            <div className="py-2.5">
              <div className="font-semibold text-[#0B1F3A]">1. Automated Triage (Simulated)</div>
              <div className="text-[#475569] mt-0.5">
                Assigns category tag, initial confidence, and corridor coordinates.
              </div>
            </div>
            <div className="py-2.5">
              <div className="font-semibold text-[#0B1F3A]">2. Trust Score Initialization</div>
              <div className="text-[#475569] mt-0.5">
                New reports begin with moderate trust until corroborated by nearby commuters.
              </div>
            </div>
            <div className="py-2.5">
              <div className="font-semibold text-[#0B1F3A]">3. Lifecycle Progression</div>
              <div className="text-[#475569] mt-0.5">
                Reported → Under Verification → Verified → Resolved.
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
