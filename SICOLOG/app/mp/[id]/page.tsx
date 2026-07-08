import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, UID, Btn } from '@/components/ui'
import MpReadingEditor from './MpReadingEditor'

export const dynamic = 'force-dynamic'

export default async function MpDetailPage({ params }: { params: { id: string } }) {
  const supabase = createServerComponentClient()
  const [{ data: mp }, { data: readings }] = await Promise.all([
    supabase.from('mp_probes').select('*, sipro_projects(sipro_id, title)').eq('id', params.id).single(),
    supabase.from('mp_readings').select('*').eq('mp_id', params.id).order('depth_m'),
  ])

  if (!mp) return <div style={{ padding: 40, color: 'var(--text3)' }}>MP not found.</div>

  return (
    <>
      <PageHeader
        title={<>MP readings — <UID value={mp.mp_id} /></> as any}
        breadcrumb={`Module 6 · Page Sipro-6.2 / 6.4 · ${(mp.sipro_projects as any)?.sipro_id}`}
      >
        <Btn variant="secondary" href="/mp">← All MPs</Btn>
      </PageHeader>
      <div style={{ padding: '24px 28px', maxWidth: 900 }}>
        <MpReadingEditor mpId={params.id} mpCode={mp.mp_id} existingReadings={readings ?? []} />
      </div>
    </>
  )
}
