import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import axios from '../lib/axios'
import DashboardLayout from './DashboardLayout'
import { getUser } from '../lib/auth'
import { HiBell, HiOutlineCheckCircle, HiOutlineMailOpen } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function NotificationsPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchNotifications = async (currentUser) => {
    try {
      const res = await axios.get('/notifications')
      const dbNotifications = res.data.notifications || []
      const saved = localStorage.getItem('activeDelivery')

      const activeUser = currentUser || user

      if (saved && activeUser && activeUser.id) {
        const delivery = JSON.parse(saved)
        const now = Date.now()
        const fiveMinutes = 5 * 60 * 1000

        if (!delivery.userId || String(delivery.userId) !== String(activeUser.id)) {
          setNotifications(dbNotifications)
          return
        }

        const isTimeUp = now - delivery.startTime >= fiveMinutes

        if (isTimeUp && !delivery.isRead) {
          const virtualNotif = {
            id: 'delivery-' + delivery.startTime,
            data: { message: `🎉 Ձեր պատվիրած "${delivery.title}"-ը հաջողությամբ տեղ հասավ:` },
            created_at: new Date(delivery.startTime + fiveMinutes).toISOString(),
            read_at: null,
            isVirtual: true,
          }
          setNotifications([virtualNotif, ...dbNotifications])
        } else {
          setNotifications(dbNotifications)
        }
      } else {
        setNotifications(dbNotifications)
      }
    } catch (err) {
      console.error('Error fetching notifications:', err)
    }
  }

  useEffect(() => {
    const initPage = async () => {
      try {
        setLoading(true)
        const userData = await getUser()

        if (!userData || !userData.data) {
          router.push('/login')
          return
        }

        const loggedInUser = userData.data
        setUser(loggedInUser)

        await fetchNotifications(loggedInUser)
      } catch (err) {
        if (err.response?.status === 401) router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    if (router.isReady) initPage()
  }, [router.isReady])

  const handleMarkAsRead = async (id, isVirtual) => {
    try {
      if (isVirtual) {
        const saved = localStorage.getItem('activeDelivery')
        if (saved) {
          const delivery = JSON.parse(saved)
          localStorage.setItem('activeDelivery', JSON.stringify({ ...delivery, isRead: true }))
        }
        setNotifications(notifications.map(n => (n.id === id ? { ...n, read_at: new Date() } : n)))
        window.dispatchEvent(new Event('storage'))
      } else {
        await axios.post(`/notifications/${id}/read`)
        setNotifications(notifications.map(n => (n.id === id ? { ...n, read_at: new Date() } : n)))
      }
      toast.success('Կարդացված է')
    } catch (err) {
      console.error(err)
      toast.error('Սխալ տեղի ունեցավ')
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

  return (
    <DashboardLayout user={user}>
      <div className="full-page-wrapper">
        <div className="form-card animate-in">
          <header className="page-header">
            <div className="header-text">
              <h1>
                <HiBell className="icon-glow" /> Ծանուցումներ
              </h1>
              <p>Ձեր հաշվի վերջին գործողությունները</p>
            </div>
          </header>

          <div className="notifications-list">
            {notifications.length === 0 ? (
              <div className="empty-state">
                <HiOutlineMailOpen size={60} className="empty-icon" />
                <p>Դուք դեռ նոր ծանուցումներ չունեք</p>
              </div>
            ) : (
              notifications.map(n => (
                <div key={n.id} className={`notification-item ${n.read_at ? 'read' : 'unread'} ${n.isVirtual ? 'delivery-notif' : ''}`}>
                  <div className="notification-content">
                    <p className="message">{n.data?.message || 'Նոր ծանուցում'}</p>
                    <span className="time">{new Date(n.created_at).toLocaleString('hy-AM')}</span>
                  </div>

                  {!n.read_at && (
                    <button onClick={() => handleMarkAsRead(n.id, n.isVirtual)} className="action-btn" title="Կարդացված">
                      <HiOutlineCheckCircle size={24} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .full-page-wrapper {
          background:
            radial-gradient(circle at 0% 0%, rgba(0, 210, 255, 0.08) 0%, transparent 60%),
            radial-gradient(circle at 100% 100%, rgba(79, 70, 229, 0.1) 0%, transparent 40%), #111427;
          min-height: 100vh;
          padding: 40px 20px;
          display: flex;
          justify-content: center;
          color: #fff;
        }

        .form-card {
          background: rgba(17, 24, 39, 0.8);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 24px;
          width: 100%;
          max-width: 800px;
          padding: 40px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .animate-in {
          animation: fadeIn 0.6s ease-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .page-header {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 35px;
          padding-bottom: 25px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .back-link {
          color: #94a3b8;
          transition: 0.3s;
          background: rgba(255, 255, 255, 0.05);
          padding: 8px;
          border-radius: 12px;
          display: flex;
        }
        .back-link:hover {
          color: #fff;
          background: rgba(0, 210, 255, 0.2);
        }

        .icon-glow {
          color: #00d2ff;
          margin-right: 10px;
          filter: drop-shadow(0 0 8px rgba(0, 210, 255, 0.4));
        }

        h1 {
          font-size: 28px;
          font-weight: 800;
          color: #fff;
          margin: 0;
          display: flex;
          align-items: center;
        }
        p {
          font-size: 15px;
          color: #94a3b8;
          margin: 5px 0 0 0;
        }

        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .notification-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          transition: 0.3s;
        }

        .notification-item:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(0, 210, 255, 0.2);
          transform: translateX(5px);
        }

        .unread {
          border-left: 4px solid #00d2ff;
          background: rgba(0, 210, 255, 0.05);
        }

        .read {
          opacity: 0.5;
          filter: grayscale(0.5);
        }

        .message {
          margin: 0;
          font-size: 16px;
          font-weight: 500;
          color: #e2e8f0;
        }
        .time {
          font-size: 12px;
          color: #64748b;
          margin-top: 5px;
          display: block;
        }

        .action-btn {
          background: rgba(0, 210, 255, 0.1);
          border: none;
          color: #00d2ff;
          cursor: pointer;
          padding: 10px;
          border-radius: 12px;
          transition: 0.3s;
          display: flex;
        }

        .action-btn:hover {
          background: #00d2ff;
          color: #fff;
          box-shadow: 0 0 15px rgba(0, 210, 255, 0.4);
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #64748b;
          border: 2px dashed rgba(255, 255, 255, 0.05);
          border-radius: 20px;
        }
        .empty-icon {
          color: #00d2ff;
          opacity: 0.3;
          margin-bottom: 15px;
        }

        @media (max-width: 600px) {
          .form-card {
            padding: 20px;
          }
          .notification-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
          }
          .action-btn {
            align-self: flex-end;
          }
        }
      `}</style>
    </DashboardLayout>
  )
}
