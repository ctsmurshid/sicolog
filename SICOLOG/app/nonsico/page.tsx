import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, EmptyState } from '@/components/ui'
import NsicoForm from './NsicoForm'

export const dynamic = 'force-dynamic'

const categoryLabel: Record<string, string> = {
  consultant: 'Consultant', project_owner: 'Project Owner',
  gov_jkr: 'Gov – JKR', gov_jps: 'Gov – JPS', gov_span: 'Gov – SPAN',
  gov_tnb: 'Gov – TNB', local_authority: 'Local Authority',
  developer: 'Developer', other: 'Other',
}
const categoryColor: Record<string, 'purple'|'amber'|'blue'|'teal'|'gray'> = {
  consultant: 'purple', project_owner: 'amber', developer: 'teal',
}

export default async function NsicoPage() {
  const supabase = createServerComponentClient()
  const { data: orgs } = await supabase.from('nonsico_orgs').select('*').order('created_at', { ascending: false })

  return (
    <>
      <PageHeader title="Nonsico organisations" breadcrumb="Module 3 · DB-3 · Page Nonsico-1 / Nonsico-2" />
      <div style={{ padding: '24px 28px', maxWidth: 1100 }}>
        <NsicoForm />
        <Card title={<>Registered organisations <Tag color="gray">{orgs?.length ?? 0}</Tag></>}>
          {orgs?.length ? (
            <DataTable>
              <thead><tr>
                <Th>Nonsico ID</Th><Th>Organisation</Th><Th>Category</Th><Th>Contact</Th><Th>Tel</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {orgs.map(o => (
                  <tr key={o.id}>
                    <Td><UID value={o.nsico_id} /></Td>
                    <Td primary>{o.org_name}</Td>
                    <Td><Tag color={categoryColor[o.category] ?? 'blue'}>{categoryLabel[o.category] ?? o.category}</Tag></Td>
                    <Td>{o.contact_name}</Td>
                    <Td>{o.contact_tel}</Td>
                    <Td><Tag color={o.status === 'active' ? 'green' : 'amber'}>{o.status}</Tag></Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No Nonsico organisations registered yet." />
          )}
        </Card>
      </div>
    </>
  )
}
