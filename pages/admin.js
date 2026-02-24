import { useEffect, useState } from 'react'
import { getUser } from '../lib/auth'
import { useRouter } from 'next/router'
import axios from '../lib/axios'
import DashboardLayout from '../pages/DashboardLayout'
import Link from 'next/link'
import { HiOutlineCube, HiOutlineTag, HiOutlinePlus, HiOutlinePencilAlt, HiOutlineChevronRight, HiOutlineInformationCircle } from 'react-icons/hi'

export default function AdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [counts, setCounts] = useState({ products: 0, categories: 0 })

  useEffect(() => {
    getUser()
      .then(res => {
        const role = res.data.role.name
        if (role === 'Admin' || role === 'Super Admin') {
          setUser(res.data)
          fetchAdminStats()
        } else {
          router.push('/login')
        }
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false))
  }, [])

  const fetchAdminStats = async () => {
    try {
      const res = await axios.get('admin-counts')
      setCounts(res.data)
    } catch (err) {
      console.error('Սխալ տվյալները բեռնելիս:', err)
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
      <div className="admin-wrapper animate-in">
        {/* BREADCRUMB NAVIGATION */}
        <div className="top-nav-info">
          <div className="breadcrumb">
            <HiOutlineChevronRight size={12} /> <strong>Ադմինիստրատորի վահանակ</strong>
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

        {/* HERO SECTION - Նույն ոճով ինչ Super Admin-ը */}
        <section className="hero-banner">
          <div className="hero-content">
            <h1>Բարի գալուստ, {user?.name}</h1>
            <p>Այստեղ դուք կարող եք կառավարել ապրանքների տեսականին և կատեգորիաները:</p>
          </div>
        </section>

        <div className="main-grid">
          <div className="content-column">
            {/* STATS AREA */}
            <div className="stats-header">Ընդհանուր վիճակագրություն</div>
            <div className="admin-stats-grid">
              <div className="stat-card">
                <div className="stat-icon-box blue-theme">
                  <HiOutlineCube size={28} />
                </div>
                <div className="stat-info">
                  <span className="label">Ապրանքներ</span>
                  <h2 className="number">
                    {counts.products} <small>հատ</small>
                  </h2>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon-box purple-theme">
                  <HiOutlineTag size={28} />
                </div>
                <div className="stat-info">
                  <span className="label">Կատեգորիաներ</span>
                  <h2 className="number">
                    {counts.categories} <small>հատ</small>
                  </h2>
                </div>
              </div>
            </div>

            {/* ACTION GRID */}
            <div className="section-title">Արագ գործողություններ</div>
            <div className="action-grid">
              <div className="action-card-pro" onClick={() => router.push('/categories')}>
                <div className="icon-wrapper bg-purple">
                  <HiOutlinePlus size={24} />
                </div>
                <div className="text-content">
                  <h3>Ստեղծել Կատեգորիա</h3>
                  <p>Ավելացրեք նոր բաժիններ ապրանքների համար</p>
                </div>
                <div className="arrow-icon">
                  <HiOutlineChevronRight />
                </div>
              </div>

              <div className="action-card-pro" onClick={() => router.push('/products')}>
                <div className="icon-wrapper bg-blue">
                  <HiOutlinePencilAlt size={24} />
                </div>
                <div className="text-content">
                  <h3>Կառավարել Ապրանքները</h3>
                  <p>Խմբագրեք առկա ապրանքների տվյալները</p>
                </div>
                <div className="arrow-icon">
                  <HiOutlineChevronRight />
                </div>
              </div>
            </div>
          </div>

          <div className="side-column">
            <div className="info-card-pro">
              <div className="info-header">
                <HiOutlineInformationCircle size={24} />
                <h3>Իրավունքներ</h3>
              </div>
              <p>
                Որպես <strong>Ադմին</strong>, դուք ունեք լիարժեք հասանելիություն կատալոգի փոփոխմանը:
              </p>
              <div className="info-divider"></div>
              <p className="note">Օգտատերերի բազան և ֆինանսական հաշվետվությունները հասանելի են միայն Super Admin-ին:</p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .admin-wrapper {
          padding: 10px 20px 40px;
        }

        .top-nav-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: #64748b;
        }

        .hero-banner {
          background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
          padding: 40px;
          border-radius: 20px;
          color: white;
          margin-bottom: 30px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .hero-content h1 {
          font-size: 28px;
          margin-bottom: 10px;
          font-weight: 700;
        }

        .main-grid {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 30px;
        }

        .stats-header,
        .section-title {
          font-size: 18px;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 20px;
        }

        .admin-stats-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          background: white;
          padding: 25px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
          transition: 0.3s;
        }

        .stat-card:hover {
          transform: translateY(-3px);
        }

        .stat-icon-box {
          width: 60px;
          height: 60px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .blue-theme {
          background: #e0f2fe;
          color: #00d2ff;
        }
        .purple-theme {
          background: #f3e8ff;
          color: #a855f7;
        }

        .stat-info .label {
          font-size: 14px;
          color: #64748b;
        }
        .stat-info .number {
          font-size: 24px;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
        }
        .stat-info small {
          font-size: 14px;
          font-weight: 400;
          color: #94a3b8;
        }

        .action-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 15px;
        }

        .action-card-pro {
          background: white;
          padding: 20px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          gap: 20px;
          cursor: pointer;
          transition: 0.2s;
          border: 1px solid #f1f5f9;
        }

        .action-card-pro:hover {
          background: #f8fafc;
          border-color: #e2e8f0;
        }

        .icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .bg-purple {
          background: #a855f7;
        }
        .bg-blue {
          background: #00d2ff;
        }

        .text-content {
          flex: 1;
        }
        .text-content h3 {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .text-content p {
          font-size: 13px;
          color: #64748b;
          margin: 0;
        }

        .arrow-icon {
          color: #cbd5e1;
        }

        .info-card-pro {
          background: #fdfdfd;
          border: 1px dashed #e2e8f0;
          padding: 25px;
          border-radius: 20px;
        }

        .info-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 15px;
          color: #fab005;
        }

        .info-header h3 {
          font-size: 17px;
          font-weight: 600;
          color: #1e293b;
          margin: 0;
        }

        .info-card-pro p {
          font-size: 14px;
          color: #475569;
          line-height: 1.6;
        }
        .info-divider {
          height: 1px;
          background: #f1f5f9;
          margin: 15px 0;
        }
        .note {
          font-style: italic;
          color: #94a3b8 !important;
        }

        .animate-in {
          animation: fadeIn 0.5s ease-out;
        }

        .action-group {
          display: flex;
          align-items: center;
          gap: 20px;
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
        .user-pill:hover {
          background: #f8fafc; /* Մի փոքր մոխրագույն երանգ */
          border-color: #0ea5e9; /* Եզրագիծը դառնում է կապույտ */
          transform: translateY(-2px); /* Մի փոքր բարձրանում է վերև */
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.15); /* Կապույտ շողք */
        }

        .user-info-text {
          display: flex;
          flex-direction: column;
          text-align: right;
        }
        .user-name {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          text-decoration: none;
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

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 968px) {
          .main-grid {
            grid-template-columns: 1fr;
          }
          .admin-stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </DashboardLayout>
  )
}
