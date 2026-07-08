'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Card, FormGrid, FormField, Input, Select, UIDPreview, Btn, Alert, Divider } from '@/components/ui'
import type { SicoFirm } from '@/lib/types'

const ROLE_PREFIX: Record<string, string> = {
  supervisor: 'SICOSP-XXXX', driller: 'SICODR-XXXX',
  helper: 'SICOHP-XXXX', geologist: 'SICOGL-XXXX',
}

export default function TeamForm({ firms }: { firms: Pick<SicoFirm, 'id'|'sico_id'|'co_name'>[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    sico_firm_id: firms[0]?.id ?? '',
    role: 'supervisor',
    full_name: '', tel_no: '', cidb_no: '',
  })

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess(false)
    const { error } = await supabase.from('sico_team_members').insert([{
      ...form, member_id: '', status: 'active',
    }])
    setSaving(false)
    if (error) setError(error.message)
    else { setSuccess(true); setForm(f => ({ ...f, full_name: '', tel_no: '', cidb_no: '' })); router.refresh() }
  }

  return (
    <Card title="Add team member">
      {success && <Alert type="success">Team member registered. Unique ID auto-assigned.</Alert>}
      {error && <Alert type="error">{error}</Alert>}
      <form onSubmit={handleSubmit}>
        <FormGrid>
          <FormField label="Sico firm" required>
            <Select value={form.sico_firm_id} onChange={e => set('sico_firm_id', e.target.value)} required>
              {firms.map(f => <option key={f.id} value={f.id}>{f.sico_id} – {f.co_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Role" required>
            <Select value={form.role} onChange={e => set('role', e.target.value)}>
              <option value="supervisor">Supervisor (SICOSP)</option>
              <option value="driller">Driller (SICODR)</option>
              <option value="helper">Helper / Asst. Driller (SICOHP)</option>
              <option value="geologist">Geologist (SICOGL)</option>
            </Select>
          </FormField>
          <FormField label="Full name" required>
            <Input value={form.full_name} onChange={e => set('full_name', e.target.value)} placeholder="Member full name" required />
          </FormField>
          <FormField label="Tel no." required>
            <Input value={form.tel_no} onChange={e => set('tel_no', e.target.value)} placeholder="e.g. 012-3456789" required />
          </FormField>
          <FormField label="CIDB registration no." required>
            <Input value={form.cidb_no} onChange={e => set('cidb_no', e.target.value)} placeholder="e.g. CIDB/SP/2023/000123" required />
          </FormField>
          <FormField label="Auto-assigned ID">
            <UIDPreview value={ROLE_PREFIX[form.role] ?? 'SICOXX-XXXX'} />
          </FormField>
        </FormGrid>
        <div style={{ marginTop: 18 }}>
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add team member'}</Btn>
        </div>
      </form>
    </Card>
  )
}
