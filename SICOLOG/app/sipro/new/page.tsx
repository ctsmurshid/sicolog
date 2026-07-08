import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Btn } from '@/components/ui'
import SiproForm from './SiproForm'

export const dynamic = 'force-dynamic'

export default async function NewSiproPage() {
  const supabase = createServerComponentClient()
  const [{ data: orgs }, { data: firms }, { data: members }] = await Promise.all([
    supabase.from('nonsico_orgs').select('id, nsico_id, org_name').eq('status', 'active'),
    supabase.from('sico_firms').select('id, sico_id, co_name').eq('status', 'active'),
    supabase.from('sico_team_members').select('id, member_id, full_name, role').eq('status', 'active'),
  ])

  return (
    <>
      <PageHeader title="New project registration" breadcrumb="Module 4.1 · Page Sipro-1 · DB-4">
        <Btn variant="secondary" href="/sipro">← All projects</Btn>
      </PageHeader>
      <div style={{ padding: '24px 28px', maxWidth: 900 }}>
        <SiproForm orgs={orgs ?? []} firms={firms ?? []} members={members ?? []} />
      </div>
    </>
  )
}
