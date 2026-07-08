'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Btn } from '@/components/ui'

export default function AuthActions({ id }: { id: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState<'approve'|'reject'|null>(null)

  async function update(status: 'approved'|'rejected', access_level?: string) {
    setLoading(status === 'approved' ? 'approve' : 'reject')
    await supabase.from('sipro_access_requests').update({
      status,
      access_level: access_level ?? null,
      reviewed_at: new Date().toISOString(),
    }).eq('id', id)
    setLoading(null)
    router.refresh()
  }

  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <Btn
        onClick={() => update('approved', 'view_download')}
        disabled={loading !== null}
        style={{ padding: '5px 12px', fontSize: 12 }}
      >
        {loading === 'approve' ? '…' : 'Approve'}
      </Btn>
      <Btn
        variant="danger"
        onClick={() => update('rejected')}
        disabled={loading !== null}
        style={{ padding: '5px 12px', fontSize: 12 }}
      >
        {loading === 'reject' ? '…' : 'Reject'}
      </Btn>
    </div>
  )
}
