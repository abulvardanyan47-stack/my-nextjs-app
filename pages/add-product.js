import { useState, useEffect } from 'react'
import axios from '../lib/axios'
import { getUser } from '../lib/auth'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import DashboardLayout from '../pages/DashboardLayout'
import { HiOutlinePlusCircle, HiOutlinePhotograph, HiOutlineTag, HiOutlineCash, } from 'react-icons/hi'

export default function AddProduct() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState([])
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category_id: '',
    is_hot: false,
    is_urgent: false,
    is_new: false,
    is_discount: false,
  })
  const router = useRouter()

  useEffect(() => {
    const initPage = async () => {
      try {
        setLoading(true)

        const userData = await getUser()
        if (!userData) {
          router.push('/login')
          return
        }
        setUser(userData.data)

        const catRes = await axios.get('categories')
        setCategories(catRes.data)

      } catch (err) {
        if (err.response?.status === 401) {
          router.push('/login')
        } else {
          console.error('Initialization error:', err)
        }
      } finally {
        setLoading(false)
      }
    }

    initPage()
  }, [router])

  const handleImageChange = e => {
    const file = e.target.files[0]
    setImageFile(file)
    if (file) {
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async e => {
    e.preventDefault()

    if (isSubmitting) return
    setIsSubmitting(true)

    const data = new FormData()
    Object.keys(formData).forEach(key => {
      data.append(key, typeof formData[key] === 'boolean' ? (formData[key] ? 1 : 0) : formData[key])
    })
    if (imageFile) data.append('image', imageFile)

    try {
      await axios.get('http://localhost:8000/sanctum/csrf-cookie')
      await axios.post('products', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success('Ապրանքը հաջողությամբ ավելացվեց')
      router.push('/my-products')
    } catch (err) {
      console.error(err)
      toast.error('Սխալ տեղի ունեցավ')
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
      <div className="full-page-wrapper">
        <div className="form-card animate-in">
          <header className="page-header">
            <div className="header-text">
              <h1>Ավելացնել ապրանք</h1>
              <p>Ստեղծեք նոր հայտարարություն վաճառքի համար</p>
            </div>
          </header>

          <form onSubmit={handleSubmit} className="dark-form">
            <div className="form-grid">
              {/* Left Column */}
              <div className="form-column">
                <div className="input-group">
                  <label>
                    <HiOutlineTag className="icon" /> Անվանում
                  </label>
                  <input
                    type="text"
                    placeholder="Օրինակ՝ iPhone 15 Pro"
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-row-inner">
                  <div className="input-group">
                    <label>
                      <HiOutlineCash className="icon" /> Գին ($)
                    </label>
                    <input type="number" placeholder="0.00" onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                  </div>
                  <div className="input-group">
                    <label>Կատեգորիա</label>
                    <select onChange={e => setFormData({ ...formData, category_id: e.target.value })} required>
                      <option value="">Ընտրել...</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label>Նկարագրություն</label>
                  <textarea
                    placeholder="Մանրամասն ներկայացրեք ապրանքը..."
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    rows="6"
                  ></textarea>
                </div>
              </div>

              {/* Right Column */}
              <div className="form-column">
                <label>
                  <HiOutlinePhotograph className="icon" /> Ապրանքի նկար
                </label>
                <div className="image-upload-area">
                  <input type="file" accept="image/*" onChange={handleImageChange} id="file-upload" hidden />
                  <label htmlFor="file-upload" className="upload-placeholder">
                    {preview ? (
                      <img src={preview} alt="Preview" className="img-preview" />
                    ) : (
                      <div className="upload-content">
                        <HiOutlinePlusCircle size={40} className="plus-icon" />
                        <span>Ավելացնել նկար</span>
                      </div>
                    )}
                  </label>
                </div>

                <div className="options-grid">
                  {[
                    { key: 'is_hot', label: '🔥 Hot Offer' },
                    { key: 'is_urgent', label: '🚨 Շտապ' },
                    { key: 'is_new', label: '✨ Նոր' },
                    { key: 'is_discount', label: '🏷️ Զեղչ' },
                  ].map(opt => (
                    <div className="checkbox-card" key={opt.key}>
                      <span className="checkbox-label">{opt.label}</span>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={formData[opt.key]}
                          onChange={e => setFormData({ ...formData, [opt.key]: e.target.checked })}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn" disabled={isSubmitting}>
                {isSubmitting ? 'Հրապարակվում է...' : 'Հրապարակել ապրանքը'}
              </button>
            </div>
          </form>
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
          max-width: 1000px;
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

        h1 {
          font-size: 28px;
          font-weight: 800;
          color: #fff;
          margin: 0;
        }
        p {
          font-size: 15px;
          color: #94a3b8;
          margin: 5px 0 0 0;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 40px;
        }

        .input-group {
          margin-bottom: 25px;
        }

        label {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          font-weight: 600;
          color: #94a3b8;
          margin-bottom: 10px;
        }

        .icon {
          color: #00d2ff;
          font-size: 18px;
        }

        input,
        select,
        textarea {
          width: 100%;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 12px 16px;
          font-size: 15px;
          color: #fff;
          outline: none;
          transition: 0.3s;
        }

        input:focus,
        select:focus,
        textarea:focus {
          border-color: #00d2ff;
          background: rgba(15, 23, 42, 0.9);
          box-shadow: 0 0 0 4px rgba(0, 210, 255, 0.1);
        }

        .form-row-inner {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        /* Image Upload Area */
        .image-upload-area {
          border: 2px dashed rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          height: 320px;
          background: rgba(15, 23, 42, 0.4);
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          overflow: hidden;
          transition: 0.3s;
        }

        .image-upload-area:hover {
          border-color: #00d2ff;
          background: rgba(0, 210, 255, 0.05);
        }

        .upload-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: #64748b;
        }

        .plus-icon {
          color: #00d2ff;
          opacity: 0.6;
        }

        .img-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        /* Options */
        .options-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 25px;
        }

        .checkbox-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          padding: 12px 16px;
          border-radius: 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .checkbox-label {
          font-size: 13px;
          font-weight: 600;
          color: #e2e8f0;
        }

        /* Custom Switch */
        .switch {
          position: relative;
          width: 40px;
          height: 22px;
        }
        .switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        .slider {
          position: absolute;
          cursor: pointer;
          inset: 0;
          background-color: #334155;
          transition: 0.4s;
          border-radius: 20px;
        }
        .slider:before {
          position: absolute;
          content: '';
          height: 16px;
          width: 16px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: 0.4s;
          border-radius: 50%;
        }
        input:checked + .slider {
          background: linear-gradient(135deg, #00d2ff 0%, #0072ff 100%);
        }
        input:checked + .slider:before {
          transform: translateX(18px);
        }

        /* Submit Button */
        .form-actions {
          margin-top: 40px;
          display: flex;
          justify-content: center;
        }

        .submit-btn {
          background: linear-gradient(135deg, #00d2ff 0%, #0072ff 100%);
          color: white;
          border: none;
          padding: 14px 60px;
          border-radius: 14px;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          transition: 0.3s;
          box-shadow: 0 10px 20px rgba(0, 210, 255, 0.2);
        }

        .submit-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 30px rgba(0, 210, 255, 0.4);
        }

        @media (max-width: 900px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
          .form-card {
            padding: 25px;
          }
        }
        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          background: #64748b; /* Ավելի պասիվ գույն */
        }

      `}</style>
    </DashboardLayout>
  )
}
