import {
  AlertItem,
  AnalyticsTimeframe,
  HazardCategory,
  HazardRecord,
  HazardSeverity,
  HazardStatus,
  TrustInputs,
  VehicleProfile,
  VerificationActivityItem,
} from '../types/hazard';

export const DEMO_IMAGES = {
  pothole: '/src/assets/images/hazard_pothole_ahmedabad_1795839189964.jpg',
  waterlogging: '/src/assets/images/hazard_waterlogging_street_1795839191434.jpg',
  roadDamage: '/src/assets/images/hazard_road_damage_cracks_1795839191523.jpg',
  speedBreaker: '/src/assets/images/hazard_speed_breaker_1795839191831.jpg',
  avatar: '/src/assets/images/avatar_safety_lead_1795839191637.jpg',
} as const;

export const SEVERITY_BASE_SCORE: Record<HazardSeverity, number> = {
  Low: 28,
  Moderate: 56,
  High: 80,
  Critical: 95,
};

export const VEHICLE_EXPOSURE_PROFILE: Record<
  VehicleProfile,
  {
    label: string;
    baseExposure: number;
    categoryModifiers: Record<HazardCategory, number>;
    guidancePrefix: string;
  }
> = {
  'Two-Wheeler': {
    label: 'Two-Wheeler',
    baseExposure: 92,
    categoryModifiers: {
      Pothole: 96,
      Waterlogging: 90,
      'Road Damage': 88,
      'Unmarked Speed Breaker': 94,
      'Accident-Prone Zone': 86,
      Obstruction: 84,
    },
    guidancePrefix: 'Slow down and avoid the affected lane.',
  },
  'Auto-Rickshaw': {
    label: 'Auto-Rickshaw',
    baseExposure: 82,
    categoryModifiers: {
      Pothole: 86,
      Waterlogging: 84,
      'Road Damage': 78,
      'Unmarked Speed Breaker': 85,
      'Accident-Prone Zone': 80,
      Obstruction: 76,
    },
    guidancePrefix: 'Reduce speed under 25 km/h to prevent three-point instability.',
  },
  'Passenger Car': {
    label: 'Passenger Car',
    baseExposure: 62,
    categoryModifiers: {
      Pothole: 64,
      Waterlogging: 72,
      'Road Damage': 58,
      'Unmarked Speed Breaker': 68,
      'Accident-Prone Zone': 70,
      Obstruction: 62,
    },
    guidancePrefix: 'Merge cleanly into adjacent clear lane 80m ahead.',
  },
  'Heavy Commercial': {
    label: 'Heavy Commercial',
    baseExposure: 54,
    categoryModifiers: {
      Pothole: 45,
      Waterlogging: 48,
      'Road Damage': 66,
      'Unmarked Speed Breaker': 50,
      'Accident-Prone Zone': 78,
      Obstruction: 74,
    },
    guidancePrefix: 'Maintain wider braking buffer and avoid shoulder subsidence.',
  },
  Bicycle: {
    label: 'Bicycle',
    baseExposure: 95,
    categoryModifiers: {
      Pothole: 98,
      Waterlogging: 94,
      'Road Damage': 95,
      'Unmarked Speed Breaker': 82,
      'Accident-Prone Zone': 90,
      Obstruction: 92,
    },
    guidancePrefix: 'Dismount or route away from curb-side fracture zone.',
  },
};

export function calculateHazardTrustScore(inputs: TrustInputs): number {
  const confirmationPoints = Math.min(42, inputs.confirmations * 7);
  const agePenalty = Math.min(20, Math.floor(inputs.reportAgeHours * 0.45));
  const freshnessPoints = Math.max(4, 22 - agePenalty);
  const evidencePoints = Math.round((inputs.evidenceQuality / 100) * 24);
  const adminPoints = inputs.adminReviewed ? 12 : 0;
  const contradictionPenalty = inputs.contradictions * 11;

  const raw = confirmationPoints + freshnessPoints + evidencePoints + adminPoints - contradictionPenalty;
  return Math.max(12, Math.min(99, Math.round(raw)));
}

