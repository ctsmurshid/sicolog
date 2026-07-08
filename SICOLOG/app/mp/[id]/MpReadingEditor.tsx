'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Card, Btn, Alert, UID } from '@/components/ui'
import type { MpReading } from '@/lib/types'

interface Row { id?: string; depth_m: number; blows: number; remarks: string }

export default function MpReadingEditor({ mpId, mpCode, existingReadings }: {
  mpId: string; mpCode: string; existingReadings: MpReading[]
}) {
  const supabase = createClient()
  const [rows, setRows] = useState<Row[]>(
    existingReadings.length > 0
      ? existingReadings.map(r => ({ id: r.id, depth_m: r.depth_m, blows: r.blows, remarks: r.remarks ?? '' }))
      : [{ depth_m: 0.3, blows: 0, remarks: '' }]
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function update(i: number, k: keyof Row, v: string) {
    setRows(rows => {
      const copy = [...rows]
      if (k === 'remarks') copy[i] = { ...copy[i], remarks: v }
      else copy[i] = { ...copy[i], [k]: parseFloat(v) || 0 }
      return copy
    })
  }

  function addRow() {
    const last = rows[rows.length - 1]?.depth_m ?? 0
    setRows(r => [...r, { depth_m: Math.round((last + 0.3) * 10) / 10, blows: 0, remarks: '' }])
  }

  async function save() {
    setSaving(true); setError(''); setSaved(false)
    const toUpsert = rows.map(r => ({
      ...(r.id ? { id: r.id } : {}),
      mp_id: mpId,
      depth_m: r.depth_m,
      blows: r.blows,
      remarks: r.remarks || null,
    }))
    const { error } = await supabase.from('mp_readings').upsert(toUpsert, { onConflict: 'id' })
    setSaving(false)
    if (error) setError(error.message)
    else setSaved(true)
  }

  const maxBlows = Math.max(...rows.map(r => r.blows), 1)
  const BAR_MAX_PX = 260

  return (
    <>
      <Card title={<>Depth / blow count — <UID value={mpCode} /></>}
        action={<Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save readings'}</Btn>}>
        {saved && <Alert type="success">Readings saved.</Alert>}
        {error && <Alert type="error">{error}</Alert>}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontFamily: "'Courier New', monospace" }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border2)' }}>
              {['Depth (m)', 'Blows / 300 mm', 'Cumul. (m)', 'Remarks', ''].map(h => (
                <th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text3)', fontFamily: 'system-ui' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '6px 8px' }}>
                  <input type="number" step={0.1} value={row.depth_m} onChange={e => update(i, 'depth_m', e.target.value)} style={inputStyle} />
                </td>
                <td style={{ padding: '6px 8px' }}>
                  <input type="number" min={0} value={row.blows} onChange={e => update(i, 'blows', e.target.value)} style={inputStyle} />
                </td>
                <td style={{ padding: '6px 14px', color: 'var(--text3)' }}>
                  {row.depth_m.toFixed(1)}
                </td>
                <td style={{ padding: '6px 8px' }}>
                  <input type="text" value={row.remarks} onChange={e => update(i, 'remarks', e.target.value)}
                    placeholder="Remarks…"
                    style={{ ...inputStyle, width: 180, fontFamily: 'system-ui', fontSize: 12 }} />
                </td>
                <td>
                  <button onClick={() => setRows(r => r.filter((_, idx) => idx !== i))}
                    style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer' }}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: 12 }}>
          <Btn variant="secondary" onClick={addRow}>+ Add row</Btn>
        </div>
      </Card>

      {rows.length > 0 && (
        <Card title="MP log — blow profile">
          <div style={{ display: 'flex', gap: 20 }}>
            <div style={{ minWidth: 50, paddingTop: 4 }}>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Depth</div>
              {rows.map((r, i) => (
                <div key={i} style={{ height: 28, display: 'flex', alignItems: 'center', fontFamily: 'monospace', fontSize: 12, color: 'var(--text2)' }}>
                  {r.depth_m.toFixed(1)} m
                </div>
              ))}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Blows per 300 mm →</div>
              {rows.map((r, i) => {
                const barW = Math.max((r.blows / maxBlows) * BAR_MAX_PX, 2)
                const color = r.blows < 10 ? 'var(--accent)' : r.blows < 30 ? 'var(--amber)' : 'var(--coral)'
                return (
                  <div key={i} style={{ height: 28, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: barW, height: 12, background: color, borderRadius: 3, transition: 'width 0.3s' }} />
                    <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text2)' }}>{r.blows}</span>
                    {r.remarks && <span style={{ fontSize: 11, color: 'var(--text3)' }}>{r.remarks}</span>}
                  </div>
                )
              })}
            </div>
          </div>
        </Card>
      )}
    </>
  )
}

const inputStyle: React.CSSProperties = {
  background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 4,
  padding: '5px 8px', color: 'var(--text)', width: 80, outline: 'none',
  fontFamily: "'Courier New', monospace", fontSize: 13,
}
