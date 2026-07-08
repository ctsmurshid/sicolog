import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Btn } from '@/components/ui'
import BhForm from './BhForm'

export const dynamic = 'force-dynamic'

export default async function NewBhPage() {
  const supabase = createServerComponentClient()
  const [{ data: projects }, { data: members }] = await Promise.all([
    supabase.from('sipro_projects').select('id, sipro_id, title').in('status', ['active','review']),
    supabase.from('sico_team_members').select('id, member_id, full_name, role').eq('status', 'active'),
  ])

  return (
    <>
      <PageHeader title="Register borehole" breadcrumb="Module 5 · Page Sipro-5.1 · DB-5.1">
        <Btn variant="secondary" href="/borehole">← All boreholes</Btn>
      </PageHeader>
      <div style={{ padding: '24px 28px', maxWidth: 900 }}>
        <BhForm projects={projects ?? []} members={members ?? []} />
      </div>
    </>
  )
}
