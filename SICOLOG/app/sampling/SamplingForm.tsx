'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Card, FormGrid, FormField, Input, Select, Textarea, UIDPreview, Btn, Alert, Divider } from '@/components/ui'

const PREFIX: Record<string, string> = { disturbed: 'D-XXXXXXX', undisturbed: 'UD-XXXXXXX', rock: 'ROCK-XXXXXXX' }

export default function SamplingForm({ boreholes, projects, members }: {
  boreholes: { id: string; bh_id: string }[]
  projects: { id: string; sipro_id: string; title: string }[]
  members: { id: string; member_id: string; full_name: string }[]
}) {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    sample_type: 'disturbed', bh_id: '', sipro_id: projects[0]?.id ?? '',
    depth_from: '', depth_to: '', description: '', tested_by: members[0]?.id ?? '',
  })

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess(false)
    const { error } = await supabase.from('samples').insert([{
      sample_id: '',
      sample_type: form.sample_type,
      bh_id: form.bh_id || null,
      sipro_id: form.sipro_id,
      depth_from: form.depth_from ? parseFloat(form.depth_from) : null,
      depth_to: form.depth_to ? parseFloat(form.depth_to) : null,
      description: form.description || null,
      tested_by: form.tested_by || null,
    }])
    setSaving(false)
    if (error) setError(error.message)
    else {
      setSuccess(true)
      setForm(f => ({ ...f, bh_id: '', depth_from: '', depth_to: '', description: '' }))
      router.refresh()
    }
  }

  return (
    <Card title="Register sample">
      {success && <Alert type="success">Sample registered. ID auto-assigned ({PREFIX[form.sample_type]}).</Alert>}
      {error && <Alert type="error">{error}</Alert>}
      <form onSubmit={handleSubmit}>
        <FormGrid>
          <FormField label="Sample type" required>
            <Select value={form.sample_type} onChange={e => set('sample_type', e.target.value)}>
              <option value="disturbed">Disturbed (D)</option>
              <option value="undisturbed">Undisturbed (UD)</option>
              <option value="rock">Rock core (ROCK)</option>
            </Select>
          </FormField>
          <FormField label="Auto-assigned ID">
            <UIDPreview value={PREFIX[form.sample_type]} />
          </FormField>
          <FormField label="Link to borehole (or leave blank for independent)">
            <Select value={form.bh_id} onChange={e => set('bh_id', e.target.value)}>
              <option value="">Independent sampling</option>
              {boreholes.map(b => <option key={b.id} value={b.id}>{b.bh_id}</option>)}
            </Select>
          </FormField>
          <FormField label="Project (Sipro)" required>
            <Select value={form.sipro_id} onChange={e => set('sipro_id', e.target.value)} required>
              {projects.map(p => <option key={p.id} value={p.id}>{p.sipro_id} – {p.title}</option>)}
            </Select>
          </FormField>
          <FormField label="Depth from (m)">
            <Input type="number" step={0.01} value={form.depth_from} onChange={e => set('depth_from', e.target.value)} placeholder="e.g. 3.0" />
          </FormField>
          <FormField label="Depth to (m)">
            <Input type="number" step={0.01} value={form.depth_to} onChange={e => set('depth_to', e.target.value)} placeholder="e.g. 3.6" />
          </FormField>
          <FormField label="Tested by">
            <Select value={form.tested_by} onChange={e => set('tested_by', e.target.value)}>
              <option value="">— Select —</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Sample description" span>
            <Textarea value={form.description} onChange={e => set('description', e.target.value)}
              placeholder="Soil description, colour, consistency, inclusions…" />
          </FormField>
        </FormGrid>
        <div style={{ marginTop: 18 }}>
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Register sample'}</Btn>
        </div>
      </form>
    </Card>
  )
}
