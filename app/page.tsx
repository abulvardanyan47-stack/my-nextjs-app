import styles from './Home.module.css'
import Link from 'next/link'

export default function Home() {
  return (
    <div className={styles.homeContainer}>
      <div className={`${styles.orb} styles.orb1`}></div>
      <div className={`${styles.orb} styles.orb2`}></div>

      <main className={styles.glassCard}>
        <div className={styles.logoContainer}>
          <span className={styles.logoText}>Shop</span>
          <span className={styles.logoBadge}>Admin</span>
        </div>

        <h1>
          Բարի գալուստ <br />
          <span className={styles.shimmerText}>Մեր Հարթակ</span>
        </h1>

        <p style={{ color: '#94a3b8', margin: '20px 0 40px' }}>Կառավարեք ձեր վաճառքները ժամանակակից գործիքներով:</p>

        <div style={{ display: 'flex', gap: '15px' }}>
          <Link href="/login" className={styles.btnPrimary}>
            Մուտք
          </Link>
          <Link href="/register" className={styles.btnSecondary}>
            Գրանցվել
          </Link>
          <Link href="/user" className={styles.btnGuest}>
            Դիտել որպես հյուր
          </Link>
        </div>
      </main>
    </div>
  )
}
