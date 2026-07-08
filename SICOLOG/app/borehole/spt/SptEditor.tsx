'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Card, Btn, Alert, UID } from '@/components/ui'
import type { BhSpt } from '@/lib/types'

interface Row {
  id?: string
  depth_m: number
  seating_drive: number | null
  n1: number | null
  n2: number | null
  n3: number | null
  soil_description: string
}

function nValue(row: Row) {
  return (row.n2 ?? 0) + (row.n3 ?? 0)
}

function nColor(n: number) {
  if (n < 10) return '#60a5fa'
  if (n < 30) return '#4ade80'
  if (n < 50) return '#fbbf24'
  return '#f87171'
}

const DEFAULT_ROW = (): Row => ({
  depth_m: 0, seating_drive: null, n1: null, n2: null, n3: null, soil_description: '',
})

export default function SptEditor({ bhId, bhCode, existingRows }: {
  bhId: string; bhCode: string; existingRows: BhSpt[]
}) {
  const supabase = createClient()
  const [rows, setRows] = useState<Row[]>(
    existingRows.length > 0
      ? existingRows.map(r => ({
          id: r.id,
          depth_m: r.depth_m,
          seating_drive: r.seating_drive ?? null,
          n1: r.n1 ?? null,
          n2: r.n2 ?? null,
          n3: r.n3 ?? null,
          soil_description: r.soil_description ?? '',
        }))
      : [{ ...DEFAULT_ROW(), depth_m: 1.5 }]
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function updateRow(i: number, key: keyof Row, val: string) {
    setRows(rows => {
      const copy = [...rows]
      if (key === 'soil_description') {
        copy[i] = { ...copy[i], [key]: val }
      } else {
        copy[i] = { ...copy[i], [key]: val === '' ? null : parseFloat(val) }
      }
      return copy
    })
  }

  function addRow() {
    const lastDepth = rows[rows.length - 1]?.depth_m ?? 0
    setRows(r => [...r, { ...DEFAULT_ROW(), depth_m: Math.round((lastDepth + 1.5) * 10) / 10 }])
  }

  function removeRow(i: number) {
    setRows(r => r.filter((_, idx) => idx !== i))
  }

  async function save() {
    setSaving(true); setError(''); setSaved(false)
    // Upsert all rows
    const toUpsert = rows.map(r => ({
      ...(r.id ? { id: r.id } : {}),
      bh_id: bhId,
      depth_m: r.depth_m,
      seating_drive: r.seating_drive,
      n1: r.n1,
      n2: r.n2,
      n3: r.n3,
      soil_description: r.soil_description || null,
    }))
    const { error } = await supabase.from('bh_spt').upsert(toUpsert, { onConflict: 'id' })
    setSaving(false)
    if (error) setError(error.message)
    else setSaved(true)
  }

  return (
    <Card title={<>SPT data — <UID value={bhCode} /></>}
      action={<Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save SPT data'}</Btn>}>
      {saved && <Alert type="success">SPT data saved successfully.</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontFamily: "'Courier New', monospace" }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border2)' }}>
              {['Depth (m)', 'Seating (blows)', 'N1', 'N2', 'N3', 'N value', 'Soil description', ''].map(h => (
                <th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text3)', fontFamily: 'system-ui' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const nv = nValue(row)
              return (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '6px 8px' }}>
                    <input type="number" step={0.1} value={row.depth_m} onChange={e => updateRow(i, 'depth_m', e.target.value)}
                      style={inputStyle} />
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <input type="number" value={row.seating_drive ?? ''} onChange={e => updateRow(i, 'seating_drive', e.target.value)}
                      style={inputStyle} />
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <input type="number" value={row.n1 ?? ''} onChange={e => updateRow(i, 'n1', e.target.value)}
                      style={inputStyle} />
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <input type="number" value={row.n2 ?? ''} onChange={e => updateRow(i, 'n2', e.target.value)}
                      style={inputStyle} />
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <input type="number" value={row.n3 ?? ''} onChange={e => updateRow(i, 'n3', e.target.value)}
                      style={inputStyle} />
                  </td>
                  <td style={{ padding: '6px 14px', fontWeight: 700, color: nColor(nv), minWidth: 50 }}>
                    {nv > 0 ? nv : '—'}
                  </td>
                  <td style={{ padding: '6px 8px', minWidth: 200 }}>
                    <input type="text" value={row.soil_description} onChange={e => updateRow(i, 'soil_description', e.target.value)}
                      placeholder="Soil description…"
                      style={{ ...inputStyle, width: '100%', minWidth: 200, fontFamily: 'system-ui', fontSize: 12 }} />
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <button onClick={() => removeRow(i)}
                      style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 14 }}>✕</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 12 }}>
        <Btn variant="secondary" onClick={addRow}>+ Add row</Btn>
      </div>
    </Card>
  )
}

const inputStyle: React.CSSProperties = {
  background: 'var(--bg3)',
  border: '1px solid var(--border)',
  borderRadius: 4,
  padding: '5px 8px',
  color: 'var(--text)',
  width: 70,
  outline: 'none',
  fontFamily: "'Courier New', monospace",
  fontSize: 13,
}
