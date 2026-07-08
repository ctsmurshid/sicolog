import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, EmptyState } from '@/components/ui'
import TeamForm from './TeamForm'

export const dynamic = 'force-dynamic'

const roleColor: Record<string, 'blue'|'amber'|'gray'|'purple'> = {
  supervisor: 'blue', driller: 'amber', helper: 'gray', geologist: 'purple',
}
const roleLabel: Record<string, string> = {
  supervisor: 'Supervisor', driller: 'Driller', helper: 'Helper', geologist: 'Geologist',
}

export default async function TeamPage() {
  const supabase = createServerComponentClient()
  const [{ data: members }, { data: firms }] = await Promise.all([
    supabase.from('sico_team_members').select('*, sico_firms(co_name, sico_id)').order('created_at', { ascending: false }),
    supabase.from('sico_firms').select('id, sico_id, co_name').eq('status', 'active'),
  ])

  return (
    <>
      <PageHeader title="Sico team members" breadcrumb="Module 2.2 · DB-2 · Page Sico-1 / Sico-2" />
      <div style={{ padding: '24px 28px', maxWidth: 1100 }}>
        <TeamForm firms={firms ?? []} />
        <Card title={<>Team member list <Tag color="gray">{members?.length ?? 0}</Tag></>}>
          {members?.length ? (
            <DataTable>
              <thead><tr>
                <Th>Member ID</Th><Th>Name</Th><Th>Role</Th><Th>Firm</Th><Th>CIDB no.</Th><Th>Tel</Th>
              </tr></thead>
              <tbody>
                {members.map(m => (
                  <tr key={m.id}>
                    <Td><UID value={m.member_id} /></Td>
                    <Td primary>{m.full_name}</Td>
                    <Td><Tag color={roleColor[m.role] ?? 'gray'}>{roleLabel[m.role] ?? m.role}</Tag></Td>
                    <Td>{(m.sico_firms as any)?.sico_id} – {(m.sico_firms as any)?.co_name}</Td>
                    <Td>{m.cidb_no}</Td>
                    <Td>{m.tel_no}</Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState message="No team members registered yet." />
          )}
        </Card>
      </div>
    </>
  )
}
