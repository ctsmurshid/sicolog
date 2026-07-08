import { createServerComponentClient } from '@/lib/supabase'
import { PageHeader, Card, Tag, UID, DataTable, Th, Td, SiproStatusTag, BhStatusTag } from '@/components/ui'
import { Btn } from '@/components/ui'
import styles from './dashboard.module.css'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = createServerComponentClient()

  const [
    { count: sicoCount },
    { count: nsicoCount },
    { count: siproCount },
    { count: bhCount },
    { data: recentSipro },
    { data: recentBh },
    { count: pendingAuth },
  ] = await Promise.all([
    supabase.from('sico_firms').select('*', { count: 'exact', head: true }),
    supabase.from('nonsico_orgs').select('*', { count: 'exact', head: true }),
    supabase.from('sipro_projects').select('*', { count: 'exact', head: true }),
    supabase.from('boreholes').select('*', { count: 'exact', head: true }),
    supabase.from('sipro_projects')
      .select('sipro_id, title, negeri, status, nonsico_orgs(org_name)')
      .order('created_at', { ascending: false }).limit(5),
    supabase.from('boreholes')
      .select('bh_id, sipro_id, actual_depth, planned_depth, status, sipro_projects(sipro_id)')
      .order('created_at', { ascending: false }).limit(5),
    supabase.from('sipro_access_requests')
      .select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  const stats = [
    { value: siproCount ?? 0, label: 'Active projects (Sipro)', color: 'var(--accent)', tag: null },
    { value: bhCount ?? 0, label: 'Boreholes registered', color: 'var(--coral)', tag: null },
    { value: sicoCount ?? 0, label: 'Sico firms', color: 'var(--teal)', tag: null },
    { value: nsicoCount ?? 0, label: 'Nonsico organisations', color: 'var(--amber)',
      tag: pendingAuth ? { label: `${pendingAuth} pending access`, color: 'amber' as const } : null },
  ]

  return (
    <>
      <PageHeader title="Dashboard" breadcrumb="SICOLOG overview">
        <Btn variant="secondary" href="/sipro/new">+ New project</Btn>
      </PageHeader>

      <div className={styles.content}>
        <div className={styles.statsGrid}>
          {stats.map(s => (
            <div key={s.label} className={styles.statCard}>
              <div className={styles.statValue} style={{ color: s.color }}>{s.value}</div>
              <div className={styles.statLabel}>{s.label}</div>
              {s.tag && (
                <div style={{ marginTop: 6 }}>
                  <Tag color={s.tag.color}>{s.tag.label}</Tag>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className={styles.twoCol}>
          <Card title="Recent projects">
            <DataTable>
              <thead><tr>
                <Th>Sipro ID</Th><Th>Title</Th><Th>State</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {recentSipro?.map(p => (
                  <tr key={p.sipro_id}>
                    <Td><UID value={p.sipro_id} /></Td>
                    <Td primary>{p.title}</Td>
                    <Td>{p.negeri}</Td>
                    <Td><SiproStatusTag status={p.status} /></Td>
                  </tr>
                ))}
                {!recentSipro?.length && (
                  <tr><td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: 'var(--text3)' }}>No projects yet</td></tr>
                )}
              </tbody>
            </DataTable>
          </Card>

          <Card title="Recent boreholes">
            <DataTable>
              <thead><tr>
                <Th>BH ID</Th><Th>Project</Th><Th>Depth (m)</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {recentBh?.map(b => (
                  <tr key={b.bh_id}>
                    <Td><UID value={b.bh_id} /></Td>
                    <Td>{(b.sipro_projects as any)?.sipro_id ?? '—'}</Td>
                    <Td>{b.actual_depth ?? b.planned_depth ?? '—'}</Td>
                    <Td><BhStatusTag status={b.status} /></Td>
                  </tr>
                ))}
                {!recentBh?.length && (
                  <tr><td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: 'var(--text3)' }}>No boreholes yet</td></tr>
                )}
              </tbody>
            </DataTable>
          </Card>
        </div>
      </div>
    </>
  )
}
