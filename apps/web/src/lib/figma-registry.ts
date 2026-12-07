export type FigmaGroupId =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H';

export interface FigmaScreenEntry {
  screenNumber: number;
  frameId: string;
  title: string;
  group: FigmaGroupId;
  route: string;
  preserved?: boolean;
  isVariantFrame?: boolean;
  inspectionSource: 'design-context-and-metadata' | 'metadata-xml';
  backendStatus: 'live-api' | 'future-api';
}

export const FIGMA_65_SCREENS: readonly FigmaScreenEntry[] = [
  // GROUP A — Authentication & Onboarding (Preserved)
  { screenNumber: 1, frameId: '1:2', title: 'Login Screen', group: 'A', route: '/login', preserved: true, inspectionSource: 'design-context-and-metadata', backendStatus: 'live-api' },
  { screenNumber: 2, frameId: '1:92', title: 'Registration Screen', group: 'A', route: '/register', preserved: true, inspectionSource: 'design-context-and-metadata', backendStatus: 'live-api' },
  { screenNumber: 3, frameId: '1:175', title: 'Invitation Acceptance Screen', group: 'A', route: '/invitations/accept', preserved: true, inspectionSource: 'design-context-and-metadata', backendStatus: 'live-api' },
  { screenNumber: 4, frameId: '1:241', title: 'Organization Selection Screen', group: 'A', route: '/organizations', preserved: true, inspectionSource: 'design-context-and-metadata', backendStatus: 'live-api' },
  { screenNumber: 5, frameId: '1:327', title: 'Forgot Password Screen', group: 'A', route: '/forgot-password', preserved: true, inspectionSource: 'design-context-and-metadata', backendStatus: 'live-api' },

  // GROUP B — Dashboard & Core CRM
  { screenNumber: 6, frameId: '1:380', title: 'Executive Dashboard', group: 'B', route: '/dashboard', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 7, frameId: '1:799', title: 'Customer Directory', group: 'B', route: '/customers', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 8, frameId: '1:1189', title: 'Customer 360 Profile', group: 'B', route: '/customers/c-vanguard-claire', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 9, frameId: '1:1528', title: 'Contact Management', group: 'B', route: '/contacts', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 10, frameId: '1:1815', title: 'Company Management', group: 'B', route: '/companies', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 11, frameId: '1:2082', title: 'Customer Relationship Graph', group: 'B', route: '/customers/relationship-graph', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 12, frameId: '1:2363', title: 'Customer Intelligence Dashboard', group: 'B', route: '/intelligence', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },

  // GROUP C — Support & Communication
  { screenNumber: 13, frameId: '1:2727', title: 'Support Ticket Queue — Frame 1', group: 'C', route: '/support', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 14, frameId: '1:3199', title: 'Ticket Details — Frame 1', group: 'C', route: '/support/tickets/TKT-4826', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 15, frameId: '1:3581', title: 'SLA Management — Frame 1', group: 'C', route: '/support/sla', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 16, frameId: '1:4413', title: 'Communication Center', group: 'C', route: '/conversations', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 17, frameId: '1:5134', title: 'Appointment Calendar', group: 'C', route: '/appointments', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 18, frameId: '1:5822', title: 'Customer Feedback', group: 'C', route: '/feedback', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 19, frameId: '1:3941', title: 'Support Ticket Queue — Frame 2', group: 'C', route: '/support/queue-v2', isVariantFrame: true, inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 20, frameId: '1:4752', title: 'Ticket Details — Frame 2', group: 'C', route: '/support/tickets/TKT-4826/v2', isVariantFrame: true, inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 21, frameId: '1:5463', title: 'SLA Management — Frame 2', group: 'C', route: '/support/sla/v2', isVariantFrame: true, inspectionSource: 'metadata-xml', backendStatus: 'future-api' },

  // GROUP D — Sales Pipeline
  { screenNumber: 22, frameId: '1:6192', title: 'Sales Pipeline Board', group: 'D', route: '/pipeline', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 23, frameId: '1:6694', title: 'Pipeline & Stage Builder', group: 'D', route: '/pipeline/builder', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 24, frameId: '1:7063', title: 'Opportunity Details', group: 'D', route: '/pipeline/opportunities/OPP-904', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 25, frameId: '1:7442', title: 'Pipeline Analytics & Forecast', group: 'D', route: '/pipeline/analytics', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },

  // GROUP E — Marketing & Forms
  { screenNumber: 26, frameId: '1:7840', title: 'Campaign Management', group: 'E', route: '/campaigns', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 27, frameId: '1:8372', title: 'Campaign Builder', group: 'E', route: '/campaigns/builder', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 28, frameId: '1:8819', title: 'Campaign Analytics', group: 'E', route: '/campaigns/analytics', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 29, frameId: '1:9340', title: 'Form Builder', group: 'E', route: '/forms/builder', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 30, frameId: '1:9765', title: 'Form Preview & Publishing', group: 'E', route: '/forms/preview', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 31, frameId: '1:10118', title: 'Form Submission Management', group: 'E', route: '/forms/submissions', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },

  // GROUP F — Documents, Onboarding & Knowledge
  { screenNumber: 32, frameId: '1:10544', title: 'Document Management', group: 'F', route: '/documents', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 33, frameId: '1:10931', title: 'Customer Onboarding Dashboard', group: 'F', route: '/onboarding-hub', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 34, frameId: '1:11275', title: 'Onboarding Plan Details', group: 'F', route: '/onboarding-hub/ONB-101', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 35, frameId: '1:11587', title: 'Document Details & Version History', group: 'F', route: '/documents/DOC-2027-01', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 36, frameId: '1:11886', title: 'Onboarding Template Builder', group: 'F', route: '/onboarding-hub/templates', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 37, frameId: '1:12180', title: 'Knowledge Base', group: 'F', route: '/knowledge-base', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 38, frameId: '1:12514', title: 'Knowledge Article Editor', group: 'F', route: '/knowledge-base/editor', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },

  // GROUP G — Customer Portal, Journey & Community
  { screenNumber: 39, frameId: '1:12795', title: 'Customer Portal Dashboard', group: 'G', route: '/portal', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 40, frameId: '1:13059', title: 'Customer Portal Ticket Details', group: 'G', route: '/portal/tickets/TCK-4821', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 41, frameId: '1:13193', title: 'Customer Journey Dashboard', group: 'G', route: '/journeys', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 42, frameId: '1:13591', title: 'Journey Builder', group: 'G', route: '/journeys/builder', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 43, frameId: '1:13935', title: 'Customer Journey Details — Frame 1', group: 'G', route: '/journeys/JRN-01', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 44, frameId: '1:14241', title: 'Community Forum — Frame 1', group: 'G', route: '/community', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 45, frameId: '1:14678', title: 'Community Post Details — Frame 1', group: 'G', route: '/community/posts/PST-301', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 46, frameId: '27:2', title: 'Customer Journey Details — Frame 2', group: 'G', route: '/journeys/JRN-01/v2', isVariantFrame: true, inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 47, frameId: '27:308', title: 'Community Forum — Frame 2', group: 'G', route: '/community/v2', isVariantFrame: true, inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 48, frameId: '27:745', title: 'Community Post Details — Frame 2', group: 'G', route: '/community/posts/PST-301/v2', isVariantFrame: true, inspectionSource: 'metadata-xml', backendStatus: 'future-api' },

  // GROUP H — Admin, Governance, AI, Collaboration & Contracts
  { screenNumber: 49, frameId: '27:1085', title: 'Team Collaboration Workspace', group: 'H', route: '/collaboration', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 50, frameId: '27:1442', title: 'Contracts & Governance Dashboard', group: 'H', route: '/contracts', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 51, frameId: '27:1876', title: 'AI Copilot', group: 'H', route: '/ai/copilot', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 52, frameId: '27:2214', title: 'AI Business Intelligence', group: 'H', route: '/ai/bi', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 53, frameId: '27:2564', title: 'AI Meeting Intelligence', group: 'H', route: '/ai/meetings', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 54, frameId: '27:2884', title: 'AI Data Quality Center', group: 'H', route: '/ai/data-quality', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 55, frameId: '27:3202', title: 'Product Feedback Intelligence', group: 'H', route: '/ai/feedback', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 56, frameId: '27:3511', title: 'Organization & Teams', group: 'H', route: '/admin/teams', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 57, frameId: '27:3847', title: 'Roles & Permissions', group: 'H', route: '/admin/roles', inspectionSource: 'design-context-and-metadata', backendStatus: 'future-api' },
  { screenNumber: 58, frameId: '27:4195', title: 'Security Intelligence Center', group: 'H', route: '/admin/security', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 59, frameId: '27:4471', title: 'Audit Logs', group: 'H', route: '/admin/audit-logs', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 60, frameId: '27:4750', title: 'Organization Settings', group: 'H', route: '/settings/organization', preserved: true, inspectionSource: 'design-context-and-metadata', backendStatus: 'live-api' },
  { screenNumber: 61, frameId: '27:4987', title: 'Custom Objects & Fields', group: 'H', route: '/admin/custom-objects', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 62, frameId: '27:5248', title: 'Contract Details', group: 'H', route: '/contracts/CNT-2026-041', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 63, frameId: '27:5501', title: 'Renewal Management', group: 'H', route: '/renewals', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 64, frameId: '27:5771', title: 'Referral Dashboard', group: 'H', route: '/referrals', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
  { screenNumber: 65, frameId: '27:6045', title: 'Referral Details', group: 'H', route: '/referrals/REF-2026-19', inspectionSource: 'metadata-xml', backendStatus: 'future-api' },
] as const;
