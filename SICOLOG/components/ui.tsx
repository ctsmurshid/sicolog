import styles from './ui.module.css'

// ── PageHeader ─────────────────────────────────────────────
export function PageHeader({
  title, breadcrumb, children,
}: { title: string; breadcrumb?: string; children?: React.ReactNode }) {
  return (
    <div className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {breadcrumb && <p className={styles.breadcrumb}>{breadcrumb}</p>}
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}

// ── Btn ────────────────────────────────────────────────────
type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger'
  href?: string
}
export function Btn({ variant = 'primary', href, children, ...props }: BtnProps) {
  const cls = `${styles.btn} ${styles['btn_' + variant]}`
  if (href) return <a href={href} className={cls}>{children}</a>
  return <button className={cls} {...props}>{children}</button>
}

// ── Card ───────────────────────────────────────────────────
export function Card({ title, children, action }: {
  title?: React.ReactNode; children: React.ReactNode; action?: React.ReactNode
}) {
  return (
    <div className={styles.card}>
      {(title || action) && (
        <div className={styles.cardHeader}>
          {title && <div className={styles.cardTitle}>{title}</div>}
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

// ── Tag ────────────────────────────────────────────────────
type TagColor = 'blue' | 'green' | 'amber' | 'red' | 'teal' | 'purple' | 'gray'
export function Tag({ color = 'gray', children }: { color?: TagColor; children: React.ReactNode }) {
  return <span className={`${styles.tag} ${styles['tag_' + color]}`}>{children}</span>
}

// ── StatusTag helpers ──────────────────────────────────────
export function SiproStatusTag({ status }: { status: string }) {
  const map: Record<string, [TagColor, string]> = {
    active:       ['green', 'Active'],
    pending_auth: ['amber', 'Pending auth'],
    review:       ['blue',  'Review'],
    completed:    ['teal',  'Completed'],
    cancelled:    ['red',   'Cancelled'],
  }
  const [color, label] = map[status] ?? ['gray', status]
  return <Tag color={color}>{label}</Tag>
}

export function BhStatusTag({ status }: { status: string }) {
  const map: Record<string, [TagColor, string]> = {
    pending:     ['gray',  'Pending'],
    in_progress: ['amber', 'In progress'],
    complete:    ['green', 'Complete'],
  }
  const [color, label] = map[status] ?? ['gray', status]
  return <Tag color={color}>{label}</Tag>
}

export function AccessStatusTag({ status }: { status: string }) {
  const map: Record<string, [TagColor, string]> = {
    pending:  ['amber', 'Pending'],
    approved: ['green', 'Approved'],
    rejected: ['red',   'Rejected'],
  }
  const [color, label] = map[status] ?? ['gray', status]
  return <Tag color={color}>{label}</Tag>
}

// ── UID display ────────────────────────────────────────────
export function UID({ value }: { value: string }) {
  return <span className={styles.uid}>{value}</span>
}

// ── Alert ──────────────────────────────────────────────────
export function Alert({ type = 'info', children }: {
  type?: 'info' | 'warning' | 'success' | 'error'; children: React.ReactNode
}) {
  return <div className={`${styles.alert} ${styles['alert_' + type]}`}>{children}</div>
}

// ── Divider ────────────────────────────────────────────────
export function Divider() { return <div className={styles.divider} /> }

// ── FormField ──────────────────────────────────────────────
export function FormField({
  label, required, children, span,
}: { label: string; required?: boolean; children: React.ReactNode; span?: boolean }) {
  return (
    <div className={`${styles.field} ${span ? styles.fieldSpan : ''}`}>
      <label className={styles.label}>
        {label}{required && <span className={styles.req}>*</span>}
      </label>
      {children}
    </div>
  )
}

// ── Input / Select / Textarea pass-throughs ────────────────
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={styles.input} {...props} />
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }) {
  const { children, ...rest } = props
  return <select className={styles.input} {...rest}>{children}</select>
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={styles.textarea} {...props} />
}

// ── UIDPreview ─────────────────────────────────────────────
export function UIDPreview({ value }: { value: string }) {
  return <div className={styles.uidPreview}>{value}</div>
}

// ── FormGrid ───────────────────────────────────────────────
export function FormGrid({ cols = 2, children }: { cols?: 2 | 3; children: React.ReactNode }) {
  return <div className={`${styles.formGrid} ${cols === 3 ? styles.formGrid3 : ''}`}>{children}</div>
}

// ── Table helpers ──────────────────────────────────────────
export function DataTable({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>{children}</table>
    </div>
  )
}
export function Th({ children }: { children: React.ReactNode }) {
  return <th className={styles.th}>{children}</th>
}
export function Td({ children, primary }: { children: React.ReactNode; primary?: boolean }) {
  return <td className={primary ? styles.tdPrimary : styles.td}>{children}</td>
}

// ── EmptyState ─────────────────────────────────────────────
export function EmptyState({ message, action }: { message: string; action?: React.ReactNode }) {
  return (
    <div className={styles.empty}>
      <p>{message}</p>
      {action}
    </div>
  )
}
