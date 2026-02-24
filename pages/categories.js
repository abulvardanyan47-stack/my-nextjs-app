import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import axios from '../lib/axios'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'
import DashboardLayout from '../pages/DashboardLayout'
import { FiLayers } from 'react-icons/fi'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const router = useRouter()

  useEffect(() => {
    let isMounted = true
    const loadData = async () => {
      try {
        setLoading(true)
        await axios.get('http://localhost:8000/sanctum/csrf-cookie')
        const userRes = await axios.get('/user')
        if (!isMounted) return

        const userData = userRes.data
        setUser(userData)

        if (userData.role?.name !== 'Admin' && userData.role?.name !== 'Super Admin') {
          router.push('/profile')
          return
        }

        const res = await axios.get('/categories')
        if (isMounted) setCategories(res.data)
      } catch (err) {
        if (isMounted && err.response?.status === 401) {
          router.push('/login')
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    loadData()
    return () => {
      isMounted = false
    }
  }, [router])

  const handleAddCategory = async e => {
    e.preventDefault()
    const loadingToast = toast.loading('Ավելացվում է...')
    try {
      const res = await axios.post('categories', { name })
      setCategories([...categories, res.data])
      setName('')
      toast.success('Կատեգորիան ավելացվեց', { id: loadingToast })
    } catch (err) {
      toast.error(err.response?.status === 422 ? 'Այս կատեգորիան արդեն կա' : 'Սխալ տեղի ունեցավ', { id: loadingToast })
    }
  }

  const deleteCategory = async id => {
    const result = await Swal.fire({
      title: 'Ջնջե՞լ կատեգորիան',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#00d2ff',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Այո',
      cancelButtonText: 'Ոչ',
      background: '#111827',
      color: '#fff',
    })

    if (!result.isConfirmed) return

    try {
      await axios.delete(`categories/${id}`)
      setCategories(categories.filter(cat => cat.id !== id))
      toast.success('Ջնջվեց')
    } catch (err) {
      toast.error('Չհաջողվեց ջնջել')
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
      <div className="content-wrapper">
        <div className="category-card">
          <div className="header-section">
            <span className="icon-badge">
              <FiLayers size={20} style={{ color: '#818cf8' }} />
            </span>
            <h3>Կատեգորիաների Կառավարում</h3>
          </div>

          <form onSubmit={handleAddCategory} className="add-form">
            <input
              className="premium-input"
              type="text"
              placeholder="Նոր կատեգորիայի անվանում..."
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
            <button type="submit" className="premium-add-btn">
              <span>+</span> Ավելացնել
            </button>
          </form>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Անվանում</th>
                  <th style={{ textAlign: 'right' }}>Գործողություն</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat.id}>
                    <td>
                      <span className="id-tag">#{cat.id}</span>
                    </td>
                    <td className="cat-name">{cat.name}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button onClick={() => deleteCategory(cat.id)} className="delete-icon-btn" title="Ջնջել">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style jsx>{`
        .content-wrapper {
          padding: 40px 20px;
          min-height: 100vh;
          background:
            radial-gradient(circle at 0% 0%, rgba(0, 210, 255, 0.08) 0%, transparent 60%),
            radial-gradient(circle at 100% 100%, rgba(79, 70, 229, 0.1) 0%, transparent 40%), #111427;
          display: flex;
          justify-content: center;
        }

        .category-card {
          background: #111827;
          border-radius: 24px;
          padding: 35px;
          width: 100%;
          max-width: 700px;
          border: 1px solid #1f2937;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
        }

        .header-section {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 30px;
        }

        .icon-badge {
          background: #1f2937;
          width: 45px;
          height: 45px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          font-size: 20px;
          border: 1px solid #374151;
        }

        h3 {
          color: #f8fafc;
          margin: 0;
          font-size: 20px;
          font-weight: 700;
        }

        .add-form {
          display: flex;
          gap: 12px;
          margin-bottom: 30px;
        }

        .premium-input {
          flex: 1;
          background: #0f172a;
          border: 1px solid #334155;
          padding: 12px 18px;
          border-radius: 12px;
          color: #fff;
          outline: none;
          transition: 0.3s;
        }

        .premium-input:focus {
          border-color: #00d2ff;
          box-shadow: 0 0 10px rgba(0, 210, 255, 0.2);
        }

        .premium-add-btn {
          background: #00d2ff;
          color: #fff;
          border: none;
          padding: 0 25px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .premium-add-btn:hover {
          background: #00b4db;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0, 210, 255, 0.3);
        }

        .table-container {
          background: #0f172a;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #1f2937;
        }

        .premium-table {
          width: 100%;
          border-collapse: collapse;
        }

        .premium-table th {
          text-align: left;
          padding: 15px 20px;
          background: #1e293b;
          color: #94a3b8;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .premium-table td {
          padding: 15px 20px;
          border-bottom: 1px solid #1f2937;
          color: #e2e8f0;
          vertical-align: middle;
        }

        .id-tag {
          color: #38bdf8;
          font-family: monospace;
          background: rgba(56, 189, 248, 0.1);
          padding: 3px 8px;
          border-radius: 6px;
        }

        .cat-name {
          font-weight: 500;
          font-size: 15px;
        }

        .delete-icon-btn {
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
          transition: 0.2s;
        }

        .delete-icon-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          transform: scale(1.1);
        }

        @media (max-width: 600px) {
          .add-form {
            flex-direction: column;
          }
          .premium-add-btn {
            padding: 12px;
            justify-content: center;
          }
        }
      `}</style>
    </DashboardLayout>
  )
}
