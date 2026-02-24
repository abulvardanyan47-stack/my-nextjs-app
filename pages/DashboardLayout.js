import Sidebar from './Sidebar'
import axios from '../lib/axios'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import { useState, useEffect } from 'react'

export default function DashboardLayout({ children, user }) {
  const router = useRouter()
  const [hasVirtualNotif, setHasVirtualNotif] = useState(false);
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/notifications')
      setNotifications(res.data.notifications || [])
      setUnreadCount(res.data.unread_count || 0)
    } catch (err) {
      console.error('Ծանուցումների բեռնման սխալ:', err)
    }
  }

  useEffect(() => {
    if (user) {
      fetchNotifications()
    }
  }, [user])

  useEffect(() => {
  const checkGlobalDelivery = () => {
    const saved = localStorage.getItem('activeDelivery');
    if (saved) {
      const delivery = JSON.parse(saved);
      const now = Date.now();
      const fiveMinutes = 5 * 60 * 1000;

      if (now - delivery.startTime >= fiveMinutes && !delivery.isRead) {
        setHasVirtualNotif(true);
      } else {
        setHasVirtualNotif(false);
      }
    }
  };

  const interval = setInterval(checkGlobalDelivery, 2000);
  checkGlobalDelivery();
  return () => clearInterval(interval);
}, []);

  const handleLogout = async () => {
    console.log('Logout function started...')

    const token = localStorage.getItem('token')

    console.log('Current token:', token)

    try {
      const response = await axios.post('/logout')
      console.log('Server responded:', response.data)
    } catch (err) {
      console.error('Axios logout error:', err.response || err)
    } finally {
      localStorage.removeItem('token')
      toast.success('Դուք դուրս եկաք համակարգից')

      window.location.href = '/login'
    }
  }

  return (
    <div className="dashboard-wrapper">
      <Sidebar user={user} handleLogout={handleLogout} notificationCount={unreadCount} />

      <main className="main-content">{children}</main>

    </div>
  )
}
