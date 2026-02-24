import { useEffect, useState } from 'react'
import { getUser } from '../lib/auth'
import axios from '../lib/axios'
import { useRouter } from 'next/router'
import DashboardLayout from '../pages/DashboardLayout'
import Link from 'next/link'
import {
  HiOutlineShieldCheck,
  HiOutlineCube,
  HiOutlineUsers,
  HiOutlineTrendingUp,
  HiOutlineLightningBolt,
  HiOutlineBell,
  HiOutlinePlus,
  HiOutlineChevronRight,
} from 'react-icons/hi'

export default function SuperAdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [activities, setActivities] = useState([])
  const [chartData, setChartData] = useState([])
  const [loadingStats, setLoadingStats] = useState(true)
  const [stats, setStats] = useState({
    products: 0,
    users: 0,
    sales: 0,
    uptime: '0%',
  })

  const getLabels = () => {
    const days = ['Կիր', 'Երկ', 'Երք', 'Չոր', 'Հնգ', 'Ուրբ', 'Շաբ']
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      return days[d.getDay()]
    })
  }

  const labels = getLabels()

  useEffect(() => {
    getUser()
      .then(res => {
        const role = res.data.role.name
        if (role === 'Admin' || role === 'Super Admin') {
          setUser(res.data)
          fetchDashboardData()
        } else {
          router.push('/login')
        }
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false))
  }, [])

  const fetchDashboardData = async () => {
    setLoadingStats(true)
    try {
      const [statsRes, activityRes, chartRes] = await Promise.all([axios.get('stats'), axios.get('activities'), axios.get('chart-stats')])
      console.log("Stats Data:", statsRes.data);
      setStats(statsRes.data)
      setActivities(activityRes.data)
      setChartData(chartRes.data)
    } catch (err) {
      console.error('Տվյալների բեռնման սխալ', err)
    } finally {
      setLoadingStats(false)
    }
  }

  if (loading)
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <style jsx>{`
          .loading-screen {
            height: 100vh;
            background: white;
            display: flex;
            justify-content: center;
            align-items: center;
          }
          .loader {
            width: 50px;
            height: 50px;
            border: 5px solid rgba(0, 210, 255, 0.1);
            border-top-color: #00d2ff;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    )

  if (!user) return null

  return (
    <DashboardLayout user={user}>
      <div className="super-admin-wrapper animate-in">
        {/* TOP BAR / NAVIGATION BREADCRUMB */}
        <div className="top-nav-info">
          <div className="breadcrumb">
            <HiOutlineChevronRight size={12} /> <strong>Սուպեր Ադմինիստրատորի վահանակ</strong>
          </div>
          <Link href="/profile" style={{ textDecoration: 'none' }}>
            <div className="action-group">
              <div className="user-pill">
                <div className="user-info-text">
                  <span className="user-name">{user.name}</span>
                  <span className="user-role">{user.role.name}</span>
                </div>
                <div className="user-avatar-small">{user.name[0]}</div>
              </div>
            </div>
          </Link>
        </div>

        {/* HERO SECTION */}
        <section className="hero-banner">
          <div className="hero-content">
            <h1>Համակարգի Վերահսկում</h1>
            <p>Բարև, {user.name}։ Ահա հարթակի հիմնական ցուցանիշները և վերջին թարմացումները։</p>
          </div>
        </section>

        {/* STATS AREA */}
        <div className="main-grid">
          <div className="stats-column">
            <div className="stats-header">Հիմնական ցուցանիշներ</div>
            <div className="stats-container">
              {[
                { label: 'Ապրանքներ', count: stats.products, icon: <HiOutlineCube />, color: '#00d2ff' },
                { label: 'Օգտատերեր', count: stats.users, icon: <HiOutlineUsers />, color: '#a855f7' },
                { label: 'Շրջանառություն', count: `$${stats.sales}`, icon: <HiOutlineTrendingUp />, color: '#22c55e' },
                { label: 'Կայունություն', count: stats.uptime, icon: <HiOutlineLightningBolt />, color: '#eab308' },
              ].map((s, i) => (
                <div className="stat-box" key={i}>
                  <div className="stat-icon" style={{ color: s.color, backgroundColor: `${s.color}15` }}>
                    {s.icon}
                  </div>
                  <div className="stat-data">
                    <span className="stat-label">{s.label}</span>
                    <h2 className="stat-number">{loadingStats ? '...' : s.count}</h2>
                  </div>
                </div>
              ))}
            </div>

            <div className="chart-card-pro">
              <div className="card-top">
                <h3>Ավելացրած Ապրանքների Դինամիկա</h3>
                <p>Վերջին 7 օր</p>
              </div>
              <div className="pro-chart-area">
                <div className="y-axis">
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>
                <div className="bars-wrapper">
                  {chartData.map((count, i) => {
                    const currentCount = Number(count)
                    const heightPercentage = Math.min((currentCount / 100) * 100, 100)

                    return (
                      <div key={i} className="bar-group">
                        <div className="bar-fill" style={{ height: `${heightPercentage}%` }}>
                          <div className="bar-tooltip">{currentCount} հատ</div>
                        </div>
                        <span className="bar-label">{labels[i]}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="side-column">
            <div className="action-card">
              <h3>Արագ Գործողություններ</h3>
              <div className="btn-list">
                <button className="secondary-btn" onClick={() => router.push('/users')}>
                  Օգտատերերի ցուցակ
                </button>
                <button className="secondary-btn" onClick={() => router.push('/products')}>
                  Ապրանքների կառավարում
                </button>
                <button className="secondary-btn" onClick={() => router.push('/add-product')}>
                  Ավելացնել Ապրանք
                </button>
              </div>
            </div>

            <div className="activity-card-pro">
              <h3>Վերջին Իրադարձություններ</h3>
              <div className="activity-timeline">
                {activities.length > 0 ? (
                  activities.map((act, i) => (
                    <div key={i} className="timeline-item">
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <p>
                          <strong>{act.user_name}</strong> {act.action_text}
                        </p>
                        <span>{act.created_at_human}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="empty-state">Գործողություններ չկան</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .super-admin-wrapper {
          padding: 20px 40px;
          max-width: 100%;
          margin: 0;
          color: #1e293b;
          background: #f8fafc;
        }

        /* Top Nav */
        .top-nav-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }
        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #64748b;
        }
        .action-group {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .user-info-text {
          display: flex;
          flex-direction: column;
          text-align: right;
        }

        :global(a) {
          text-decoration: none !important;
        }

        .user-pill {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #ffffff;
          padding: 6px 6px 6px 15px;
          border-radius: 50px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          transition: all 0.3s ease; /* Սահուն անցման համար */
          cursor: pointer;
        }

        /* Hover էֆեկտը */
        .user-pill:hover {
          background: #f8fafc; /* Մի փոքր մոխրագույն երանգ */
          border-color: #0ea5e9; /* Եզրագիծը դառնում է կապույտ */
          transform: translateY(-2px); /* Մի փոքր բարձրանում է վերև */
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.15); /* Կապույտ շողք */
        }

        .user-name {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          text-decoration: none; /* Ապահովության համար */
        }

        .user-role {
          font-size: 11px;
          color: #0ea5e9;
        }
        .user-avatar-small {
          width: 32px;
          height: 32px;
          background: #0ea5e9;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #fff;
        }

        /* Hero */
        .hero-banner {
          background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%);
          padding: 40px;
          border-radius: 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
          color: #ffffff;
          box-shadow: 0 10px 25px rgba(37, 99, 235, 0.2);
        }
        .hero-content h1 {
          font-size: 32px;
          margin: 0;
          font-weight: 800;
        }
        .hero-content p {
          color: rgba(255, 255, 255, 0.8);
          margin: 10px 0 0 0;
          font-size: 16px;
        }
        .primary-cta {
          background: #ffffff;
          color: #2563eb;
          border: none;
          padding: 14px 24px;
          border-radius: 16px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: 0.3s;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        .primary-cta:hover {
          transform: scale(1.05);
          box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
        }

        /* Main Grid */
        .main-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 30px;
        }

        /* Stats */
        .stats-header {
          font-weight: 700;
          margin-bottom: 15px;
          color: #64748b;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .stats-container {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }
        .stat-box {
          background: #ffffff;
          padding: 25px;
          border-radius: 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
          transition: 0.3s;
        }
        .stat-box:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }
        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
        }
        .stat-number {
          font-size: 28px;
          margin: 0;
          font-weight: 800;
          color: #0f172a;
        }
        .stat-label {
          font-size: 14px;
          color: #64748b;
        }

        /* Chart Pro */
        .chart-card-pro {
          background: #ffffff;
          border-radius: 24px;
          padding: 30px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .card-top h3 {
          color: #0f172a;
          margin: 0;
        }
        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }
        .pro-chart-area {
          display: flex;
          gap: 20px;
          height: 200px;
          position: relative;
        }
        .y-axis {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: #94a3b8;
          font-size: 11px;
          font-weight: bold;
        }
        .bars-wrapper {
          flex: 1;
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          padding-bottom: 10px;
          border-bottom: 1px solid #e2e8f0;
        }
        .bar-fill {
          width: 35px;
          background: #38bdf8;
          border-radius: 8px 8px 2px 2px;
          position: relative;
          transition: 0.5s;
          cursor: pointer;
        }
        .bar-fill:hover {
          background: #2563eb;
        }
        .bar-tooltip {
          position: absolute;
          top: -30px;
          left: 50%;
          transform: translateX(-50%);
          background: #1e293b;
          color: #fff;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: bold;
          opacity: 0;
          transition: 0.3s;
        }
        .bar-fill:hover .bar-tooltip {
          opacity: 1;
          top: -35px;
        }

        /* Side Column Cards */
        .action-card,
        .activity-card-pro {
          background: #ffffff;
          padding: 30px;
          border-radius: 24px;
          margin-bottom: 30px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .action-card h3,
        .activity-card-pro h3 {
          color: #0f172a;
          margin-top: 0;
        }
        .btn-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .secondary-btn {
          background: #f1f5f9;
          color: #1e293b;
          border: none;
          padding: 14px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
          text-align: left;
        }
        .secondary-btn:hover {
          background: #e2e8f0;
          padding-left: 20px;
        }
        .outline-btn {
          background: transparent;
          border: 1px solid #e2e8f0;
          color: #64748b;
          padding: 14px;
          border-radius: 12px;
          cursor: pointer;
          transition: 0.3s;
        }
        .outline-btn:hover {
          border-color: #38bdf8;
          color: #38bdf8;
          background: #f0f9ff;
        }

        /* Activity Timeline */
        .activity-timeline {
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
        }
        .timeline-item {
          display: flex;
          gap: 15px;
          position: relative;
        }
        .timeline-dot {
          width: 10px;
          height: 10px;
          background: #38bdf8;
          border-radius: 50%;
          margin-top: 5px;
          z-index: 2;
        }
        .timeline-content p {
          margin: 0;
          font-size: 14px;
          color: #334155;
        }
        .timeline-content p strong {
          color: #0f172a;
        }
        .timeline-content span {
          font-size: 12px;
          color: #94a3b8;
        }

        .minimal-select {
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          color: #475569;
          padding: 5px 10px;
          border-radius: 8px;
          font-size: 12px;
          outline: none;
        }

        .animate-in {
          animation: pageEnter 0.6s ease-out;
        }
        @keyframes pageEnter {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 1100px) {
          .main-grid {
            grid-template-columns: 1fr;
          }
          .hero-banner {
            flex-direction: column;
            text-align: center;
            gap: 20px;
          }
        }
        .bars-wrapper {
          display: flex;
          align-items: flex-end; /* Կարևոր է՝ սյունակները ներքևից են բարձրանում */
          justify-content: space-around;
          height: 100%; /* Սա պարտադիր է */
          flex: 1;
        }

        .bar-group {
          height: 100%; /* Խումբը պետք է ունենա ամբողջ բարձրությունը */
          display: flex;
          align-items: flex-end;
          width: 35px;
        }

        .bar-fill {
          width: 100%;
          background: #38bdf8;
          border-radius: 8px 8px 2px 2px;
          position: relative;
          transition: height 0.5s ease-in-out; /* Ավելացնում է սահունություն */
        }

        .bar-tooltip {
          white-space: nowrap;
          z-index: 10;
          /* ... */
        }
        .bar-label {
          position: absolute;
          bottom: -25px; /* Սյունակից ներքև */
          font-size: 11px;
          color: #64748b;
          font-weight: 600;
          text-transform: uppercase;
        }

        /* Էֆեկտ սյունակին կպնելիս */
        .bar-group:hover .bar-label {
          color: #2563eb;
        }
        .timeline-content strong {
          color: #2563eb; /* Կապույտ գույն անունների համար */
          font-weight: 700;
        }
      `}</style>
    </DashboardLayout>
  )
}
