import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, Btn, EmptyState, SiproStatusTag } from '@/components/ui'

export const dynamic = 'force-dynamic'

export default async function SiproPage() {
  const supabase = createServerComponentClient()
  const { data: projects } = await supabase
    .from('sipro_projects')
    .select('*, nonsico_orgs(org_name, nsico_id), sico_firms(co_name, sico_id)')
    .order('created_at', { ascending: false })

  return (
    <>
      <PageHeader title="Projects (Sipro)" breadcrumb="Module 4.1 · DB-4 · Page Sipro-2">
        <Btn href="/sipro/new">+ New project</Btn>
        <Btn variant="secondary" href="/sipro/auth">Authorization requests</Btn>
      </PageHeader>
      <div style={{ padding: '24px 28px', maxWidth: 1200 }}>
        <Card title={<>All registered projects <Tag color="gray">{projects?.length ?? 0}</Tag></>}>
          {projects?.length ? (
            <DataTable>
              <thead><tr>
                <Th>Sipro ID</Th><Th>Title</Th><Th>State</Th><Th>Daerah</Th>
                <Th>Owner</Th><Th>BH</Th><Th>MP</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {projects.map(p => (
                  <tr key={p.id}>
                    <Td><UID value={p.sipro_id} /></Td>
                    <Td primary>{p.title}</Td>
                    <Td>{p.negeri}</Td>
                    <Td>{p.daerah}</Td>
                    <Td>{(p.nonsico_orgs as any)?.nsico_id ?? '—'}</Td>
                    <Td>{p.bh_quantity}</Td>
                    <Td>{p.mp_quantity}</Td>
                    <Td><SiproStatusTag status={p.status} /></Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No projects registered yet." action={<Btn href="/sipro/new">Register first project</Btn>} />
          )}
        </Card>
      </div>
    </>
  )
}