export function getTrustConfidenceLabel(score: number): {
  label: string;
  tone: 'green' | 'amber' | 'red';
} {
  if (score >= 78) return { label: 'HIGH CONFIDENCE', tone: 'green' };
  if (score >= 52) return { label: 'MODERATE CONFIDENCE', tone: 'amber' };
  return { label: 'LOW CONFIDENCE', tone: 'red' };
}

export function calculateDynamicRiskScore(
  severityScore: number,
  vehicleExposure: number,
  freshness: number,
  communityConfidence: number
): number {
  const score =
    0.35 * severityScore +
    0.25 * vehicleExposure +
    0.2 * freshness +
    0.2 * communityConfidence;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getRiskLevel(score: number): {
  level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  color: string;
} {
  if (score >= 88) return { level: 'HIGH', color: '#DC2626' };
  if (score >= 72) return { level: 'HIGH', color: '#D97706' };
  if (score >= 45) return { level: 'MODERATE', color: '#B45309' };
  return { level: 'LOW', color: '#15803D' };
}

export function getCategoryImage(category: HazardCategory): string {
  switch (category) {
    case 'Pothole':
      return DEMO_IMAGES.pothole;
    case 'Waterlogging':
      return DEMO_IMAGES.waterlogging;
    case 'Road Damage':
      return DEMO_IMAGES.roadDamage;
    case 'Unmarked Speed Breaker':
      return DEMO_IMAGES.speedBreaker;
    case 'Accident-Prone Zone':
      return DEMO_IMAGES.pothole;
    case 'Obstruction':
      return DEMO_IMAGES.roadDamage;
  }
}

export function getDefaultRecommendation(category: HazardCategory, severity: HazardSeverity): string {
  if (category === 'Waterlogging') {
    return severity === 'Critical' || severity === 'High'
      ? 'Avoid submerged lane; reroute via parallel elevated arterial.'
      : 'Proceed slowly in center lane; check braking distance.';
  }
  if (category === 'Unmarked Speed Breaker') {
    return 'Decelerate early below 20 km/h; high suspension impact risk.';
  }
  if (category === 'Road Damage') {
    return 'Keep clear of outer shoulder edge; loose gravel and slab fracture.';
  }
  if (category === 'Obstruction') {
    return 'Merge left 100m ahead; partial lane blockage reported.';
  }
  if (category === 'Accident-Prone Zone') {
    return 'Maintain defensive spacing and obey 40 km/h corridor advisory.';
  }
  return 'Slow down and avoid the affected lane.';
}

export const INITIAL_HAZARDS: HazardRecord[] = [
  {
    id: 'RG-2026-0412',
    category: 'Pothole',
    title: 'Deep Crater Pothole — Left Service Merge',
    location: 'SG Highway, Near Prahlad Nagar Crossroad, Ahmedabad',
    corridor: 'SG Highway',
    lat: 23.0124,
    lng: 72.5091,
    reportedAt: 'Nov 27, 18:40',
    reportAgeLabel: '1h 32m ago',
    reportAgeHours: 1.5,
    severity: 'Critical',
    status: 'Verified',
    confirmations: 8,
    contradictions: 0,
    evidenceQuality: 92,
    adminReviewed: true,
    aiDemoConfidence: 94,
    trustScore: 87,
    riskScore: 91,
    recommendedAction: 'Slow down and avoid the affected lane.',
    description:
      'Circular 0.9m asphalt cavity on the outer commuter lane directly ahead of the Prahlad Nagar bus bay merge. High two-wheeler rim impact hazard.',
    imageUrl: DEMO_IMAGES.pothole,
    reporterHandle: 'Commuter #AHD-219',
  },
  {
    id: 'RG-2026-0411',
    category: 'Waterlogging',
    title: 'Stormwater Accumulation — Underpass Approach',
    location: 'Ashram Road, Near Usmanpura Underpass, Ahmedabad',
    corridor: 'Ashram Road',
    lat: 23.0467,
    lng: 72.5698,
    reportedAt: 'Nov 27, 17:55',
    reportAgeLabel: '2h 17m ago',
    reportAgeHours: 2.3,
    severity: 'High',
    status: 'Verified',
    confirmations: 11,
    contradictions: 1,
    evidenceQuality: 89,
    adminReviewed: true,
    aiDemoConfidence: 91,
    trustScore: 84,
    riskScore: 86,
    recommendedAction: 'Avoid submerged left lane; use center elevated lane.',
    description:
      'Standing water ~18 cm deep across 60m stretch near clogged storm drain grating, concealing uneven road edge.',
    imageUrl: DEMO_IMAGES.waterlogging,
    reporterHandle: 'FleetUnit #GJ01-88',
  },
  {
    id: 'RG-2026-0410',
    category: 'Unmarked Speed Breaker',
    title: 'Unpainted Asphalt Speed Hump',
    location: 'Sindhu Bhavan Road, Near Bodakdev Junction, Ahmedabad',
    corridor: 'Sindhu Bhavan Road',
    lat: 23.0412,
    lng: 72.5023,
    reportedAt: 'Nov 27, 16:20',
    reportAgeLabel: '3h 52m ago',
    reportAgeHours: 3.9,
    severity: 'High',
    status: 'Under Verification',
    confirmations: 4,
    contradictions: 0,
    evidenceQuality: 85,
    adminReviewed: false,
    aiDemoConfidence: 88,
    trustScore: 68,
    riskScore: 83,
    recommendedAction: 'Decelerate early below 20 km/h; zero reflective markings visible.',
    description:
      'Steep asphalt speed hump with completely worn warning stripes, difficult to spot after dusk.',
    imageUrl: DEMO_IMAGES.speedBreaker,
    reporterHandle: 'Rider #AHD-604',
  },
  {
    id: 'RG-2026-0409',
    category: 'Road Damage',
    title: 'Fractured Asphalt Shoulder Near Storm Grate',
    location: 'CG Road, Navrangpura Municipal Market Edge, Ahmedabad',
    corridor: 'CG Road',
    lat: 23.0358,
    lng: 72.5594,
    reportedAt: 'Nov 27, 14:45',
    reportAgeLabel: '5h 27m ago',
    reportAgeHours: 5.4,
    severity: 'Moderate',
    status: 'Under Repair',
    confirmations: 6,
    contradictions: 0,
    evidenceQuality: 88,
    adminReviewed: true,
    aiDemoConfidence: 89,
    trustScore: 91,
    riskScore: 69,
    recommendedAction: 'Stay 1.5m clear of curb; loose aggregate and repair cones active.',
    description:
      'Crumbled tarmac slabs and exposed gravel along the left parking transition lane next to municipal drainage grate.',
    imageUrl: DEMO_IMAGES.roadDamage,
    reporterHandle: 'CivicScout #14',
  },
  {
    id: 'RG-2026-0408',
    category: 'Accident-Prone Zone',
    title: 'Blind Merge & Signal Sightline Conflict',
    location: 'Sarkhej Circle, NH-47 Flyover Ramp, Ahmedabad',
    corridor: 'Sarkhej Circle',
    lat: 22.9896,
    lng: 72.4955,
    reportedAt: 'Nov 27, 11:10',
    reportAgeLabel: '9h 02m ago',
    reportAgeHours: 9.0,
    severity: 'Critical',
    status: 'Verified',
    confirmations: 14,
    contradictions: 1,
    evidenceQuality: 82,
    adminReviewed: true,
    aiDemoConfidence: 86,
    trustScore: 89,
    riskScore: 93,
    recommendedAction: 'Reduce approach speed to 35 km/h and watch heavy freight merge.',
    description:
      'High-frequency conflict zone where expressway freight traffic intersects urban two-wheeler streams without dedicated channelizers.',
    imageUrl: DEMO_IMAGES.pothole,
    reporterHandle: 'SafetyAudit #03',
  },
  {
    id: 'RG-2026-0407',
    category: 'Pothole',
    title: 'Clustered Surface Potholes — Southbound Lane',
    location: 'Vastrapur Lake Perimeter Road, Near Alpha One, Ahmedabad',
    corridor: 'Vastrapur',
    lat: 23.0389,
    lng: 72.5284,
    reportedAt: 'Nov 27, 09:30',
    reportAgeLabel: '10h 42m ago',
    reportAgeHours: 10.7,
    severity: 'Moderate',
    status: 'Under Verification',
    confirmations: 3,
    contradictions: 0,
    evidenceQuality: 79,
    adminReviewed: false,
    aiDemoConfidence: 84,
    trustScore: 59,
    riskScore: 64,
    recommendedAction: 'Moderate braking advised; multiple shallow depressions across 15m.',
    description:
      'Three consecutive surface cavities forming along bus braking strip ahead of pedestrian crossing.',
    imageUrl: DEMO_IMAGES.pothole,
    reporterHandle: 'Commuter #AHD-841',
  },
  {
    id: 'RG-2026-0406',
    category: 'Obstruction',
    title: 'Unlit Utility Trench Barrier — Right Lane',
    location: 'Paldi Crossroad, Towards Ellisbridge Approach, Ahmedabad',
    corridor: 'Paldi Crossroad',
    lat: 23.0128,
    lng: 72.5656,
    reportedAt: 'Nov 27, 08:15',
    reportAgeLabel: '11h 57m ago',
    reportAgeHours: 11.9,
    severity: 'High',
    status: 'Reported',
    confirmations: 2,
    contradictions: 0,
    evidenceQuality: 76,
    adminReviewed: false,
    aiDemoConfidence: 81,
    trustScore: 49,
    riskScore: 78,
    recommendedAction: 'Merge left 80m prior to intersection; narrow clearance.',
    description:
      'Temporary steel barricades extending into active lane without reflective chevrons during utility maintenance.',
    imageUrl: DEMO_IMAGES.roadDamage,
    reporterHandle: 'Commuter #AHD-310',
  },
  {
    id: 'RG-2026-0405',
    category: 'Road Damage',
    title: 'Settled Expansion Joint — Riverfront Bridge',
    location: 'Sabarmati Riverfront West, Subhash Bridge Ramp, Ahmedabad',
    corridor: 'Riverfront West',
    lat: 23.0631,
    lng: 72.5794,
    reportedAt: 'Nov 26, 21:05',
    reportAgeLabel: '23h ago',
    reportAgeHours: 23,
    severity: 'Low',
    status: 'Resolved',
    confirmations: 7,
    contradictions: 0,
    evidenceQuality: 90,
    adminReviewed: true,
    aiDemoConfidence: 92,
    trustScore: 94,
    riskScore: 34,
    recommendedAction: 'Surface cold-patched and cleared; nominal ride quality.',
    description:
      'Previously reported concrete joint drop-off has been leveled with temporary asphalt patch and verified clear.',
    imageUrl: DEMO_IMAGES.speedBreaker,
    reporterHandle: 'Patrol #AHD-09',
  },
  {
    id: 'RG-2026-0404',
    category: 'Waterlogging',
    title: 'Drainage Backflow on Industrial Service Road',
    location: 'Naroda GIDC Phase II, Main Spine Road, Ahmedabad',
    corridor: 'Naroda Corridor',
    lat: 23.0772,
    lng: 72.6483,
    reportedAt: 'Nov 26, 18:20',
    reportAgeLabel: '1d ago',
    reportAgeHours: 26,
    severity: 'Moderate',
    status: 'Verified',
    confirmations: 5,
    contradictions: 0,
    evidenceQuality: 83,
    adminReviewed: true,
    aiDemoConfidence: 85,
    trustScore: 80,
    riskScore: 67,
    recommendedAction: 'Use inner crown lane; stagnant water hides minor surface ruts.',
    description:
      'Persistent water pooling along outer freight bay caused by blocked roadside culvert.',
    imageUrl: DEMO_IMAGES.waterlogging,
    reporterHandle: 'FleetUnit #GJ01-42',
  },
  {
    id: 'RG-2026-0403',
    category: 'Pothole',
    title: 'Edge Sinkage Near BRTS Corridor',
    location: 'Satellite Junction, 132 Feet Ring Road, Ahmedabad',
    corridor: '132 Ft Ring Road',
    lat: 23.0268,
    lng: 72.5236,
    reportedAt: 'Nov 26, 15:40',
    reportAgeLabel: '1d ago',
    reportAgeHours: 28,
    severity: 'High',
    status: 'Under Repair',
    confirmations: 9,
    contradictions: 0,
    evidenceQuality: 91,
    adminReviewed: true,
    aiDemoConfidence: 93,
    trustScore: 90,
    riskScore: 79,
    recommendedAction: 'Expect single-lane narrowing; municipal repair crew scheduled.',
    description:
      'Sub-base settlement adjacent to BRTS curb concrete creating a sharp 12 cm drop along wheel track.',
    imageUrl: DEMO_IMAGES.pothole,
    reporterHandle: 'CivicScout #22',
  },
];

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'AL-901',
    hazardId: 'RG-2026-0412',
    title: 'Critical Pothole Verified on SG Highway',
    corridor: 'SG Highway · Prahlad Nagar',
    severity: 'Critical',
    timeAgo: '14m ago',
    summary: 'Dynamic Risk 91/100 for Two-Wheelers after 8 independent confirmations.',
    read: false,
  },
  {
    id: 'AL-902',
    hazardId: 'RG-2026-0408',
    title: 'High-Risk Merge Alert at Sarkhej Circle',
    corridor: 'Sarkhej Circle · NH-47 Ramp',
    severity: 'Critical',
    timeAgo: '38m ago',
    summary: 'Peak evening congestion increasing vehicle exposure score to 92/100.',
    read: false,
  },
  {
    id: 'AL-903',
    hazardId: 'RG-2026-0411',
    title: 'Underpass Waterlogging Advisory',
    corridor: 'Ashram Road · Usmanpura',
    severity: 'High',
    timeAgo: '1h ago',
    summary: '11 confirmations received; lane diversion guidance active.',
    read: false,
  },
  {
    id: 'AL-904',
    hazardId: 'RG-2026-0410',
    title: 'Unmarked Speed Breaker Pending Review',
    corridor: 'Sindhu Bhavan Road · Bodakdev',
    severity: 'High',
    timeAgo: '2h ago',
    summary: '4 confirmations logged; requires 1 more verification to reach Verified state.',
    read: true,
  },
];

