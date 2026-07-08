'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Card, FormGrid, FormField, Input, Select, Textarea, UIDPreview, Btn, Alert, Divider } from '@/components/ui'

export default function NsicoForm() {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    org_name: '', category: 'consultant', ssm_no: '',
    co_address: '', contact_name: '', contact_tel: '', contact_email: '',
  })

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess(false)
    const { error } = await supabase.from('nonsico_orgs').insert([{
      ...form, nsico_id: '', status: 'active',
    }])
    setSaving(false)
    if (error) setError(error.message)
    else {
      setSuccess(true)
      setForm({ org_name:'', category:'consultant', ssm_no:'', co_address:'', contact_name:'', contact_tel:'', contact_email:'' })
      router.refresh()
    }
  }

  return (
    <Card title="Register Nonsico organisation">
      {success && <Alert type="success">Organisation registered. NSICO ID auto-assigned.</Alert>}
      {error && <Alert type="error">{error}</Alert>}
      <form onSubmit={handleSubmit}>
        <FormGrid>
          <FormField label="Organisation / company name" required>
            <Input value={form.org_name} onChange={e => set('org_name', e.target.value)} placeholder="e.g. JKR Cawangan Jalan" required />
          </FormField>
          <FormField label="Category" required>
            <Select value={form.category} onChange={e => set('category', e.target.value)}>
              <option value="consultant">Consultant</option>
              <option value="project_owner">Project Owner</option>
              <option value="gov_jkr">Government Agency – JKR</option>
              <option value="gov_jps">Government Agency – JPS</option>
              <option value="gov_span">Government Agency – SPAN</option>
              <option value="gov_tnb">Government Agency – TNB</option>
              <option value="local_authority">Local Authority (PBT)</option>
              <option value="developer">Developer</option>
              <option value="other">Other</option>
            </Select>
          </FormField>
          <FormField label="SSM / Registration no.">
            <Input value={form.ssm_no} onChange={e => set('ssm_no', e.target.value)} placeholder="SSM or gov. registration no." />
          </FormField>
          <FormField label="Email" required>
            <Input type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} placeholder="contact@org.gov.my" required />
          </FormField>
          <FormField label="Address" required span>
            <Textarea value={form.co_address} onChange={e => set('co_address', e.target.value)} placeholder="Full address" required />
          </FormField>
        </FormGrid>
        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Contact person</div>
        <FormGrid cols={3}>
          <FormField label="Name" required>
            <Input value={form.contact_name} onChange={e => set('contact_name', e.target.value)} placeholder="Person in charge" required />
          </FormField>
          <FormField label="Tel no." required>
            <Input value={form.contact_tel} onChange={e => set('contact_tel', e.target.value)} placeholder="e.g. 03-88889999" required />
          </FormField>
          <FormField label="Auto-assigned ID">
            <UIDPreview value="NSICO-XXXX  (assigned on save)" />
          </FormField>
        </FormGrid>
        <div style={{ marginTop: 18 }}>
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Register organisation'}</Btn>
        </div>
      </form>
    </Card>
  )
}
