import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FIGMA_65_SCREENS } from '@/lib/figma-registry';
import {
  CompanyManagementScreen,
  ContactManagementScreen,
  Customer360ProfileScreen,
  CustomerDirectoryScreen,
  CustomerIntelligenceScreen,
  CustomerRelationshipGraphScreen,
  ExecutiveDashboardScreen,
} from './screens/group-b-core';
import {
  AppointmentCalendarScreen,
  CommunicationCenterScreen,
  CustomerFeedbackScreen,
  SlaManagementScreen,
  SupportTicketQueueScreen,
  TicketDetailsScreen,
} from './screens/group-c-support';
import {
  OpportunityDetailsScreen,
  PipelineAnalyticsScreen,
  PipelineStageBuilderScreen,
  SalesPipelineBoardScreen,
} from './screens/group-d-pipeline';
import {
  CampaignAnalyticsScreen,
  CampaignBuilderScreen,
  CampaignManagementScreen,
  FormBuilderScreen,
  FormPreviewPublishingScreen,
  FormSubmissionManagementScreen,
} from './screens/group-e-marketing';
import {
  DocumentDetailsScreen,
  DocumentManagementScreen,
  KnowledgeArticleEditorScreen,
  KnowledgeBaseScreen,
  OnboardingDashboardScreen,
  OnboardingPlanDetailsScreen,
  OnboardingTemplateBuilderScreen,
} from './screens/group-f-docs-kb';
import {
  CommunityForumScreen,
  CommunityPostDetailsScreen,
  CustomerPortalDashboardScreen,
  CustomerPortalTicketScreen,
  JourneyBuilderScreen,
  JourneyDashboardScreen,
  JourneyDetailsScreen,
} from './screens/group-g-portal-community';
import {
  AiBusinessIntelligenceScreen,
  AiCopilotScreen,
  AiDataQualityScreen,
  AiMeetingIntelligenceScreen,
  ProductFeedbackIntelScreen,
  TeamCollaborationScreen,
} from './screens/group-h-ai-collab';
import {
  AuditLogsScreen,
  ContractDetailsScreen,
  ContractsDashboardScreen,
  CustomObjectsScreen,
  OrganizationTeamsScreen,
  ReferralDashboardScreen,
  ReferralDetailsScreen,
  RenewalManagementScreen,
  RolesPermissionsScreen,
  SecurityIntelligenceScreen,
} from './screens/group-h-admin-contracts';

const OLD_NAVY_BLUE_HEXES = ['#2563EB', '#2563eb', '#14243A', '#14243a', '#EFF6FF', '#eff6ff', '#1E3A5F'];

