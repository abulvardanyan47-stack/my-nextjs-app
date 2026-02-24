import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import axios from '../../lib/axios'
import Link from 'next/link'
import toast from 'react-hot-toast'
import DashboardLayout from '../DashboardLayout'
import { HiOutlinePhotograph, HiOutlineTag, HiOutlineCash, HiOutlineChevronLeft, HiOutlineSave, HiOutlineInformationCircle } from 'react-icons/hi'

export default function EditProduct() {
  const router = useRouter()
  const { id } = router.query
  const [user, setUser] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category_id: '',
    status: 'active',
    is_hot: false,
    is_urgent: false,
    is_new: false,
    is_discount: false,
  })

  useEffect(() => {
    if (!router.isReady || !id) return

    const loadData = async () => {
      try {
        setLoading(true)
        await axios.get('http://localhost:8000/sanctum/csrf-cookie')
        const userRes = await axios.get('/user')
        const [prodRes, catRes] = await Promise.all([axios.get(`/products/${id}`), axios.get('/categories')])

        const product = prodRes.data
        setUser(userRes.data)
        setCategories(catRes.data)

        setFormData({
          title: product.title || '',
          description: product.description || '',
          price: product.price || '',
          category_id: product.category_id || '',
          status: product.status || 'active',
          is_hot: !!product.is_hot,
          is_urgent: !!product.is_urgent,
          is_new: !!product.is_new,
          is_discount: !!product.is_discount,
        })

        if (product.image_url) {
          setPreview(product.image_url)
        }
      } catch (err) {
        console.error('Բեռնման սխալ:', err)
        toast.error('Տվյալները չհաջողվեց բեռնել')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [id, router.isReady])

  const handleImageChange = e => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async e => {
    e.preventDefault()

    if (isSubmitting) return
    setIsSubmitting(true)

    const data = new FormData()
    data.append('_method', 'PUT')

    Object.keys(formData).forEach(key => {
      data.append(key, typeof formData[key] === 'boolean' ? (formData[key] ? 1 : 0) : formData[key])
    })

    if (imageFile) data.append('image', imageFile)

    try {
      await axios.post(`products/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      toast.success('Փոփոխությունները պահպանվեցին')
      router.push('/my-products')
    } catch (err) {
      console.error(err)
      toast.error('Թարմացման սխալ')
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
            <Link href="/my-products" className="back-link">
              <HiOutlineChevronLeft size={24} />
            </Link>
            <div className="header-text">
              <h1>Խմբագրել ապրանքը</h1>
              <p>Թարմացրեք հայտարարության տվյալները</p>
            </div>
          </header>

          <form onSubmit={handleSubmit} className="dark-form">
            {/* Status Switcher Section */}
            <div className={`status-banner ${formData.status === 'active' ? 'active-bg' : 'inactive-bg'}`}>
              <div className="status-info">
                <HiOutlineInformationCircle size={24} className="icon" />
                <div>
                  <strong>Կարգավիճակ՝ {formData.status === 'active' ? 'ԱԿՏԻՎ' : 'ՊԱՍԻՎ'}</strong>
                  <span>{formData.status === 'active' ? 'Հայտարարությունը տեսանելի է բոլորին' : 'Հայտարարությունը թաքցված է'}</span>
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={formData.status === 'active'}
                  onChange={e => setFormData({ ...formData, status: e.target.checked ? 'active' : 'inactive' })}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="form-grid">
              {/* Left Column */}
              <div className="form-column">
                <div className="input-group">
                  <label>
                    <HiOutlineTag className="icon" /> Անվանում
                  </label>
                  <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                </div>

                <div className="form-row-inner">
                  <div className="input-group">
                    <label>
                      <HiOutlineCash className="icon" /> Գին ($)
                    </label>
                    <input type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                  </div>
                  <div className="input-group">
                    <label>Կատեգորիա</label>
                    <select value={formData.category_id} onChange={e => setFormData({ ...formData, category_id: e.target.value })} required>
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
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    rows="8"
                    required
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
                        <HiOutlinePhotograph size={40} className="plus-icon" />
                        <span>Փոխել նկարը</span>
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
                {isSubmitting ? (
                  <>
                    <div className="button-loader"></div>
                    Մշակվում է...
                  </>
                ) : (
                  <>
                    <HiOutlineSave size={20} style={{ marginRight: '10px' }} />
                    Պահպանել փոփոխությունները
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          background: #64748b; /* Ավելի պասիվ գույն */
        }

        /* Փոքրիկ սպիններ կոճակի ներսում */
        .button-loader {
          width: 16px;
          height: 16px;
          border: 2px solid #ffffff;
          border-bottom-color: transparent;
          border-radius: 50%;
          display: inline-block;
          margin-right: 10px;
          animation: rotation 1s linear infinite;
        }

        @keyframes rotation {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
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

        /* Status Banner */
        .status-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-radius: 16px;
          margin-bottom: 30px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .active-bg {
          background: rgba(16, 185, 129, 0.1);
          border-color: rgba(16, 185, 129, 0.2);
        }
        .inactive-bg {
          background: rgba(239, 68, 68, 0.1);
          border-color: rgba(239, 68, 68, 0.2);
        }

        .status-info {
          display: flex;
          gap: 15px;
          align-items: center;
        }
        .status-info div {
          display: flex;
          flex-direction: column;
        }
        .status-info strong {
          font-size: 14px;
        }
        .status-info span {
          font-size: 12px;
          color: #94a3b8;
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

        .img-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .upload-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: #64748b;
        }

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

        .form-actions {
          margin-top: 40px;
          display: flex;
          justify-content: center;
        }

        .submit-btn {
          background: linear-gradient(135deg, #00d2ff 0%, #0072ff 100%);
          color: white;
          border: none;
          padding: 14px 40px;
          border-radius: 14px;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          transition: 0.3s;
          display: flex;
          align-items: center;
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
      `}</style>
    </DashboardLayout>
  )
}