export const INITIAL_ACTIVITY: VerificationActivityItem[] = [
  {
    id: 'ACT-1',
    hazardId: 'RG-2026-0412',
    actor: 'Rider #AHD-412',
    action: 'Confirmed',
    targetLabel: 'SG Highway Pothole (RG-2026-0412)',
    timeAgo: '6m ago',
  },
  {
    id: 'ACT-2',
    hazardId: 'RG-2026-0409',
    actor: 'AMC Ops Demo',
    action: 'Flagged Repair',
    targetLabel: 'CG Road Drainage Damage (RG-2026-0409)',
    timeAgo: '29m ago',
  },
  {
    id: 'ACT-3',
    hazardId: 'RG-2026-0411',
    actor: 'FleetUnit #GJ01-19',
    action: 'Confirmed',
    targetLabel: 'Ashram Road Waterlogging (RG-2026-0411)',
    timeAgo: '51m ago',
  },
  {
    id: 'ACT-4',
    hazardId: 'RG-2026-0405',
    actor: 'Patrol #AHD-09',
    action: 'Marked Resolved',
    targetLabel: 'Subhash Bridge Ramp (RG-2026-0405)',
    timeAgo: '3h ago',
  },
];

export const AHMEDABAD_CORRIDORS = [
  { name: 'SG Highway · Prahlad Nagar Crossroad', corridor: 'SG Highway', lat: 23.0124, lng: 72.5091 },
  { name: 'Ashram Road · Usmanpura Underpass', corridor: 'Ashram Road', lat: 23.0467, lng: 72.5698 },
  { name: 'Sindhu Bhavan Road · Bodakdev Junction', corridor: 'Sindhu Bhavan Road', lat: 23.0412, lng: 72.5023 },
  { name: 'CG Road · Navrangpura Market Edge', corridor: 'CG Road', lat: 23.0358, lng: 72.5594 },
  { name: 'Sarkhej Circle · NH-47 Flyover Ramp', corridor: 'Sarkhej Circle', lat: 22.9896, lng: 72.4955 },
  { name: 'Vastrapur Lake Road · Alpha One Approach', corridor: 'Vastrapur', lat: 23.0389, lng: 72.5284 },
];

