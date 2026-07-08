'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Card, FormGrid, FormField, Input, Select, UIDPreview, Btn, Alert, Divider } from '@/components/ui'

export default function MpForm({ projects, members }: {
  projects: { id: string; sipro_id: string; title: string }[]
  members: { id: string; member_id: string; full_name: string; role: string }[]
}) {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [gpsLoading, setGpsLoading] = useState(false)
  const [form, setForm] = useState({
    sipro_id: projects[0]?.id ?? '', mp_date: '',
    latitude: '', longitude: '',
    supervisor_id: '', driller_id: '', helper_id: '', geologist_id: '',
  })

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  function captureGPS() {
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setForm(f => ({ ...f, latitude: pos.coords.latitude.toFixed(8), longitude: pos.coords.longitude.toFixed(8) }))
        setGpsLoading(false)
      },
      () => setGpsLoading(false)
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess(false)
    const { error } = await supabase.from('mp_probes').insert([{
      mp_id: '', sipro_id: form.sipro_id,
      mp_date: form.mp_date || null,
      latitude: form.latitude ? parseFloat(form.latitude) : null,
      longitude: form.longitude ? parseFloat(form.longitude) : null,
      supervisor_id: form.supervisor_id || null,
      driller_id: form.driller_id || null,
      helper_id: form.helper_id || null,
      geologist_id: form.geologist_id || null,
      status: 'complete',
    }])
    setSaving(false)
    if (error) setError(error.message)
    else { setSuccess(true); router.refresh() }
  }

  const byRole = (role: string) => members.filter(m => m.role === role)

  return (
    <Card title="Register Mackintosh probe">
      {success && <Alert type="success">MP registered. ID auto-assigned (MP-XXXXXXX). Click "Enter readings" to add depth/blow data.</Alert>}
      {error && <Alert type="error">{error}</Alert>}
      <form onSubmit={handleSubmit}>
        <FormGrid>
          <FormField label="Project (Sipro)" required>
            <Select value={form.sipro_id} onChange={e => set('sipro_id', e.target.value)} required>
              {projects.map(p => <option key={p.id} value={p.id}>{p.sipro_id} – {p.title}</option>)}
            </Select>
          </FormField>
          <FormField label="Auto-assigned MP ID">
            <UIDPreview value="MP-XXXXXXX  (assigned on save)" />
          </FormField>
          <FormField label="Date">
            <Input type="date" value={form.mp_date} onChange={e => set('mp_date', e.target.value)} />
          </FormField>
        </FormGrid>
        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>GPS coordinates</div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
          <FormField label="Latitude">
            <Input value={form.latitude} onChange={e => set('latitude', e.target.value)} placeholder="e.g. 3.14780000" />
          </FormField>
          <FormField label="Longitude">
            <Input value={form.longitude} onChange={e => set('longitude', e.target.value)} placeholder="e.g. 101.69530000" />
          </FormField>
          <div style={{ paddingTop: 20 }}>
            <Btn type="button" variant="secondary" onClick={captureGPS} disabled={gpsLoading}>
              {gpsLoading ? 'Getting…' : '📍 Capture GPS'}
            </Btn>
          </div>
        </div>
        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Assign team</div>
        <FormGrid cols={2}>
          <FormField label="Supervisor (SICOSP)">
            <Select value={form.supervisor_id} onChange={e => set('supervisor_id', e.target.value)}>
              <option value="">— Select —</option>
              {byRole('supervisor').map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Driller (SICODR)">
            <Select value={form.driller_id} onChange={e => set('driller_id', e.target.value)}>
              <option value="">— Select —</option>
              {byRole('driller').map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Helper (SICOHP)">
            <Select value={form.helper_id} onChange={e => set('helper_id', e.target.value)}>
              <option value="">— Select —</option>
              {byRole('helper').map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Geologist (SICOGL)">
            <Select value={form.geologist_id} onChange={e => set('geologist_id', e.target.value)}>
              <option value="">— Select —</option>
              {byRole('geologist').map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
        </FormGrid>
        <div style={{ marginTop: 18 }}>
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Register MP'}</Btn>
        </div>
      </form>
    </Card>
  )
}
