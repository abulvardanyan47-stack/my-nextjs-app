import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import axios from '../lib/axios'
import { getUser } from '../lib/auth'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'
import DashboardLayout from '../pages/DashboardLayout'
import { HiOutlinePlus, HiOutlinePencilAlt, HiOutlineTrash, HiOutlineCube } from 'react-icons/hi'

export default function MyProductsPage() {
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchMyProducts = async () => {
      try {
        setLoading(true)
        const userData = await getUser()
        if (!userData) {
          router.push('/login')
          return
        }
        setUser(userData.data)
        const res = await axios.get('my-products')
        setProducts(res.data)
      } catch (err) {
        if (err.response?.status === 401) router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    fetchMyProducts()
  }, [router])

  const handleDelete = async id => {
    const result = await Swal.fire({
      title: 'Ջնջե՞լ ապրանքը',
      text: 'Այն ընդմիշտ կհեռացվի համակարգից:',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#00d2ff',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Այո',
      cancelButtonText: 'Ոչ',
      background: '#0d1930',
      color: '#fff',
      borderRadius: '20px',
    })

    if (!result.isConfirmed) return

    const deletePromise = axios.delete(`products/${id}`)
    toast.promise(deletePromise, {
      loading: 'Ջնջվում է...',
      success: () => {
        setProducts(prev => prev.filter(p => p.id !== id))
        return 'Ջնջվեց:'
      },
      error: 'Սխալ տեղի ունեցավ:',
    })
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
      <div className="full-page-wrapper animate-in">
        <div className="glass-card full-width-card">
          <div className="header-flex">
            <div className="title-area">
              <div className="icon-wrapper">
                <HiOutlineCube className="title-icon" style={{ color: '#818cf8' }} />
              </div>
              <div>
                <h1>Իմ Ապրանքները</h1>
                <p className="subtitle">
                  Կառավարեք ձեր հայտարարությունները այստեղ <span>({products.length})</span>
                </p>
              </div>
            </div>
            <Link href="/add-product" className="add-btn">
              <HiOutlinePlus size={20} /> Ավելացնել
            </Link>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Ապրանք</th>
                  <th>Գին</th>
                  <th>Կատեգորիա</th>
                  <th>Կարգավիճակ</th>
                  <th>Հատկանիշներ</th>
                  <th style={{ textAlign: 'right' }}>Գործողություն</th>
                </tr>
              </thead>
              <tbody>
                {products.length > 0 ? (
                  products.map(p => (
                    <tr key={p.id} className="row-hover">
                      <td>
                        <div className="product-info">
                          <div className="img-box">
                            <img src={p.image ? `http://localhost:8000/storage/${p.image}` : '/no-image.png'} alt="" />
                          </div>
                          <span className="product-title">{p.title}</span>
                        </div>
                      </td>
                      <td>
                        <span className="price-tag">{p.price} $</span>
                      </td>
                      <td>
                        <span className="cat-badge">{p.category?.name || 'Առանց կատեգորիայի'}</span>
                      </td>
                      <td>
                        <span className={`status-pill ${p.status}`}>
                          {p.status === 'active' ? 'Ակտիվ' : p.status === 'sold' ? 'Վաճառված' : 'Պասիվ'}
                        </span>
                      </td>
                      <td>
                        <div className="badges-row">
                          {p.is_hot && (
                            <span className="emoji-badge hot" title="Թեժ">
                              🔥
                            </span>
                          )}
                          {p.is_urgent && (
                            <span className="emoji-badge urgent" title="Շտապ">
                              🚨
                            </span>
                          )}
                          {p.is_new && (
                            <span className="emoji-badge new" title="Նոր">
                              ✨
                            </span>
                          )}
                          {p.is_discount && (
                            <span className="emoji-badge hot" title="Թեժ">
                              🏷️
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="actions">
                          {p.status !== 'sold' ? (
                            <>
                              <Link href={`/edit-product/${p.id}`} className="icon-btn edit" title="Խմբագրել">
                                <HiOutlinePencilAlt />
                              </Link>
                              <button onClick={() => handleDelete(p.id)} className="icon-btn delete" title="Ջնջել">
                                <HiOutlineTrash />
                              </button>
                            </>
                          ) : (
                            <span className="locked-badge" title="Վաճառված ապրանքը հնարավոր չէ փոփոխել">
                              🔒 Փակված
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      <div className="empty-content">
                        <div className="empty-icon-box">
                          <HiOutlineCube size={50} />
                        </div>
                        <p>Դեռևս չունեք ավելացված ապրանքներ</p>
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
        .full-page-wrapper {
          padding: 2rem;
          width: 100%;
          min-height: 100vh;
          background:
            radial-gradient(circle at 0% 0%, rgba(0, 210, 255, 0.08) 0%, transparent 60%),
            radial-gradient(circle at 100% 100%, rgba(79, 70, 229, 0.1) 0%, transparent 40%), #111427;
          display: flex;
        }

        .animate-in {
          animation: fadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1);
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

        .glass-card {
          background: rgba(17, 24, 39, 0.8);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 24px;
          padding: 30px;
          width: 100%;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .header-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 35px;
        }

        .title-area {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .icon-wrapper {
          background: rgba(0, 210, 255, 0.1);
          padding: 12px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .title-icon {
          font-size: 2.2rem;
          color: #00d2ff;
        }

        h1 {
          color: #fff;
          font-size: 1.8rem;
          margin: 0;
          font-weight: 800;
        }

        .subtitle {
          color: #64748b;
          margin: 4px 0 0 0;
          font-size: 0.95rem;
        }

        .add-btn {
          background: linear-gradient(135deg, #00d2ff 0%, #0072ff 100%);
          color: #fff;
          padding: 12px 24px;
          border-radius: 14px;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 700;
          transition: 0.3s;
          box-shadow: 0 10px 20px rgba(0, 210, 255, 0.2);
        }

        .add-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 30px rgba(0, 210, 255, 0.4);
        }

        .table-wrapper {
          overflow-x: auto;
          border-radius: 16px;
        }

        .custom-table {
          width: 100%;
          border-collapse: collapse;
          color: #e2e8f0;
        }

        .custom-table th {
          text-align: left;
          padding: 18px 20px;
          color: #94a3b8;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          background: rgba(255, 255, 255, 0.03);
          font-weight: 700;
        }

        .custom-table tr {
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          transition: 0.2s;
        }

        .custom-table tr:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .custom-table td {
          padding: 20px;
          vertical-align: middle;
        }

        .img-box {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          overflow: hidden;
          background: #0f172a;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .img-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .product-info {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .product-title {
          font-weight: 600;
          color: #fff;
        }

        .price-tag {
          color: #00d2ff;
          font-weight: 800;
          font-size: 1.1rem;
        }

        .cat-badge {
          background: rgba(56, 189, 248, 0.1);
          color: #38bdf8;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          border: 1px solid rgba(56, 189, 248, 0.2);
        }

        .status-pill {
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 800;
        }

        .status-pill.active {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }
        .status-pill.inactive {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        .badges-row {
          display: flex;
          gap: 8px;
        }
        .emoji-badge {
          background: rgba(255, 255, 255, 0.05);
          width: 35px;
          height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          font-size: 1rem;
        }

        .actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }

        .icon-btn {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          font-size: 1.2rem;
          transition: 0.3s;
        }

        .edit {
          background: rgba(59, 130, 246, 0.1);
          color: #60a5fa;
        }
        .edit:hover {
          background: #3b82f6;
          color: #fff;
          transform: translateY(-2px);
        }

        .delete {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }
        .delete:hover {
          background: #ef4444;
          color: #fff;
          transform: translateY(-2px);
        }

        .empty-state {
          padding: 80px 0;
          text-align: center;
        }

        .empty-icon-box {
          color: #1f2937;
          margin-bottom: 20px;
        }

        @media (max-width: 992px) {
          .full-page-wrapper {
            padding: 1rem;
          }
          .glass-card {
            padding: 20px;
          }
        }
      `}</style>
    </DashboardLayout>
  )
}