export const ANALYTICS_SERIES_BY_TIMEFRAME: Record<
  AnalyticsTimeframe,
  {
    label: string;
    totalReports: number;
    verifiedRate: number;
    avgVerifyTime: string;
    resolvedCount: number;
    dailyTrends: { date: string; reported: number; verified: number; resolved: number; riskIndex: number }[];
    categoryCounts: { category: string; count: number; avgRisk: number }[];
    highRiskZones: { zone: string; corridor: string; hazards: number; avgRisk: number; trustAvg: number; status: string }[];
    resolutionBreakdown: { stage: string; count: number; color: string }[];
    vehicleExposure: { vehicle: string; exposure: number; avgRisk: number }[];
  }
> = {
  today: {
    label: 'Today (Simulated 24h)',
    totalReports: 28,
    verifiedRate: 79,
    avgVerifyTime: '22m',
    resolvedCount: 9,
    dailyTrends: [
      { date: '06:00', reported: 3, verified: 2, resolved: 1, riskIndex: 52 },
      { date: '09:00', reported: 7, verified: 5, resolved: 2, riskIndex: 74 },
      { date: '12:00', reported: 5, verified: 4, resolved: 2, riskIndex: 66 },
      { date: '15:00', reported: 4, verified: 4, resolved: 1, riskIndex: 63 },
      { date: '18:00', reported: 6, verified: 5, resolved: 2, riskIndex: 84 },
      { date: '21:00', reported: 3, verified: 2, resolved: 1, riskIndex: 71 },
    ],
    categoryCounts: [
      { category: 'Pothole', count: 11, avgRisk: 81 },
      { category: 'Waterlogging', count: 6, avgRisk: 78 },
      { category: 'Road Damage', count: 4, avgRisk: 66 },
      { category: 'Speed Breaker', count: 3, avgRisk: 74 },
      { category: 'Accident Zone', count: 2, avgRisk: 89 },
      { category: 'Obstruction', count: 2, avgRisk: 70 },
    ],
    highRiskZones: [
      { zone: 'Prahlad Nagar Merge', corridor: 'SG Highway', hazards: 6, avgRisk: 89, trustAvg: 88, status: 'Priority Alert' },
      { zone: 'Sarkhej NH-47 Ramp', corridor: 'Sarkhej Circle', hazards: 5, avgRisk: 91, trustAvg: 86, status: 'Priority Alert' },
      { zone: 'Usmanpura Underpass', corridor: 'Ashram Road', hazards: 4, avgRisk: 82, trustAvg: 84, status: 'Active Watch' },
      { zone: 'Bodakdev Crossing', corridor: 'Sindhu Bhavan', hazards: 3, avgRisk: 77, trustAvg: 74, status: 'Monitoring' },
    ],
    resolutionBreakdown: [
      { stage: 'Reported', count: 6, color: '#64748B' },
      { stage: 'Under Verification', count: 7, color: '#D97706' },
      { stage: 'Verified', count: 9, color: '#1D4ED8' },
      { stage: 'Under Repair', count: 4, color: '#0284C7' },
      { stage: 'Resolved', count: 2, color: '#15803D' },
    ],
    vehicleExposure: [
      { vehicle: 'Two-Wheeler', exposure: 92, avgRisk: 88 },
      { vehicle: 'Bicycle', exposure: 95, avgRisk: 86 },
      { vehicle: 'Auto-Rickshaw', exposure: 82, avgRisk: 79 },
      { vehicle: 'Passenger Car', exposure: 62, avgRisk: 61 },
      { vehicle: 'Heavy Truck', exposure: 54, avgRisk: 53 },
    ],
  },
  '7d': {
    label: 'Last 7 Days (Simulated)',
    totalReports: 128,
    verifiedRate: 76,
    avgVerifyTime: '28m',
    resolvedCount: 41,
    dailyTrends: [
      { date: 'Nov 21', reported: 14, verified: 10, resolved: 5, riskIndex: 64 },
      { date: 'Nov 22', reported: 17, verified: 13, resolved: 6, riskIndex: 68 },
      { date: 'Nov 23', reported: 15, verified: 12, resolved: 7, riskIndex: 62 },
      { date: 'Nov 24', reported: 21, verified: 16, resolved: 6, riskIndex: 76 },
      { date: 'Nov 25', reported: 19, verified: 15, resolved: 5, riskIndex: 73 },
      { date: 'Nov 26', reported: 24, verified: 18, resolved: 7, riskIndex: 82 },
      { date: 'Nov 27', reported: 18, verified: 14, resolved: 5, riskIndex: 78 },
    ],
    categoryCounts: [
      { category: 'Pothole', count: 46, avgRisk: 82 },
      { category: 'Waterlogging', count: 27, avgRisk: 79 },
      { category: 'Road Damage', count: 21, avgRisk: 68 },
      { category: 'Speed Breaker', count: 14, avgRisk: 76 },
      { category: 'Accident Zone', count: 11, avgRisk: 90 },
      { category: 'Obstruction', count: 9, avgRisk: 71 },
    ],
    highRiskZones: [
      { zone: 'Prahlad Nagar – Iskcon Stretch', corridor: 'SG Highway', hazards: 24, avgRisk: 88, trustAvg: 87, status: 'Priority Alert' },
      { zone: 'Sarkhej Cloverleaf Ramp', corridor: 'Sarkhej Circle', hazards: 19, avgRisk: 91, trustAvg: 89, status: 'Priority Alert' },
      { zone: 'Usmanpura – Vadaj Belt', corridor: 'Ashram Road', hazards: 16, avgRisk: 81, trustAvg: 84, status: 'Active Watch' },
      { zone: '132 Ft Ring Rd – Satellite', corridor: 'Satellite Junction', hazards: 14, avgRisk: 77, trustAvg: 82, status: 'Active Watch' },
      { zone: 'Navrangpura Market Edge', corridor: 'CG Road', hazards: 11, avgRisk: 67, trustAvg: 86, status: 'Under Repair' },
    ],
    resolutionBreakdown: [
      { stage: 'Reported', count: 15, color: '#64748B' },
      { stage: 'Under Verification', count: 19, color: '#D97706' },
      { stage: 'Verified', count: 34, color: '#1D4ED8' },
      { stage: 'Under Repair', count: 19, color: '#0284C7' },
      { stage: 'Resolved', count: 41, color: '#15803D' },
    ],
    vehicleExposure: [
      { vehicle: 'Two-Wheeler', exposure: 92, avgRisk: 89 },
      { vehicle: 'Bicycle', exposure: 95, avgRisk: 87 },
      { vehicle: 'Auto-Rickshaw', exposure: 82, avgRisk: 80 },
      { vehicle: 'Passenger Car', exposure: 62, avgRisk: 63 },
      { vehicle: 'Heavy Truck', exposure: 54, avgRisk: 55 },
    ],
  },
  '30d': {
    label: 'Last 30 Days (Simulated)',
    totalReports: 486,
    verifiedRate: 78,
    avgVerifyTime: '31m',
    resolvedCount: 214,
    dailyTrends: [
      { date: 'Wk 1', reported: 102, verified: 78, resolved: 48, riskIndex: 61 },
      { date: 'Wk 2', reported: 118, verified: 92, resolved: 54, riskIndex: 69 },
      { date: 'Wk 3', reported: 138, verified: 109, resolved: 59, riskIndex: 77 },
      { date: 'Wk 4', reported: 128, verified: 99, resolved: 53, riskIndex: 74 },
    ],
    categoryCounts: [
      { category: 'Pothole', count: 178, avgRisk: 81 },
      { category: 'Waterlogging', count: 104, avgRisk: 78 },
      { category: 'Road Damage', count: 82, avgRisk: 67 },
      { category: 'Speed Breaker', count: 51, avgRisk: 75 },
      { category: 'Accident Zone', count: 38, avgRisk: 88 },
      { category: 'Obstruction', count: 33, avgRisk: 69 },
    ],
    highRiskZones: [
      { zone: 'Prahlad Nagar – Iskcon Stretch', corridor: 'SG Highway', hazards: 86, avgRisk: 87, trustAvg: 88, status: 'Priority Alert' },
      { zone: 'Sarkhej Cloverleaf Ramp', corridor: 'Sarkhej Circle', hazards: 74, avgRisk: 90, trustAvg: 89, status: 'Priority Alert' },
      { zone: 'Usmanpura – Vadaj Belt', corridor: 'Ashram Road', hazards: 61, avgRisk: 80, trustAvg: 85, status: 'Active Watch' },
      { zone: 'Naroda GIDC Main Spine', corridor: 'Naroda Corridor', hazards: 53, avgRisk: 75, trustAvg: 81, status: 'Active Watch' },
      { zone: '132 Ft Ring Rd – Satellite', corridor: 'Satellite Junction', hazards: 48, avgRisk: 74, trustAvg: 83, status: 'Under Repair' },
    ],
    resolutionBreakdown: [
      { stage: 'Reported', count: 38, color: '#64748B' },
      { stage: 'Under Verification', count: 69, color: '#D97706' },
      { stage: 'Verified', count: 92, color: '#1D4ED8' },
      { stage: 'Under Repair', count: 73, color: '#0284C7' },
      { stage: 'Resolved', count: 214, color: '#15803D' },
    ],
    vehicleExposure: [
      { vehicle: 'Two-Wheeler', exposure: 92, avgRisk: 87 },
      { vehicle: 'Bicycle', exposure: 95, avgRisk: 85 },
      { vehicle: 'Auto-Rickshaw', exposure: 82, avgRisk: 78 },
      { vehicle: 'Passenger Car', exposure: 62, avgRisk: 60 },
      { vehicle: 'Heavy Truck', exposure: 54, avgRisk: 54 },
    ],
  },
};

export function getSeverityColor(severity: HazardSeverity): string {
  switch (severity) {
    case 'Low':
      return '#15803D';
    case 'Moderate':
      return '#B45309';
    case 'High':
      return '#C2410C';
    case 'Critical':
      return '#DC2626';
  }
}

export function getStatusColor(status: HazardStatus): string {
  switch (status) {
    case 'Reported':
      return '#475569';
    case 'Under Verification':
      return '#B45309';
    case 'Verified':
      return '#1D4ED8';
    case 'Under Repair':
      return '#0369A1';
    case 'Resolved':
      return '#15803D';
  }
}
