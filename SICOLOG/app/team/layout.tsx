import Sidebar from '@/components/Sidebar'

const layoutStyle = { display: 'flex', height: '100vh', overflow: 'hidden' } as const
const mainStyle = { flex: 1, overflowY: 'auto' } as const

export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={layoutStyle}>
      <Sidebar />
      <main style={mainStyle}>{children}</main>
    </div>
  )
}
