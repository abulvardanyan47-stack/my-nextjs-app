'use client'

import { useState } from 'react'
import { login, getUser } from '../lib/auth'
import { useRouter } from 'next/router'
import Link from 'next/link'
import styles from '../app/login.module.css'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async e => {
  e.preventDefault()
  setLoading(true)
  try {
    const response = await login(email, password)

    if (response.data.token) {
      localStorage.setItem('token', response.data.token)
    }

    const result = await getUser()
    const role = result.data.role?.name

    if (role === 'Super Admin') router.push('/superadmin')
    else if (role === 'Admin') router.push('/admin')
    else router.push('/user')

    toast.success('Բարի գալուստ')
  } catch (err) {
    console.error('Login error details:', err.response?.data)
    toast.error(err.response?.data?.message || 'Մուտքի սխալ։ Ստուգեք տվյալները։')
  } finally {
    setLoading(false)
  }
}

  return (
    <div className={styles.homeContainer}>
      {/* Ֆոնային էֆեկտներ */}
      <div className={`${styles.orb} styles.orb1`}></div>
      <div className={`${styles.orb} styles.orb2`}></div>
      <div className={styles.gridOverlay}></div>

      <main className={styles.content}>
        <div className={styles.glassCard}>
          <div className={styles.header}>
            <h1 className={styles.title}>Բարի գալուստ</h1>
            <p className={styles.subtitle}>Մուտք գործեք ձեր հաշիվ</p>
          </div>

          <form onSubmit={handleLogin} className={styles.form}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Էլ. հասցե</label>
              <input
                type="email"
                className={styles.input}
                placeholder="name@mail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Գաղտնաբառ</label>
              <input
                type="password"
                className={styles.input}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className={styles.primaryBtn} disabled={loading}>
              {loading ? <div className={styles.spinner}></div> : 'Մուտք գործել'}
            </button>

            <p className={styles.footerText}>
              Չունե՞ք հաշիվ։{' '}
              <Link href="/register" className={styles.shimmerLink}>
                Գրանցվել
              </Link>
            </p>
            <p className={styles.footerText} style={{ marginTop: '10px', fontSize: '0.8rem', opacity: 0.8 }}>
              Կամ:{' '}
              <Link href="/user" className={styles.shimmerLink}>
                Շարունակել որպես հյուր
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  )
}
