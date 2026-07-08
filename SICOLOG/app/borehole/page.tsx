import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, Btn, EmptyState, BhStatusTag } from '@/components/ui'

export const dynamic = 'force-dynamic'

export default async function BoreholePage() {
  const supabase = createServerComponentClient()
  const [{ data: boreholes }, { data: projects }] = await Promise.all([
    supabase.from('boreholes')
      .select('*, sipro_projects(sipro_id, title), supervisor:supervisor_id(full_name, member_id)')
      .order('created_at', { ascending: false }),
    supabase.from('sipro_projects').select('id, sipro_id, title').eq('status', 'active'),
  ])

  return (
    <>
      <PageHeader title="Boreholes" breadcrumb="Module 5 · DB-5.1 · Page Sipro-5.1">
        <Btn href="/borehole/new">+ Register BH</Btn>
      </PageHeader>
      <div style={{ padding: '24px 28px', maxWidth: 1200 }}>
        <Card title={<>Registered boreholes <Tag color="gray">{boreholes?.length ?? 0}</Tag></>}>
          {boreholes?.length ? (
            <DataTable>
              <thead><tr>
                <Th>BH ID</Th><Th>Project</Th><Th>Date</Th>
                <Th>Depth (m)</Th><Th>GPS</Th><Th>Supervisor</Th><Th>Status</Th><Th></Th>
              </tr></thead>
              <tbody>
                {boreholes.map(b => (
                  <tr key={b.id}>
                    <Td><UID value={b.bh_id} /></Td>
                    <Td primary>{(b.sipro_projects as any)?.sipro_id ?? '—'}</Td>
                    <Td>{b.bh_date ?? '—'}</Td>
                    <Td>{b.actual_depth ?? b.planned_depth ?? '—'}</Td>
                    <Td>
                      {b.latitude ? (
                        <span style={{ fontSize: 11, color: 'var(--teal)', fontFamily: 'monospace' }}>
                          {Number(b.latitude).toFixed(4)}°N
                        </span>
                      ) : '—'}
                    </Td>
                    <Td>{(b.supervisor as any)?.member_id ?? '—'}</Td>
                    <Td><BhStatusTag status={b.status} /></Td>
                    <Td>
                      <Btn variant="secondary" href={`/borehole/${b.id}/spt`}
                        style={{ padding: '4px 10px', fontSize: 11 }}>SPT</Btn>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No boreholes registered yet." action={<Btn href="/borehole/new">Register first BH</Btn>} />
          )}
        </Card>
      </div>
    </>
  )
}
