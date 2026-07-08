'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import styles from '../auth.module.css'

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match'); return
    }
    setLoading(true); setError('')
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    })
    if (error) { setError(error.message); setLoading(false) }
    else router.push('/auth/login?registered=1')
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <span className={styles.badge}>SI</span>
          <span>SICOLOG</span>
        </div>
        <p className={styles.sub}>Create your account</p>

        <form onSubmit={handleRegister} className={styles.form}>
          <div className={styles.field}>
            <label>Email</label>
            <input type="email" required value={form.email}
              onChange={e => set('email', e.target.value)} placeholder="your@email.com"/>
          </div>
          <div className={styles.field}>
            <label>Password</label>
            <input type="password" required minLength={8} value={form.password}
              onChange={e => set('password', e.target.value)} placeholder="Min. 8 characters"/>
          </div>
          <div className={styles.field}>
            <label>Confirm password</label>
            <input type="password" required value={form.confirmPassword}
              onChange={e => set('confirmPassword', e.target.value)} placeholder="Repeat password"/>
          </div>
          {error && <div className={styles.error}>{error}</div>}
          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className={styles.footer}>
          Already registered? <a href="/auth/login">Sign in</a>
        </p>
      </div>
    </div>
  )
}
