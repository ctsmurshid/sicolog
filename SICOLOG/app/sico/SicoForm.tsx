'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Card, FormGrid, FormField, Input, Textarea, UIDPreview, Btn, Alert, Divider } from '@/components/ui'

export default function SicoForm() {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    co_name: '', ssm_no: '', co_address: '',
    contact_name: '', contact_tel: '', contact_email: '',
  })

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess(false)
    const { error } = await supabase.from('sico_firms').insert([{
      ...form,
      sico_id: '', // trigger assigns it
      status: 'active',
    }])
    setSaving(false)
    if (error) { setError(error.message) }
    else { setSuccess(true); setForm({ co_name:'', ssm_no:'', co_address:'', contact_name:'', contact_tel:'', contact_email:'' }); router.refresh() }
  }

  return (
    <Card title="Register new Sico firm">
      {success && <Alert type="success">Sico firm registered successfully. Unique ID auto-assigned.</Alert>}
      {error && <Alert type="error">{error}</Alert>}
      <form onSubmit={handleSubmit}>
        <FormGrid>
          <FormField label="Company name" required>
            <Input value={form.co_name} onChange={e => set('co_name', e.target.value)} placeholder="e.g. Geoteknik Maju Sdn Bhd" required />
          </FormField>
          <FormField label="SSM registration no." required>
            <Input value={form.ssm_no} onChange={e => set('ssm_no', e.target.value)} placeholder="e.g. 1234567-K" required />
          </FormField>
          <FormField label="Company address" required span>
            <Textarea value={form.co_address} onChange={e => set('co_address', e.target.value)} placeholder="Full registered address" required />
          </FormField>
        </FormGrid>
        <Divider />
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Contact person</div>
        <FormGrid cols={3}>
          <FormField label="Name" required>
            <Input value={form.contact_name} onChange={e => set('contact_name', e.target.value)} placeholder="Contact person name" required />
          </FormField>
          <FormField label="Tel no." required>
            <Input value={form.contact_tel} onChange={e => set('contact_tel', e.target.value)} placeholder="e.g. 012-3456789" required />
          </FormField>
          <FormField label="Email" required>
            <Input type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} placeholder="contact@company.com.my" required />
          </FormField>
        </FormGrid>
        <Divider />
        <FormField label="Auto-assigned unique ID">
          <UIDPreview value="SICO-XXXX  (assigned on save)" />
        </FormField>
        <div style={{ marginTop: 18 }}>
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Register Sico firm'}</Btn>
        </div>
      </form>
    </Card>
  )
}
