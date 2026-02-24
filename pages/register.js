'use client'

import { useState } from 'react'
import { register } from '../lib/auth'
import { useRouter } from 'next/router'
import Link from 'next/link'
import styles from '../app/login.module.css'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async e => {
    e.preventDefault()
    if (password !== passwordConfirm) {
      return toast.error('Գաղտնաբառերը չեն համընկնում')
    }

    setLoading(true)
    try {
      await register(name, email, password, passwordConfirm)
      toast.success('Հաշիվը հաջողությամբ ստեղծվեց')
      router.push('/login')
    } catch (err) {
      toast.error('Գրանցման սխալ։ Ստուգեք տվյալները։')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.homeContainer}>
      {/* Background Effects */}
      <div className={`${styles.orb} ${styles.orb1}`}></div>
      <div className={`${styles.orb} ${styles.orb2}`}></div>
      <div className={styles.gridOverlay}></div>

      <main className={styles.content}>
        <div className={styles.glassCard}>
          <div className={styles.header}>
            <h1 className={styles.title}>Գրանցում</h1>
            <p className={styles.subtitle}>Ստեղծեք ձեր ShopAdmin հաշիվը</p>
          </div>

          <form onSubmit={handleRegister}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Անուն</label>
              <input type="text" className={styles.input} placeholder="Ձեր անունը" value={name} onChange={e => setName(e.target.value)} required />
            </div>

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

            <div className={styles.formGroup}>
              <label className={styles.label}>Հաստատել Գաղտնաբառը</label>
              <input
                type="password"
                className={styles.input}
                placeholder="••••••••"
                value={passwordConfirm}
                onChange={e => setPasswordConfirm(e.target.value)}
                required
              />
            </div>

            <button type="submit" className={styles.primaryBtn} disabled={loading}>
              {loading ? <div className={styles.spinner}></div> : 'Գրանցվել'}
            </button>

            <p className={styles.footerText}>
              Արդեն ունե՞ք հաշիվ:{' '}
              <Link href="/login" className={styles.shimmerLink}>
                Մուտք գործել
              </Link>
            </p>
            <p className={styles.footerText} style={{ marginTop: '10px', fontSize: '0.8rem', opacity: 0.8 }}>
              Կամ։{' '}
              <Link href="/user" className={styles.shimmerLink}>
                շարունակել որպես հյուր
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  )
}
