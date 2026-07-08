import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Btn, EmptyState, FormField, Select, UID } from '@/components/ui'
import SptEditor from './SptEditor'

export const dynamic = 'force-dynamic'

export default async function SptPage({
  searchParams,
}: { searchParams: { bh?: string } }) {
  const supabase = createServerComponentClient()
  const [{ data: boreholes }, bhData] = await Promise.all([
    supabase.from('boreholes')
      .select('id, bh_id, sipro_projects(sipro_id)')
      .order('created_at', { ascending: false }),
    searchParams.bh
      ? supabase.from('boreholes').select('id, bh_id, spt_interval').eq('id', searchParams.bh).single()
      : Promise.resolve({ data: null }),
  ])

  const selectedBh = bhData.data
  const sptRows = selectedBh
    ? (await supabase.from('bh_spt').select('*').eq('bh_id', selectedBh.id).order('depth_m')).data
    : null

  return (
    <>
      <PageHeader title="SPT value input" breadcrumb="Module 5 · Page Sipro-5.2 · DB-5.2">
        {selectedBh && <Btn variant="secondary" href={`/borehole/${selectedBh.id}/spt`}>View borelog</Btn>}
      </PageHeader>
      <div style={{ padding: '24px 28px', maxWidth: 1000 }}>
        {/* BH selector */}
        <Card title="Select borehole">
          <form method="GET">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
              <FormField label="Borehole" style={{ flex: 1 } as any}>
                <select name="bh" defaultValue={searchParams.bh ?? ''}
                  style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'8px 12px', color:'var(--text)', width:'100%' }}>
                  <option value="">— Select borehole —</option>
                  {boreholes?.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.bh_id}  ({(b.sipro_projects as any)?.sipro_id ?? 'no project'})
                    </option>
                  ))}
                </select>
              </FormField>
              <Btn type="submit">Load</Btn>
            </div>
          </form>
        </Card>

        {selectedBh && (
          <SptEditor bhId={selectedBh.id} bhCode={selectedBh.bh_id} existingRows={sptRows ?? []} />
        )}

        {!selectedBh && !searchParams.bh && (
          <EmptyState message="Select a borehole above to enter SPT data." />
        )}
      </div>
    </>
  )
}