test('Figma registry accounts for all 65 unique frames and matching App Router routes exist on disk', () => {
  assert.equal(FIGMA_65_SCREENS.length, 65);
  const frameIds = new Set(FIGMA_65_SCREENS.map((s) => s.frameId));
  assert.equal(frameIds.size, 65);

  const appDir = path.resolve(process.cwd(), 'src/app');
  const routeToFsDir = (route: string): string => {
    if (route === '/customers/c-vanguard-claire') return 'customers/[id]';
    if (route === '/support/tickets/TKT-4826') return 'support/tickets/[id]';
    if (route === '/support/tickets/TKT-4826/v2') return 'support/tickets/[id]/v2';
    if (route === '/pipeline/opportunities/OPP-904') return 'pipeline/opportunities/[id]';
    if (route === '/documents/DOC-2027-01') return 'documents/[id]';
    if (route === '/onboarding-hub/ONB-101') return 'onboarding-hub/[id]';
    if (route === '/portal/tickets/TCK-4821') return 'portal/tickets/[id]';
    if (route === '/journeys/JRN-01') return 'journeys/[id]';
    if (route === '/journeys/JRN-01/v2') return 'journeys/[id]/v2';
    if (route === '/community/posts/PST-301') return 'community/posts/[id]';
    if (route === '/community/posts/PST-301/v2') return 'community/posts/[id]/v2';
    if (route === '/contracts/CNT-2026-041') return 'contracts/[id]';
    if (route === '/referrals/REF-2026-19') return 'referrals/[id]';
    return route.replace(/^\//, '');
  };

  for (const screen of FIGMA_65_SCREENS) {
    const fsPage = path.join(appDir, routeToFsDir(screen.route), 'page.tsx');
    assert.ok(fs.existsSync(fsPage), `Missing Next.js page for screen ${screen.screenNumber} (${screen.route}): ${fsPage}`);
  }
});

test('All 59 new CRM & Portal screens render cleanly in Emerald Teal without old navy/blue colors', () => {
  const renderedScreens: [string, React.ReactElement][] = [
    ['Executive Dashboard', <ExecutiveDashboardScreen key="6" />],
    ['Customer Directory', <CustomerDirectoryScreen key="7" />],
    ['Customer 360 Profile', <Customer360ProfileScreen key="8" customerId="c-vanguard-claire" />],
    ['Contact Management', <ContactManagementScreen key="9" />],
    ['Company Management', <CompanyManagementScreen key="10" />],
    ['Customer Relationship Graph', <CustomerRelationshipGraphScreen key="11" />],
    ['Customer Intelligence Dashboard', <CustomerIntelligenceScreen key="12" />],
    ['Support Ticket Queue 1', <SupportTicketQueueScreen key="13" frameVariant={1} />],
    ['Support Ticket Queue 2', <SupportTicketQueueScreen key="19" frameVariant={2} />],
    ['Ticket Details 1', <TicketDetailsScreen key="14" ticketId="TKT-4826" frameVariant={1} />],
    ['Ticket Details 2', <TicketDetailsScreen key="20" ticketId="TKT-4826" frameVariant={2} />],
    ['SLA Management 1', <SlaManagementScreen key="15" frameVariant={1} />],
    ['SLA Management 2', <SlaManagementScreen key="21" frameVariant={2} />],
    ['Communication Center', <CommunicationCenterScreen key="16" />],
    ['Appointment Calendar', <AppointmentCalendarScreen key="17" />],
    ['Customer Feedback', <CustomerFeedbackScreen key="18" />],
    ['Sales Pipeline Board', <SalesPipelineBoardScreen key="22" />],
    ['Pipeline & Stage Builder', <PipelineStageBuilderScreen key="23" />],
    ['Opportunity Details', <OpportunityDetailsScreen key="24" dealId="OPP-904" />],
    ['Pipeline Analytics & Forecast', <PipelineAnalyticsScreen key="25" />],
    ['Campaign Management', <CampaignManagementScreen key="26" />],
    ['Campaign Builder', <CampaignBuilderScreen key="27" />],
    ['Campaign Analytics', <CampaignAnalyticsScreen key="28" />],
    ['Form Builder', <FormBuilderScreen key="29" />],
    ['Form Preview & Publishing', <FormPreviewPublishingScreen key="30" />],
    ['Form Submission Management', <FormSubmissionManagementScreen key="31" />],
    ['Document Management', <DocumentManagementScreen key="32" />],
    ['Customer Onboarding Dashboard', <OnboardingDashboardScreen key="33" />],
    ['Onboarding Plan Details', <OnboardingPlanDetailsScreen key="34" planId="ONB-101" />],
    ['Document Details & Version History', <DocumentDetailsScreen key="35" docId="DOC-2027-01" />],
    ['Onboarding Template Builder', <OnboardingTemplateBuilderScreen key="36" />],
    ['Knowledge Base', <KnowledgeBaseScreen key="37" />],
    ['Knowledge Article Editor', <KnowledgeArticleEditorScreen key="38" />],
    ['Customer Portal Dashboard', <CustomerPortalDashboardScreen key="39" />],
    ['Customer Portal Ticket Details', <CustomerPortalTicketScreen key="40" ticketId="TCK-4821" />],
    ['Customer Journey Dashboard', <JourneyDashboardScreen key="41" />],
    ['Journey Builder', <JourneyBuilderScreen key="42" />],
    ['Customer Journey Details 1', <JourneyDetailsScreen key="43" journeyId="JRN-01" frameVariant={1} />],
    ['Customer Journey Details 2', <JourneyDetailsScreen key="46" journeyId="JRN-01" frameVariant={2} />],
    ['Community Forum 1', <CommunityForumScreen key="44" frameVariant={1} />],
    ['Community Forum 2', <CommunityForumScreen key="47" frameVariant={2} />],
    ['Community Post Details 1', <CommunityPostDetailsScreen key="45" postId="PST-301" frameVariant={1} />],
    ['Community Post Details 2', <CommunityPostDetailsScreen key="48" postId="PST-301" frameVariant={2} />],
    ['Team Collaboration Workspace', <TeamCollaborationScreen key="49" />],
    ['Contracts & Governance Dashboard', <ContractsDashboardScreen key="50" />],
    ['AI Copilot', <AiCopilotScreen key="51" />],
    ['AI Business Intelligence', <AiBusinessIntelligenceScreen key="52" />],
    ['AI Meeting Intelligence', <AiMeetingIntelligenceScreen key="53" />],
    ['AI Data Quality Center', <AiDataQualityScreen key="54" />],
    ['Product Feedback Intelligence', <ProductFeedbackIntelScreen key="55" />],
    ['Organization & Teams', <OrganizationTeamsScreen key="56" />],
    ['Roles & Permissions', <RolesPermissionsScreen key="57" />],
    ['Security Intelligence Center', <SecurityIntelligenceScreen key="58" />],
    ['Audit Logs', <AuditLogsScreen key="59" />],
    ['Custom Objects & Fields', <CustomObjectsScreen key="61" />],
    ['Contract Details', <ContractDetailsScreen key="62" contractId="CNT-2026-041" />],
    ['Renewal Management', <RenewalManagementScreen key="63" />],
    ['Referral Dashboard', <ReferralDashboardScreen key="64" />],
    ['Referral Details', <ReferralDetailsScreen key="65" referralId="REF-2026-19" />],
  ];

  assert.equal(renderedScreens.length, 59);

  for (const [label, element] of renderedScreens) {
    const html = renderToStaticMarkup(element);
    assert.ok(html.length > 200, `${label} produced unexpectedly short markup`);
    for (const hex of OLD_NAVY_BLUE_HEXES) {
      assert.equal(html.includes(hex), false, `${label} unexpectedly leaked old color ${hex}`);
    }
  }
});
