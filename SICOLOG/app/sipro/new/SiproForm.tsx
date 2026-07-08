'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Card, FormGrid, FormField, Input, Select, UIDPreview, Btn, Alert, Divider } from '@/components/ui'

const NEGERI = ['Selangor','Kuala Lumpur','Putrajaya','Johor','Perak','Pahang',
  'Terengganu','Kelantan','Kedah','Pulau Pinang','Negeri Sembilan','Melaka',
  'Perlis','Sabah','Sarawak','Labuan']

export default function SiproForm({ orgs, firms, members }: {
  orgs: { id: string; nsico_id: string; org_name: string }[]
  firms: { id: string; sico_id: string; co_name: string }[]
  members: { id: string; member_id: string; full_name: string; role: string }[]
}) {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: '', start_date: '', project_owner_id: orgs[0]?.id ?? '',
    sico_firm_id: firms[0]?.id ?? '',
    negeri: 'Selangor', daerah: '', mukim: '', seksyen: '',
    bh_quantity: 0, mp_quantity: 0, other_tests: '',
    bh_depth: '', spt_type: 'standard', sampling_type: 'disturbed',
    registered_by: members[0]?.id ?? '',
  })

  function set(k: string, v: string | number) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError('')
    const { error } = await supabase.from('sipro_projects').insert([{
      ...form,
      sipro_id: '',
      bh_depth: form.bh_depth ? parseFloat(form.bh_depth) : null,
      status: 'active',
    }])
    setSaving(false)
    if (error) setError(error.message)
    else router.push('/sipro')
  }

  const supervisors = members.filter(m => m.role === 'supervisor' || m.role === 'geologist')

  return (
    <Card title="Project details">
      {error && <Alert type="error">{error}</Alert>}
      <form onSubmit={handleSubmit}>
        {/* Project description */}
        <FormGrid>
          <FormField label="Project title (Tajuk)" required span>
            <Input value={form.title} onChange={e => set('title', e.target.value)}
              placeholder="e.g. Kajian Tanah Cadangan Jambatan Sg Besar" required />
          </FormField>
          <FormField label="Start date">
            <Input type="date" value={form.start_date} onChange={e => set('start_date', e.target.value)} />
          </FormField>
          <FormField label="Project owner (Nonsico)" required>
            <Select value={form.project_owner_id} onChange={e => set('project_owner_id', e.target.value)} required>
              {orgs.map(o => <option key={o.id} value={o.id}>{o.nsico_id} – {o.org_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Sico firm" required>
            <Select value={form.sico_firm_id} onChange={e => set('sico_firm_id', e.target.value)} required>
              {firms.map(f => <option key={f.id} value={f.id}>{f.sico_id} – {f.co_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Registered by" required>
            <Select value={form.registered_by} onChange={e => set('registered_by', e.target.value)}>
              {supervisors.map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
        </FormGrid>

        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Location</div>
        <FormGrid cols={3}>
          <FormField label="Negeri" required>
            <Select value={form.negeri} onChange={e => set('negeri', e.target.value)}>
              {NEGERI.map(n => <option key={n} value={n}>{n}</option>)}
            </Select>
          </FormField>
          <FormField label="Daerah" required>
            <Input value={form.daerah} onChange={e => set('daerah', e.target.value)} placeholder="e.g. Hulu Langat" required />
          </FormField>
          <FormField label="Mukim">
            <Input value={form.mukim} onChange={e => set('mukim', e.target.value)} placeholder="e.g. Ampang" />
          </FormField>
          <FormField label="Seksyen / Lot no.">
            <Input value={form.seksyen} onChange={e => set('seksyen', e.target.value)} placeholder="e.g. Seksyen 5" />
          </FormField>
        </FormGrid>

        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Test requirements</div>
        <FormGrid cols={3}>
          <FormField label="No. of boreholes (BH)">
            <Input type="number" min={0} value={form.bh_quantity}
              onChange={e => set('bh_quantity', parseInt(e.target.value) || 0)} />
          </FormField>
          <FormField label="No. of Mackintosh probes (MP)">
            <Input type="number" min={0} value={form.mp_quantity}
              onChange={e => set('mp_quantity', parseInt(e.target.value) || 0)} />
          </FormField>
          <FormField label="Other tests">
            <Input value={form.other_tests} onChange={e => set('other_tests', e.target.value)}
              placeholder="e.g. VST, Permeability" />
          </FormField>
          <FormField label="Typical BH depth (m)">
            <Input type="number" min={0} step={0.5} value={form.bh_depth}
              onChange={e => set('bh_depth', e.target.value)} placeholder="e.g. 30" />
          </FormField>
          <FormField label="SPT type">
            <Select value={form.spt_type} onChange={e => set('spt_type', e.target.value)}>
              <option value="standard">Standard SPT</option>
              <option value="auto_hammer">Auto-hammer SPT</option>
              <option value="both">Both</option>
            </Select>
          </FormField>
          <FormField label="Sampling type">
            <Select value={form.sampling_type} onChange={e => set('sampling_type', e.target.value)}>
              <option value="disturbed">Disturbed (D)</option>
              <option value="undisturbed">Undisturbed (UD)</option>
              <option value="rock">Rock core (ROCK)</option>
              <option value="all">All types</option>
            </Select>
          </FormField>
        </FormGrid>

        <Divider />
        <FormField label="Auto-assigned project ID">
          <UIDPreview value="SIPRO-XXXXXXX  (assigned on save)" />
        </FormField>

        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Register project'}</Btn>
          <Btn variant="secondary" href="/sipro">Cancel</Btn>
        </div>
      </form>
    </Card>
  )
}
