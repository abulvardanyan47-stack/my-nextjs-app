import { useState, useEffect } from 'react'
import axios from '../lib/axios'
import { getUser } from '../lib/auth'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import DashboardLayout from '../pages/DashboardLayout'

export default function ContactPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    admin_id: '',
    subject: '',
    message: '',
  })
  const router = useRouter()

  const admins = [
    { id: 1, name: 'Գլխավոր Ադմինիստրատոր', role: 'Ընդհանուր հարցեր' },
    { id: 2, name: 'Ֆինանսական բաժին', role: 'Վճարումներ և հաշվեկշիռ' },
    { id: 3, name: 'Տեխնիկական աջակցություն', role: 'Կայքի խնդիրներ' },
  ]

  useEffect(() => {
    const initPage = async () => {
      try {
        const userData = await getUser()
        if (!userData) {
          router.push('/login')
          return
        }
        setUser(userData.data)
      } catch (err) {
        if (err.response?.status === 401) router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    initPage()
  }, [router])

  const handleSubmit = async e => {
    e.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)

    try {
      await axios.get('http://localhost:8000/sanctum/csrf-cookie')
      await axios.post('contact-admin', formData)

      toast.success('Նամակը հաջողությամբ ուղարկվեց')
      setFormData({ admin_id: '', subject: '', message: '' })
    } catch (err) {
      console.error(err)
      toast.error('Սխալ տեղի ունեցավ նամակն ուղարկելիս')
    } finally {
      setIsSubmitting(false)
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
    <div className="contact-page-container">
      <div className="contact-card">
        <header className="card-header">
          <span className="hero-badge">Հետադարձ կապ</span>
          <h1>Կապ <span className="gradient-text">Ադմինիստրացիայի</span> հետ</h1>
          <p className="hero-subtitle">Ուղարկեք ձեր հարցերը կամ առաջարկները համապատասխան բաժնին:</p>
        </header>

        <form onSubmit={handleSubmit} className="contact-form">
          <div className="input-group">
            <label>Ընտրեք հասցեատիրոջը</label>
            <select
              required
              value={formData.admin_id}
              onChange={e => setFormData({ ...formData, admin_id: Number(e.target.value) })}
            >
              <option value="">-- Ընտրել Ադմինին --</option>
              {admins.map(admin => (
                <option key={admin.id} value={admin.id}>
                  {admin.name} ({admin.role})
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Թեմա</label>
            <input
              required
              type="text"
              placeholder="Նշեք նամակի թեման"
              value={formData.subject}
              onChange={e => setFormData({ ...formData, subject: e.target.value })}
            />
          </div>

          <div className="input-group">
            <label>Հաղորդագրություն</label>
            <textarea
              required
              rows="5"
              placeholder="Գրեք ձեր հաղորդագրությունը այստեղ..."
              value={formData.message}
              onChange={e => setFormData({ ...formData, message: e.target.value })}
            ></textarea>
          </div>

          <button type="submit" className="send-btn" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="loader-text">Ուղարկվում է...</span>
            ) : (
              'Ուղարկել նամակը'
            )}
          </button>
        </form>
      </div>

      <style jsx>{`
        .contact-page-container {
          width: 100%;
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 60px 20px;
          background:
            radial-gradient(circle at 0% 0%, rgba(0, 210, 255, 0.08) 0%, transparent 60%),
            radial-gradient(circle at 100% 100%, rgba(79, 70, 229, 0.1) 0%, transparent 40%), #111427;
          font-family: 'Inter', sans-serif;
        }

        .contact-card {
          background: rgba(15, 23, 42, 0.8);
          width: 100%;
          max-width: 650px;
          padding: 50px;
          border-radius: 30px;
          border: 1px solid rgba(51, 65, 85, 0.5);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(10px);
        }

        .card-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .hero-badge {
          display: inline-block;
          background: rgba(79, 70, 229, 0.15);
          color: #818cf8;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 15px;
          border: 1px solid rgba(99, 102, 241, 0.3);
        }

        h1 {
          color: #f8fafc;
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 15px;
        }

        .gradient-text {
          background: linear-gradient(90deg, #6366f1, #4338ca);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-subtitle {
          color: #94a3b8;
          font-size: 16px;
          line-height: 1.5;
        }

        .input-group {
          margin-bottom: 25px;
          display: flex;
          flex-direction: column;
        }

        label {
          margin-bottom: 10px;
          font-weight: 500;
          color: #e2e8f0;
          font-size: 14px;
          margin-left: 5px;
        }

        select,
        input,
        textarea {
          padding: 14px 18px;
          background: rgba(2, 6, 23, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.8);
          border-radius: 15px;
          font-size: 16px;
          color: #f8fafc;
          transition: all 0.3s ease;
          outline: none;
        }

        select option {
          background: #0f172a;
          color: #f8fafc;
        }

        select:focus,
        input:focus,
        textarea:focus {
          border-color: #6366f1;
          background: rgba(30, 41, 59, 0.5);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
        }

        .send-btn {
          width: 100%;
          padding: 16px;
          background: linear-gradient(90deg, #6366f1, #4f46e5);
          color: white;
          border: none;
          border-radius: 15px;
          font-size: 17px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          margin-top: 10px;
        }

        .send-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
          filter: brightness(1.1);
        }

        .send-btn:active {
          transform: translateY(0);
        }

        .send-btn:disabled {
          background: #334155;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        @media (max-width: 640px) {
          .contact-card {
            padding: 30px 20px;
          }
          h1 {
            font-size: 26px;
          }
        }
      `}</style>
    </div>
  </DashboardLayout>
)
}
