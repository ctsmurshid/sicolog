import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, Btn, Alert, EmptyState, AccessStatusTag } from '@/components/ui'
import AuthActions from './AuthActions'

export const dynamic = 'force-dynamic'

export default async function SiproAuthPage() {
  const supabase = createServerComponentClient()
  const [{ data: pending }, { data: reviewed }] = await Promise.all([
    supabase.from('sipro_access_requests')
      .select('*, sipro_projects(sipro_id, title), nonsico_orgs(nsico_id, org_name)')
      .eq('status', 'pending')
      .order('requested_at', { ascending: false }),
    supabase.from('sipro_access_requests')
      .select('*, sipro_projects(sipro_id, title), nonsico_orgs(nsico_id, org_name)')
      .neq('status', 'pending')
      .order('reviewed_at', { ascending: false })
      .limit(20),
  ])

  return (
    <>
      <PageHeader title="Sipro authorization" breadcrumb="Module 4.2 · Page Sipro-4.2.1 / 4.2.2 · DB-4">
        <Btn variant="secondary" href="/sipro">← Projects</Btn>
      </PageHeader>
      <div style={{ padding: '24px 28px', maxWidth: 1100 }}>
        {(pending?.length ?? 0) > 0 && (
          <Alert type="warning">{pending!.length} pending access request{pending!.length > 1 ? 's' : ''} awaiting approval.</Alert>
        )}

        <Card title={<>Pending requests <Tag color="amber">{pending?.length ?? 0}</Tag></>}>
          {pending?.length ? (
            <DataTable>
              <thead><tr>
                <Th>Nonsico</Th><Th>Project</Th><Th>Requested</Th><Th>Purpose</Th><Th>Action</Th>
              </tr></thead>
              <tbody>
                {pending.map(r => (
                  <tr key={r.id}>
                    <Td primary>
                      <UID value={(r.nonsico_orgs as any)?.nsico_id ?? '—'} />
                      <br /><span style={{ fontSize: 11, color: 'var(--text3)' }}>{(r.nonsico_orgs as any)?.org_name}</span>
                    </Td>
                    <Td>
                      <UID value={(r.sipro_projects as any)?.sipro_id ?? '—'} />
                      <br /><span style={{ fontSize: 11, color: 'var(--text3)' }}>{(r.sipro_projects as any)?.title}</span>
                    </Td>
                    <Td>{new Date(r.requested_at).toLocaleDateString('en-MY')}</Td>
                    <Td>{r.purpose ?? '—'}</Td>
                    <Td><AuthActions id={r.id} /></Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No pending access requests." />
          )}
        </Card>

        <Card title="Reviewed requests">
          {reviewed?.length ? (
            <DataTable>
              <thead><tr>
                <Th>Nonsico</Th><Th>Project</Th><Th>Status</Th><Th>Access level</Th><Th>Reviewed</Th>
              </tr></thead>
              <tbody>
                {reviewed.map(r => (
                  <tr key={r.id}>
                    <Td primary>{(r.nonsico_orgs as any)?.nsico_id} – {(r.nonsico_orgs as any)?.org_name}</Td>
                    <Td><UID value={(r.sipro_projects as any)?.sipro_id ?? '—'} /></Td>
                    <Td><AccessStatusTag status={r.status} /></Td>
                    <Td>{r.access_level ? <Tag color="blue">{r.access_level}</Tag> : '—'}</Td>
                    <Td>{r.reviewed_at ? new Date(r.reviewed_at).toLocaleDateString('en-MY') : '—'}</Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No reviewed requests yet." />
          )}
        </Card>
      </div>
    </>
  )
}
