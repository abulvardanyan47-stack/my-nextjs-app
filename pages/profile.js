import { useEffect, useState } from 'react'
import { getUser } from '../lib/auth'
import { useRouter } from 'next/router'
import Link from 'next/link'
import DashboardLayout from '../pages/DashboardLayout'
import {
  HiOutlineUserCircle,
  HiOutlineAdjustments,
  HiOutlineTable,
  HiOutlineBookmark,
  HiOutlineIdentification,
  HiOutlineShieldCheck,
  HiOutlineClock,
  HiOutlineHome,
  HiOutlineShoppingBag,
  HiOutlineMail,
  HiOutlineUser,
  HiOutlineCalendar,
  HiOutlineBadgeCheck,
} from 'react-icons/hi'

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const formatDate = dateString => {
    if (!dateString) return 'Տվյալ չկա'
    const date = new Date(dateString)
    return date.toLocaleDateString('hy-AM', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await getUser()
        setUser(data)
      } catch (err) {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [router])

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

  const instagramHandle = user.name ? user.name.toLowerCase().replace(/\s+/g, '_') : 'user'

  return (
    <DashboardLayout user={user}>
      <div className="profile-page-wrapper">
        <div className="ig-profile-container">
          <header className="profile-header">
            <div className="avatar-wrapper">
              <div className="avatar-circle">
                {user.image ? (
                  <img
                    src={`http://localhost:8000/storage/${user.image}`}
                    alt={user.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      borderRadius: '50%',
                    }}
                  />
                ) : (
                  <HiOutlineUserCircle size={120} color="#f8fafc" />
                )}
              </div>
            </div>

            <div className="profile-bio">
              <div className="stats-row">
                <span className="stat-item">
                  <strong>{user.id || 0}</strong> ID
                </span>
              </div>

              <div className="bio-text">
                <span className="full-name">
                  {user.name} {user.last_name || ''}
                </span>

                <p className="bio-item">
                  <HiOutlineBadgeCheck className="bio-icon" />
                  <span>
                    Կարգավիճակը՝ <span className="role-highlight">{user.role?.name || 'Օգտատեր'}</span>
                  </span>
                </p>

                <p className="bio-item">
                  <HiOutlineMail className="bio-icon" />
                  <span>{user.email}</span>
                </p>

                <p className="bio-item">
                  <HiOutlineCalendar className="bio-icon" />
                  <span>Միացել է՝ {new Date(user.created_at).toLocaleDateString()}</span>
                </p>
              </div>
            </div>
          </header>

          <div className="highlights-section">
            <Link href="/user" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="highlight-item">
                <div className="h-circle">
                  <HiOutlineHome size={30} color="#f8fafc" />
                </div>
                <span>Գլխավոր</span>
              </div>
            </Link>

            <Link href="/my-products" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="highlight-item">
                <div className="h-circle">
                  <HiOutlineShoppingBag size={30} color="#f8fafc" />
                </div>
                <span>Իմ Ապրանքներ</span>
              </div>
            </Link>

            <Link href="/profileedit" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="highlight-item">
                <div className="h-circle">
                  <HiOutlineAdjustments size={30} color="#f8fafc" />
                </div>
                <span>Կարգավորում</span>
              </div>
            </Link>
          </div>

          <div className="profile-tabs">
            <div className="tab active">
              <HiOutlineTable /> ՏՎՅԱԼՆԵՐ
            </div>
          </div>

          <div className="info-grid">
            <div className="grid-card">
              <div className="card-label">Օգտանուն</div>
              <div className="card-value">{user.name}</div>
              <div className="card-overlay">
                <span>
                  <HiOutlineUser size={24} />
                </span>
              </div>
            </div>

            <div className="grid-card">
              <div className="card-label">Էլ. Հասցե</div>
              <div className="card-value-small">{user.email}</div>
              <div className="card-overlay">
                <HiOutlineMail size={24} />
              </div>
            </div>

            <div className="grid-card">
              <div className="card-label">Դերը</div>
              <div className="card-value">{user.role?.name || 'User'}</div>
              <div className="card-overlay">
                <HiOutlineBadgeCheck size={24} />
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          .profile-page-wrapper {
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 40px 20px;
            min-height: calc(100vh - 100px);
            background:
              radial-gradient(circle at 0% 0%, rgba(0, 210, 255, 0.08) 0%, transparent 60%),
              radial-gradient(circle at 100% 100%, rgba(79, 70, 229, 0.1) 0%, transparent 40%), #111427;
          }
          .ig-profile-container {
            max-width: 935px;
            margin: 0 auto;
            padding: 30px 20px;
            background: #020617; /* Dark BG */
            color: #f8fafc;
            min-height: 100vh;
          }

          .profile-header {
            display: flex;
            align-items: flex-start;
            gap: 30px;
            margin-bottom: 44px;
          }

          .avatar-wrapper {
            flex: 1;
            display: flex;
            justify-content: center;
          }

          .avatar-circle {
            width: 150px;
            height: 150px;
            border-radius: 50%;
            border: 2px solid #1e293b;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #0f172a;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
          }

          .profile-bio {
            flex: 2;
          }
          .top-row {
            display: flex;
            align-items: center;
            gap: 20px;
            margin-bottom: 20px;
          }

          .username {
            font-size: 24px;
            font-weight: 300;
            color: #f8fafc;
            margin: 0;
          }

          .edit-btn {
            background: #1e293b;
            color: #f8fafc;
            padding: 8px 20px;
            border-radius: 8px;
            text-decoration: none;
            font-size: 14px;
            font-weight: 600;
            transition: 0.3s;
          }

          .edit-btn:hover {
            background: #334155;
          }

          .stats-row {
            display: flex;
            gap: 40px;
            margin-bottom: 20px;
          }
          .stat-item {
            color: #94a3b8;
            font-size: 16px;
          }
          .stat-item strong {
            color: #f8fafc;
          }

          .bio-text .full-name {
            display: block;
            font-weight: 600;
            margin-bottom: 12px;
            font-size: 16px;
            color: #f8fafc;
          }

          .bio-item {
            display: flex;
            align-items: center;
            gap: 10px;
            margin: 0 0 8px 0;
            font-size: 14px;
            color: #94a3b8;
          }

          .role-highlight {
            color: #818cf8;
            font-weight: 600;
          }

          :global(.bio-icon) {
            font-size: 18px;
            color: #6366f1; /* Indigo color for icons */
          }

          .highlights-section {
            display: flex;
            gap: 45px;
            margin-bottom: 44px;
            overflow-x: auto;
            padding-bottom: 10px;
          }

          .highlight-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
            cursor: pointer;
            min-width: 80px;
          }
          .highlight-item span {
            font-size: 12px;
            color: #94a3b8;
            font-weight: 500;
          }

          .h-circle {
            width: 77px;
            height: 77px;
            border-radius: 50%;
            border: 1px solid #334155;
            background: #0f172a;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: 0.3s;
          }

          .highlight-item:hover .h-circle {
            border-color: #6366f1;
            transform: scale(1.05);
          }

          .profile-tabs {
            border-top: 1px solid #1e293b;
            display: flex;
            justify-content: center;
            gap: 60px;
          }

          .tab {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 15px 0;
            font-size: 12px;
            font-weight: 600;
            color: #64748b;
            cursor: pointer;
            letter-spacing: 1px;
          }

          .tab.active {
            color: #f8fafc;
            border-top: 1px solid #f8fafc;
            margin-top: -1px;
          }

          .info-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 28px;
            margin-top: 20px;
          }

          .grid-card {
            aspect-ratio: 1 / 1;
            background: #0f172a;
            border: 1px solid #1e293b;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            position: relative;
            cursor: pointer;
            border-radius: 4px;
            transition: 0.3s;
          }

          .grid-card:hover {
            border-color: #334155;
          }

          .card-label {
            font-size: 11px;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .card-value {
            font-size: 16px;
            font-weight: 600;
            color: #f8fafc;
            margin-top: 8px;
          }
          .card-value-small {
            font-size: 12px;
            font-weight: 600;
            color: #f8fafc;
            margin-top: 8px;
          }

          .card-overlay {
            position: absolute;
            inset: 0;
            background: rgba(99, 102, 241, 0.15); /* Light Indigo overlay */
            backdrop-filter: blur(2px);
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            color: #fff;
            transition: 0.3s;
          }

          .grid-card:hover .card-overlay {
            opacity: 1;
          }

          @media (max-width: 768px) {
            .profile-header {
              flex-direction: column;
              align-items: center;
              text-align: center;
            }
            .stats-row {
              justify-content: center;
              gap: 20px;
            }
            .info-grid {
              grid-template-columns: repeat(3, 1fr);
              gap: 10px;
            }
            .highlights-section {
              gap: 20px;
            }
          }
        `}</style>
      </div>
    </DashboardLayout>
  )
}
