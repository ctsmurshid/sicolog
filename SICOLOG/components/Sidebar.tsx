'use client'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import styles from './Sidebar.module.css'

const NAV = [
  { label: 'System', items: [
    { href: '/dashboard', label: 'Dashboard', color: '#3b82f6' },
  ]},
  { label: 'Module 2 — Sico', items: [
    { href: '/sico', label: 'Sico firms', color: '#3b82f6' },
    { href: '/team', label: 'Team members', color: '#3b82f6' },
  ]},
  { label: 'Module 3 — Nonsico', items: [
    { href: '/nonsico', label: 'Nonsico orgs', color: '#14b8a6' },
  ]},
  { label: 'Module 4 — Sipro', items: [
    { href: '/sipro', label: 'Projects', color: '#f59e0b' },
    { href: '/sipro/auth', label: 'Authorization', color: '#f59e0b', badge: 'auth' },
  ]},
  { label: 'Module 5 — Borehole', items: [
    { href: '/borehole', label: 'Boreholes', color: '#f87171' },
    { href: '/borehole/spt', label: 'SPT input', color: '#f87171' },
  ]},
  { label: 'Module 6 — Field data', items: [
    { href: '/sampling', label: 'Sampling', color: '#f87171' },
    { href: '/mp', label: 'Mackintosh probe', color: '#f87171' },
  ]},
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.badge}>SI</span> SICOLOG
        </div>
        <div className={styles.sub}>Site Investigation Logging</div>
      </div>

      <nav className={styles.nav}>
        {NAV.map(section => (
          <div key={section.label} className={styles.section}>
            <div className={styles.sectionLabel}>{section.label}</div>
            {section.items.map(item => (
              <a
                key={item.href}
                href={item.href}
                className={`${styles.item} ${pathname === item.href || pathname.startsWith(item.href + '/') ? styles.active : ''}`}
              >
                <span className={styles.dot} style={{ background: item.color }} />
                {item.label}
              </a>
            ))}
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        <button onClick={signOut} className={styles.signOut}>Sign out</button>
      </div>
    </aside>
  )
}
