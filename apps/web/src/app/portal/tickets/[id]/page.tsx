import * as React from 'react';
import { CustomerPortalTicketScreen } from '@/components/crm/screens/group-g-portal-community';
import { requireAppShellUser } from '@/lib/require-session';

export default async function PortalTicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  await requireAppShellUser();
  const { id } = await params;
  return <CustomerPortalTicketScreen ticketId={id} />;
}
