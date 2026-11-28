import React from 'react';
import { ArrowRight, X } from 'lucide-react';
import { NavigationSection } from '../types/hazard';

interface DemoStoryGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (section: NavigationSection, hazardId?: string) => void;
}

const STORY_STEPS: {
  stage: string;
  title: string;
  description: string;
  section: NavigationSection;
  hazardId?: string;
}[] = [
  {
    stage: '01 · OVERVIEW',
    title: 'Platform Telemetry & Corridor Summary',
    description:
      'Start on the Overview Dashboard showing simulated KPIs, the Ahmedabad corridor map, and safety alerts.',
    section: 'overview',
  },
  {
    stage: '02 · LOCATE',
    title: 'Inspect Pothole Marker on Live Hazard Map',
    description:
      'Open the Live Hazard Map and inspect RG-2026-0412 on SG Highway to compare its Trust Score and Dynamic Risk Score.',
    section: 'map',
    hazardId: 'RG-2026-0412',
  },
  {
    stage: '03 · DETECT',
    title: 'Submit Simulated Report with Demo Detection',
    description:
      'Upload or choose a sample dashcam frame and walk through the 5-step simulated AI detection workflow.',
    section: 'report',
  },
  {
    stage: '04 · VERIFY',
    title: 'Confirm Hazard in Community Verification',
    description:
      'Click Confirm Hazard to watch peer confirmations increase and recalculate the Hazard Trust Score in real time.',
    section: 'verification',
  },
  {
    stage: '05 · ASSESS',
    title: 'Simulate Vehicle-Specific Dynamic Risk',
    description:
      'Compare Two-Wheeler vs. Heavy Commercial exposure in Hazard Intelligence using the separate Trust and Risk engines.',
    section: 'intelligence',
    hazardId: 'RG-2026-0412',
  },
  {
    stage: '06 · RESOLVE',
    title: 'Analytics & Municipal Resolution Workflow',
    description:
      'Review corridor trends in Safety Analytics or update remediation status inside the Admin Console.',
    section: 'analytics',
  },
];

export const DemoStoryGuideModal: React.FC<DemoStoryGuideModalProps> = ({
  open,
  onClose,
  onNavigate,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1F3A]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFFFF] border border-[#CBD5E1] rounded-lg max-w-2xl w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#0B1F3A] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono text-[#93C5FD]">
              DETECT → LOCATE → VERIFY → ASSESS → ALERT → RESOLVE
            </div>
            <h3 className="text-base font-bold text-[#FFFFFF] mt-0.5">
              Interactive Hackathon Demo Walkthrough
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-[#132D52] text-[#CBD5E1] hover:text-[#FFFFFF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 divide-y divide-[#E2E8F0] max-h-[70vh] overflow-y-auto">
          {STORY_STEPS.map((item) => (
            <div
              key={item.stage}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-[11px] font-mono font-bold text-[#1D4ED8]">{item.stage}</div>
                <div className="text-sm font-bold text-[#0B1F3A] mt-0.5">{item.title}</div>
                <p className="text-xs text-[#475569] mt-0.5">{item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate(item.section, item.hazardId);
                  onClose();
                }}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#0B1F3A] hover:bg-[#132D52] text-xs font-semibold text-[#FFFFFF] transition-colors self-start sm:self-center"
              >
                <span>Jump</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
