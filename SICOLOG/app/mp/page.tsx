import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, Btn, EmptyState } from '@/components/ui'
import MpForm from './MpForm'

export const dynamic = 'force-dynamic'

export default async function MpPage() {
  const supabase = createServerComponentClient()
  const [{ data: probes }, { data: projects }, { data: members }] = await Promise.all([
    supabase.from('mp_probes')
      .select('*, sipro_projects(sipro_id, title), mp_readings(id)')
      .order('created_at', { ascending: false }),
    supabase.from('sipro_projects').select('id, sipro_id, title').in('status', ['active','review']),
    supabase.from('sico_team_members').select('id, member_id, full_name, role').eq('status', 'active'),
  ])

  return (
    <>
      <PageHeader title="Mackintosh probe" breadcrumb="Module 6 · DB-6.1 / 6.2 · Page Sipro-6.1 / 6.2" />
      <div style={{ padding: '24px 28px', maxWidth: 1100 }}>
        <MpForm projects={projects ?? []} members={members ?? []} />
        <Card title={<>MP list <Tag color="gray">{probes?.length ?? 0}</Tag></>}>
          {probes?.length ? (
            <DataTable>
              <thead><tr>
                <Th>MP ID</Th><Th>Project</Th><Th>Date</Th><Th>GPS</Th><Th>Readings</Th><Th></Th>
              </tr></thead>
              <tbody>
                {probes.map(p => (
                  <tr key={p.id}>
                    <Td><UID value={p.mp_id} /></Td>
                    <Td primary>{(p.sipro_projects as any)?.sipro_id ?? '—'}</Td>
                    <Td>{p.mp_date ?? '—'}</Td>
                    <Td>
                      {p.latitude
                        ? <span style={{ fontSize: 11, color: 'var(--teal)', fontFamily: 'monospace' }}>{Number(p.latitude).toFixed(4)}°N</span>
                        : '—'}
                    </Td>
                    <Td><Tag color={(p.mp_readings as any[])?.length > 0 ? 'green' : 'gray'}>{(p.mp_readings as any[])?.length ?? 0} rows</Tag></Td>
                    <Td>
                      <Btn variant="secondary" href={`/mp/${p.id}`} style={{ padding: '4px 10px', fontSize: 11 }}>Enter readings</Btn>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No MP probes registered yet." />
          )}
        </Card>
      </div>
    </>
  )
}
