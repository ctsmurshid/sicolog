'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Card, FormGrid, FormField, Input, Select, UIDPreview, Btn, Alert, Divider } from '@/components/ui'

export default function BhForm({ projects, members }: {
  projects: { id: string; sipro_id: string; title: string }[]
  members: { id: string; member_id: string; full_name: string; role: string }[]
}) {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [gpsLoading, setGpsLoading] = useState(false)
  const [form, setForm] = useState({
    sipro_id: projects[0]?.id ?? '',
    bh_date: '', planned_depth: '',
    latitude: '', longitude: '', gps_accuracy: '',
    spt_interval: '1.5m', sampling_type: 'disturbed', borehole_test: 'none',
    supervisor_id: '', driller_id: '', helper_id: '', geologist_id: '',
  })

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  function captureGPS() {
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setForm(f => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(8),
          longitude: pos.coords.longitude.toFixed(8),
          gps_accuracy: pos.coords.accuracy.toFixed(1),
        }))
        setGpsLoading(false)
      },
      () => { setGpsLoading(false) }
    )
  }

  function membersByRole(role: string) {
    return members.filter(m => m.role === role)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError('')
    const { error } = await supabase.from('boreholes').insert([{
      bh_id: '',
      sipro_id: form.sipro_id,
      bh_date: form.bh_date || null,
      planned_depth: form.planned_depth ? parseFloat(form.planned_depth) : null,
      latitude: form.latitude ? parseFloat(form.latitude) : null,
      longitude: form.longitude ? parseFloat(form.longitude) : null,
      gps_accuracy: form.gps_accuracy ? parseFloat(form.gps_accuracy) : null,
      spt_interval: form.spt_interval,
      sampling_type: form.sampling_type,
      borehole_test: form.borehole_test !== 'none' ? form.borehole_test : null,
      supervisor_id: form.supervisor_id || null,
      driller_id: form.driller_id || null,
      helper_id: form.helper_id || null,
      geologist_id: form.geologist_id || null,
      status: 'pending',
    }])
    setSaving(false)
    if (error) setError(error.message)
    else router.push('/borehole')
  }

  return (
    <Card title="Borehole profile">
      {error && <Alert type="error">{error}</Alert>}
      <form onSubmit={handleSubmit}>
        <FormGrid>
          <FormField label="Link to project (Sipro)" required>
            <Select value={form.sipro_id} onChange={e => set('sipro_id', e.target.value)} required>
              {projects.map(p => <option key={p.id} value={p.id}>{p.sipro_id} – {p.title}</option>)}
            </Select>
          </FormField>
          <FormField label="Auto-assigned BH ID">
            <UIDPreview value="BH-XXXXXXX  (assigned on save)" />
          </FormField>
          <FormField label="BH date">
            <Input type="date" value={form.bh_date} onChange={e => set('bh_date', e.target.value)} />
          </FormField>
          <FormField label="Planned depth (m)">
            <Input type="number" min={0} step={0.5} value={form.planned_depth}
              onChange={e => set('planned_depth', e.target.value)} placeholder="e.g. 30" />
          </FormField>
        </FormGrid>

        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>GPS coordinates</div>
        <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '14px 16px', display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Latitude (N)</div>
            <div style={{ fontFamily: 'monospace', fontSize: 15, color: form.latitude ? 'var(--teal)' : 'var(--text3)', fontWeight: 600 }}>
              {form.latitude || '—'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Longitude (E)</div>
            <div style={{ fontFamily: 'monospace', fontSize: 15, color: form.longitude ? 'var(--teal)' : 'var(--text3)', fontWeight: 600 }}>
              {form.longitude || '—'}
            </div>
          </div>
          {form.gps_accuracy && (
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Accuracy</div>
              <div style={{ fontFamily: 'monospace', fontSize: 15, color: 'var(--green)', fontWeight: 600 }}>±{form.gps_accuracy} m</div>
            </div>
          )}
          <Btn type="button" variant="secondary" onClick={captureGPS} disabled={gpsLoading} style={{ marginLeft: 'auto' }}>
            {gpsLoading ? 'Getting GPS…' : '📍 Capture GPS'}
          </Btn>
        </div>
        {/* Manual GPS override */}
        <FormGrid cols={3}>
          <FormField label="Latitude (manual)">
            <Input value={form.latitude} onChange={e => set('latitude', e.target.value)} placeholder="e.g. 3.14780000" />
          </FormField>
          <FormField label="Longitude (manual)">
            <Input value={form.longitude} onChange={e => set('longitude', e.target.value)} placeholder="e.g. 101.69530000" />
          </FormField>
          <FormField label="Accuracy (m)">
            <Input value={form.gps_accuracy} onChange={e => set('gps_accuracy', e.target.value)} placeholder="e.g. 2.1" />
          </FormField>
        </FormGrid>

        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Technical requirements</div>
        <FormGrid cols={3}>
          <FormField label="SPT interval">
            <Select value={form.spt_interval} onChange={e => set('spt_interval', e.target.value)}>
              <option value="1.5m">Every 1.5 m</option>
              <option value="3.0m">Every 3.0 m</option>
              <option value="continuous">Continuous</option>
            </Select>
          </FormField>
          <FormField label="Sampling type">
            <Select value={form.sampling_type} onChange={e => set('sampling_type', e.target.value)}>
              <option value="disturbed">Disturbed (split spoon)</option>
              <option value="undisturbed">Undisturbed (Shelby/Osterberg)</option>
              <option value="rock">Rock core</option>
            </Select>
          </FormField>
          <FormField label="Borehole test">
            <Select value={form.borehole_test} onChange={e => set('borehole_test', e.target.value)}>
              <option value="none">None</option>
              <option value="permeability">Permeability</option>
              <option value="vane_shear">Vane shear (VST)</option>
              <option value="pressuremeter">Pressuremeter</option>
            </Select>
          </FormField>
        </FormGrid>

        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Assign team</div>
        <FormGrid cols={2}>
          <FormField label="Supervisor (SICOSP)">
            <Select value={form.supervisor_id} onChange={e => set('supervisor_id', e.target.value)}>
              <option value="">— Select —</option>
              {membersByRole('supervisor').map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Driller (SICODR)">
            <Select value={form.driller_id} onChange={e => set('driller_id', e.target.value)}>
              <option value="">— Select —</option>
              {membersByRole('driller').map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Helper (SICOHP)">
            <Select value={form.helper_id} onChange={e => set('helper_id', e.target.value)}>
              <option value="">— Select —</option>
              {membersByRole('helper').map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
          <FormField label="Geologist (SICOGL)">
            <Select value={form.geologist_id} onChange={e => set('geologist_id', e.target.value)}>
              <option value="">— Select —</option>
              {membersByRole('geologist').map(m => <option key={m.id} value={m.id}>{m.member_id} – {m.full_name}</option>)}
            </Select>
          </FormField>
        </FormGrid>

        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Register borehole'}</Btn>
          <Btn variant="secondary" href="/borehole">Cancel</Btn>
        </div>
      </form>
    </Card>
  )
}
