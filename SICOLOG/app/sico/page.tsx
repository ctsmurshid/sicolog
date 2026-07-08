import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, Btn, EmptyState } from '@/components/ui'
import SicoForm from './SicoForm'

export const dynamic = 'force-dynamic'

export default async function SicoPage() {
  const supabase = createServerComponentClient()
  const { data: firms } = await supabase
    .from('sico_firms')
    .select('*')
    .order('created_at', { ascending: false })

  const statusColor: Record<string, 'green'|'amber'|'red'> = {
    active: 'green', pending: 'amber', suspended: 'red',
  }

  return (
    <>
      <PageHeader title="Sico firms" breadcrumb="Module 2.1 · DB-1 · Page Sico-1 / Sico-2" />
      <div style={{ padding: '24px 28px', maxWidth: 1100 }}>
        <SicoForm />
        <Card title={<>Registered firms <Tag color="gray">{firms?.length ?? 0}</Tag></>}>
          {firms?.length ? (
            <DataTable>
              <thead><tr>
                <Th>Sico ID</Th><Th>Company</Th><Th>SSM no.</Th>
                <Th>Contact</Th><Th>Tel</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {firms.map(f => (
                  <tr key={f.id}>
                    <Td><UID value={f.sico_id} /></Td>
                    <Td primary>{f.co_name}</Td>
                    <Td>{f.ssm_no}</Td>
                    <Td>{f.contact_name}</Td>
                    <Td>{f.contact_tel}</Td>
                    <Td><Tag color={statusColor[f.status] ?? 'gray'}>{f.status}</Tag></Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No Sico firms registered yet." />
          )}
        </Card>
      </div>
    </>
  )
}
