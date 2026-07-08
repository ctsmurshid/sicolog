import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, Btn, EmptyState } from '@/components/ui'
import SamplingForm from './SamplingForm'

export const dynamic = 'force-dynamic'

const typeColor: Record<string, 'gray'|'teal'|'purple'> = {
  disturbed: 'gray', undisturbed: 'teal', rock: 'purple',
}
const typeLabel: Record<string, string> = {
  disturbed: 'Disturbed (D)', undisturbed: 'Undisturbed (UD)', rock: 'Rock core (ROCK)',
}

export default async function SamplingPage() {
  const supabase = createServerComponentClient()
  const [{ data: samples }, { data: boreholes }, { data: projects }, { data: members }] = await Promise.all([
    supabase.from('samples')
      .select('*, boreholes(bh_id), sipro_projects(sipro_id)')
      .order('created_at', { ascending: false }),
    supabase.from('boreholes').select('id, bh_id').order('bh_id'),
    supabase.from('sipro_projects').select('id, sipro_id, title').in('status', ['active','review']),
    supabase.from('sico_team_members').select('id, member_id, full_name').eq('status', 'active'),
  ])

  return (
    <>
      <PageHeader title="Sampling" breadcrumb="Module 6 · DB Sampling · Page Sipro-5.1 / 5.2" />
      <div style={{ padding: '24px 28px', maxWidth: 1100 }}>
        <SamplingForm boreholes={boreholes ?? []} projects={projects ?? []} members={members ?? []} />
        <Card title={<>Sample list <Tag color="gray">{samples?.length ?? 0}</Tag></>}>
          {samples?.length ? (
            <DataTable>
              <thead><tr>
                <Th>Sample ID</Th><Th>Type</Th><Th>BH</Th><Th>Project</Th>
                <Th>Depth from (m)</Th><Th>Depth to (m)</Th><Th>Description</Th>
              </tr></thead>
              <tbody>
                {samples.map(s => (
                  <tr key={s.id}>
                    <Td><UID value={s.sample_id} /></Td>
                    <Td><Tag color={typeColor[s.sample_type] ?? 'gray'}>{typeLabel[s.sample_type] ?? s.sample_type}</Tag></Td>
                    <Td>{(s.boreholes as any)?.bh_id ?? '—'}</Td>
                    <Td>{(s.sipro_projects as any)?.sipro_id ?? '—'}</Td>
                    <Td>{s.depth_from ?? '—'}</Td>
                    <Td>{s.depth_to ?? '—'}</Td>
                    <Td primary>{s.description ?? '—'}</Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No samples registered yet." />
          )}
        </Card>
      </div>
    </>
  )
}
