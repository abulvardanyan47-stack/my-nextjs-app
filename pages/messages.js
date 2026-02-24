import { useState, useEffect } from 'react'
import axios from '../lib/axios'
import { getUser } from '../lib/auth'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import DashboardLayout from '../pages/DashboardLayout'
import { HiOutlineMail, HiOutlineUser, HiOutlineCalendar, HiOutlineTrash } from 'react-icons/hi'
import Swal from 'sweetalert2'

export default function MessagesPage() {
  const [user, setUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const initPage = async () => {
      try {
        const userData = await getUser()
        if (!userData || (userData.data.role?.name !== 'Super Admin' && userData.data.role?.name !== 'Admin')) {
          router.push('/user')
          return
        }
        setUser(userData.data)
        fetchMessages()
      } catch (err) {
        router.push('/login')
      }
    }
    initPage()
  }, [])

  const fetchMessages = async () => {
    try {
      const res = await axios.get('admin/messages')
      console.log('SERVER DATA:', res.data)
      setMessages(res.data)
    } catch (err) {
      console.error('ERROR FETCHING:', err.response)
      toast.error('Չհաջողվեց բեռնել նամակները')
    } finally {
      setLoading(false)
    }
  }

  const deleteMessage = async id => {
    const result = await Swal.fire({
      title: 'Ջնջե՞լ մեկնաբանությունը',
      text: 'Այս գործողությունը հնարավոր չէ չեղարկել:',
      icon: 'warning',
      target: document.getElementById('modalid'),
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Այո, ջնջել',
      cancelButtonText: 'Չեղարկել',
      background: '#ffffff',
      borderRadius: '15px',
    })

    if (!result.isConfirmed) return

    try {
      await axios.delete(`admin/messages/${id}`)
      setMessages(messages.filter(m => m.id !== id))
      toast.success('Նամակը ջնջվեց')
    } catch (err) {
      toast.error('Ջնջելիս սխալ տեղի ունեցավ')
    }
  }

  const markAsRead = async (id, isRead) => {
  if (isRead) return;

  setMessages(prev =>
    prev.map(m => m.id === id ? { ...m, is_read: 1 } : m)
  );

  try {
    await axios.post(`admin/messages/${id}/read`);
  } catch (err) {
    console.error("Server error:", err);
    fetchMessages();
  }
};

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
      <div className="messages-container">
        <header className="messages-hero">
          <span className="hero-badge">Կառավարման վահանակ</span>
          <h1>
            <span className="gradient-text">Ստացված</span> Հաղորդագրություններ
          </h1>
          <p className="hero-subtitle">Այստեղ կարող եք տեսնել և կառավարել օգտատերերի կողմից ուղարկված բոլոր հարցումները:</p>
        </header>

        <div className="messages-grid">
          {messages.length === 0 ? (
            <div className="no-messages-card">
              <HiOutlineMail size={40} className="feature-icon" />
              <p>Նամակներ դեռ չկան:</p>
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg.id} className={`message-card ${!msg.is_read ? 'unread' : ''}`} onClick={() => markAsRead(msg.id, msg.is_read)}>
                {!msg.is_read && <div className="unread-dot" />} {/* Կապույտ կետիկը */}
                <div className="card-header">
                  <span className="user-info">
                    <HiOutlineUser className="feature-icon-small" /> {msg.user?.name || 'Անանուն'}
                  </span>
                  <span className="date-info">
                    <HiOutlineCalendar className="feature-icon-small" /> {new Date(msg.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="card-body">
                  <h3 style={{ fontWeight: !msg.is_read ? '800' : '600' }}>{msg.subject}</h3>
                  <p>{msg.message}</p>
                </div>
                <div className="card-footer">
                  <button
                    onClick={e => {
                      e.stopPropagation() // Որպեսզի ջնջելիս նաև "markAsRead" չաշխատի
                      deleteMessage(msg.id)
                    }}
                    className="delete-btn"
                  >
                    <HiOutlineTrash /> Ջնջել
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <style jsx>{`
          .messages-container {
            width: 100%;
            min-height: 100vh;
            padding: 60px 20px;
            background:
              radial-gradient(circle at 0% 0%, rgba(0, 210, 255, 0.08) 0%, transparent 60%),
              radial-gradient(circle at 100% 100%, rgba(79, 70, 229, 0.1) 0%, transparent 40%), #111427;
            font-family: 'Inter', sans-serif;
            color: #e2e8f0;
          }

          .messages-hero {
            text-align: center;
            margin-bottom: 60px;
          }

          .hero-badge {
            display: inline-block;
            background: rgba(79, 70, 229, 0.15);
            color: #818cf8;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 20px;
            border: 1px solid rgba(99, 102, 241, 0.3);
          }

          h1 {
            font-size: 42px;
            font-weight: 800;
            margin-bottom: 20px;
            color: #f8fafc;
          }

          .gradient-text {
            background: linear-gradient(90deg, #6366f1, #4338ca);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }

          .hero-subtitle {
            font-size: 18px;
            color: #64748b;
            max-width: 600px;
            margin: 0 auto;
          }

          .messages-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 25px;
            max-width: 1200px;
            margin: 0 auto;
          }

          .message-card {
            background: rgba(15, 23, 42, 0.8);
            padding: 30px;
            border-radius: 24px;
            border: 1px solid rgba(51, 65, 85, 0.5);
            transition: 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            display: flex;
            flex-direction: column;
          }

          .message-card {
            position: relative;
            cursor: pointer;
            transition: all 0.3s ease;
            border: 1px solid #1e293b;
            background: #0f172a;
          }

          /* Չկարդացված նամակի ոճը */
          .message-card.unread {
            border-left: 4px solid #6366f1; /* Ինդիգո կողագիծ */
            background: #1e293b;
          }

          .unread-dot {
            position: absolute;
            top: 15px;
            right: 15px;
            width: 10px;
            height: 10px;
            background: #6366f1;
            border-radius: 50%;
            box-shadow: 0 0 10px #6366f1;
          }

          .message-card:hover {
            transform: translateY(-3px);
            border-color: #334155;
          }

          .card-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid rgba(51, 65, 85, 0.5);
            font-size: 13px;
            color: #94a3b8;
          }

          .user-info,
          .date-info {
            display: flex;
            align-items: center;
            gap: 6px;
          }

          .feature-icon-small {
            color: #6366f1;
          }

          .card-body h3 {
            font-size: 19px;
            margin-bottom: 12px;
            color: #f1f5f9;
          }

          .card-body p {
            color: #94a3b8;
            font-size: 15px;
            line-height: 1.6;
            margin-bottom: 20px;
          }

          .card-footer {
            margin-top: auto;
            display: flex;
            justify-content: flex-end;
          }

          .delete-btn {
            background: rgba(220, 38, 38, 0.1);
            color: #ef4444;
            border: 1px solid rgba(239, 68, 68, 0.2);
            padding: 8px 16px;
            border-radius: 12px;
            cursor: pointer;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: 0.3s;
          }

          .delete-btn:hover {
            background: #dc2626;
            color: white;
            box-shadow: 0 0 15px rgba(220, 38, 38, 0.4);
          }

          .no-messages-card {
            grid-column: 1 / -1;
            background: rgba(15, 23, 42, 0.5);
            border: 2px dashed rgba(51, 65, 85, 0.5);
            border-radius: 24px;
            padding: 60px;
            text-align: center;
            color: #64748b;
          }

          .feature-icon {
            color: #6366f1;
            margin-bottom: 15px;
          }

          @media (max-width: 768px) {
            h1 {
              font-size: 32px;
            }
            .messages-container {
              padding: 40px 15px;
            }
          }
        `}</style>
      </div>
    </DashboardLayout>
  )
}
