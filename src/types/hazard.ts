export type NavigationSection =
  | 'overview'
  | 'map'
  | 'report'
  | 'verification'
  | 'intelligence'
  | 'analytics'
  | 'admin';

export type HazardCategory =
  | 'Pothole'
  | 'Waterlogging'
  | 'Road Damage'
  | 'Unmarked Speed Breaker'
  | 'Accident-Prone Zone'
  | 'Obstruction';

export type HazardSeverity = 'Low' | 'Moderate' | 'High' | 'Critical';

export type HazardStatus =
  | 'Reported'
  | 'Under Verification'
  | 'Verified'
  | 'Under Repair'
  | 'Resolved';

export type VehicleProfile =
  | 'Two-Wheeler'
  | 'Auto-Rickshaw'
  | 'Passenger Car'
  | 'Heavy Commercial'
  | 'Bicycle';

export type AnalyticsTimeframe = 'today' | '7d' | '30d';

export interface TrustInputs {
  reportAgeHours: number;
  confirmations: number;
  contradictions: number;
  evidenceQuality: number; // 0-100
  adminReviewed: boolean;
}

export interface RiskInputs {
  severityScore: number; // S (0-100)
  vehicleExposure: number; // V (0-100)
  freshness: number; // F (0-100)
  communityConfidence: number; // C (0-100)
}

export interface HazardRecord {
  id: string;
  category: HazardCategory;
  title: string;
  location: string;
  corridor: string;
  lat: number;
  lng: number;
  reportedAt: string;
  reportAgeLabel: string;
  reportAgeHours: number;
  severity: HazardSeverity;
  status: HazardStatus;
  confirmations: number;
  contradictions: number;
  evidenceQuality: number;
  adminReviewed: boolean;
  aiDemoConfidence: number;
  trustScore: number;
  riskScore: number;
  recommendedAction: string;
  description: string;
  imageUrl: string;
  reporterHandle: string;
  isUserSubmitted?: boolean;
}

export interface AlertItem {
  id: string;
  hazardId: string;
  title: string;
  corridor: string;
  severity: HazardSeverity;
  timeAgo: string;
  summary: string;
  read: boolean;
}

export interface VerificationActivityItem {
  id: string;
  hazardId: string;
  actor: string;
  action: 'Confirmed' | 'Disputed' | 'Flagged Repair' | 'Marked Resolved' | 'Submitted';
  targetLabel: string;
  timeAgo: string;
}
