import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import axios from '../lib/axios'
import { getUser } from '../lib/auth'
import DashboardLayout from '../pages/DashboardLayout'
import { FiShoppingBag } from 'react-icons/fi'
import { FiInbox } from 'react-icons/fi'
import { FiImage } from 'react-icons/fi'

export default function PurchaseHistory() {
  const [user, setUser] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState(Date.now())
  const router = useRouter()

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const fetchPurchaseHistory = async () => {
      try {
        setLoading(true)
        const userData = await getUser()
        if (!userData) {
          router.push('/login')
          return
        }
        setUser(userData.data)

        const res = await axios.get('/purchase-history')
        setHistory(res.data)
      } catch (err) {
        if (err.response?.status === 401) {
          router.push('/login')
        } else {
          console.error('Fetch history error:', err)
        }
      } finally {
        setLoading(false)
      }
    }
    fetchPurchaseHistory()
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


  return (
    <DashboardLayout user={user}>
      <div className="content-wrapper">
        <div className="history-card">
          <div className="card-header-flex">
            <div className="title-section">
              <div className="icon-box">
                <FiShoppingBag size={22} color="#818cf8" />
              </div>
              <h3>Գնումների պատմություն</h3>
            </div>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Ապրանք</th>
                  <th>Կատեգորիա</th>
                  <th>Գին</th>
                  <th>Ամսաթիվ</th>
                  <th>Կարգավիճակ</th>
                </tr>
              </thead>
              <tbody>
                {history.length > 0 ? (
                  history.map(item => {
                    const purchaseTime = new Date(item.created_at).getTime()
                    const fiveMinutes = 5 * 60 * 1000
                    const isShipping = now - purchaseTime < fiveMinutes

                    return (
                      <tr key={item.id} className="table-row">
                        <td className="product-cell">
                          <div className="product-info-wrapper">
                            <div className="img-wrapper">
                              {item.product?.image ? (
                                <img src={`http://localhost:8000/storage/${item.product.image}`} alt="" className="table-img" />
                              ) : (
                                <div className="no-img">
                                  <FiImage size={24} />
                                </div>
                              )}
                            </div>
                            <div className="product-text">
                              <strong className="p-title">{item.product?.title || 'Ապրանքը հասանելի չէ'}</strong>
                              <span className="p-id">Կոդ: #{item.id}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="category-badge-dark">{item.product?.category?.name || 'General'}</span>
                        </td>
                        <td className="price-cell-dark">{item.price} $</td>
                        <td className="date-cell">
                          <div className="main-date">{new Date(item.created_at).toLocaleDateString('hy-AM')}</div>
                          <div className="sub-date">
                            {new Date(item.created_at).toLocaleTimeString('hy-AM', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td>
                          {isShipping ? (
                            <div className="status-pill shipping">
                              <span className="dot pulse"></span>
                              {(() => {
                                const remainingSec = Math.ceil((fiveMinutes - (now - purchaseTime)) / 1000)
                                const min = Math.floor(remainingSec / 60)
                                const sec = remainingSec % 60
                                return `Ճանապարհին է (${min}:${sec < 10 ? '0' + sec : sec})`
                              })()}
                            </div>
                          ) : (
                            <div className="status-pill success">
                              <span className="dot"></span>
                              Ավարտված
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="empty-row">
                      <div className="empty-state">
                        <div className="empty-icon-wrapper">
                          <FiInbox size={48} />
                        </div>
                        <p>Այստեղ դեռ դատարկ է...</p>
                      </div>
                    </td>
                  </tr>
                )}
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
        }

        .history-card {
          background: #111827;
          border-radius: 30px;
          padding: 40px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          border: 1px solid #1f2937;
          max-width: 1100px;
          margin: 0 auto;
        }

        .card-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
        }

        .title-section {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .icon-box {
          font-size: 22px;
          background: linear-gradient(135deg, #1e293b, #0f172a);
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 15px;
          border: 1px solid #334155;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }

        .title-section h3 {
          color: #f8fafc;
          font-size: 1.6rem;
          font-weight: 700;
          margin: 0;
        }

        .back-link-premium {
          background: #1e293b;
          color: #94a3b8;
          text-decoration: none;
          padding: 12px 24px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid #334155;
        }

        .back-link-premium:hover {
          background: #00d2ff;
          color: #ffffff;
          border-color: #00d2ff;
          box-shadow: 0 0 20px rgba(0, 210, 255, 0.4);
          transform: translateY(-3px);
        }

        .table-responsive {
          overflow-x: auto;
          scrollbar-width: thin;
          scrollbar-color: #334155 #111827;
        }

        .custom-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0 12px;
        }

        .custom-table th {
          color: #64748b;
          font-weight: 600;
          padding: 15px 25px;
          text-align: left;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
        }

        .table-row {
          background: #1f2937;
          transition: all 0.3s ease;
        }

        .table-row:hover {
          background: #2d3748;
          transform: scale(1.01) translateY(-2px);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
        }

        .table-row td {
          padding: 22px 25px;
          color: #e2e8f0;
          border-top: 1px solid #374151;
          border-bottom: 1px solid #374151;
        }

        .table-row td:first-child {
          border-left: 1px solid #374151;
          border-radius: 20px 0 0 20px;
        }
        .table-row td:last-child {
          border-right: 1px solid #374151;
          border-radius: 0 20px 20px 0;
        }

        .product-info-wrapper {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .img-wrapper {
          width: 55px;
          height: 55px;
          border-radius: 14px;
          overflow: hidden;
          background: #0f172a;
          border: 1px solid #374151;
        }

        .table-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .no-img {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          font-size: 22px;
        }

        .product-text {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .p-title {
          color: #ffffff;
          font-weight: 600;
          font-size: 15px;
        }
        .p-id {
          font-size: 11px;
          color: #64748b;
        }

        .category-badge-dark {
          background: rgba(56, 189, 248, 0.1);
          color: #38bdf8;
          padding: 6px 14px;
          border-radius: 10px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .price-cell-dark {
          font-weight: 700;
          color: #00d2ff;
          font-size: 17px;
        }

        .main-date {
          font-weight: 600;
          color: #f1f5f9;
        }
        .sub-date {
          color: #64748b;
          font-size: 12px;
        }

        /* --- Status Pills with Glow --- */
        .status-pill {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 8px 16px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 700;
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-pill.success {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }
        .status-pill.success .dot {
          background: #10b981;
          box-shadow: 0 0 10px #10b981;
        }

        .status-pill.pending {
          background: rgba(245, 158, 11, 0.1);
          color: #f59e0b;
        }
        .status-pill.pending .dot {
          background: #f59e0b;
          box-shadow: 0 0 10px #f59e0b;
        }

        .status-pill.cancelled {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }
        .status-pill.cancelled .dot {
          background: #ef4444;
          box-shadow: 0 0 10px #ef4444;
        }

        .empty-row {
          text-align: center;
          padding: 80px 0 !important;
        }
        .empty-state {
          color: #475569;
        }
        .empty-icon {
          font-size: 60px;
          display: block;
          margin-bottom: 15px;
          opacity: 0.3;
        }

        @media (max-width: 768px) {
          .history-card {
            padding: 20px;
            border-radius: 20px;
          }
          .card-header-flex {
            flex-direction: column;
            gap: 20px;
            align-items: flex-start;
          }
          .back-link-premium {
            width: 100%;
            text-align: center;
          }
        }
      `}</style>
    </DashboardLayout>
  )
}
