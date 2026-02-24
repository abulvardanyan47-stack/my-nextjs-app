import { useState, useEffect } from 'react'
import axios from '../lib/axios'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import DashboardLayout from '../pages/DashboardLayout'
import { HiOutlineUser, HiOutlineMail, HiOutlineLockClosed, HiOutlineSave, HiOutlineShieldCheck, HiOutlineCamera } from 'react-icons/hi'

export default function ProfileEdit() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => {
    axios
      .get('user')
      .then(res => {
        setUser(res.data)
        setFormData({
          name: res.data.name,
          email: res.data.email,
        })
        if (res.data.image) {
          setPreviewUrl(`http://localhost:8000/storage/${res.data.image}`)
        }
        setLoading(false)
      })
      .catch(err => {
        toast.error('Սեսիան ավարտվել է')
        router.push('/login')
      })
  }, [router])

  const handleImageChange = e => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }
  const handleSubmit = async e => {
    e.preventDefault()
    setSaving(true)

    try {
      await axios.get('http://localhost:8000/sanctum/csrf-cookie')

      const data = new FormData()
      data.append('_method', 'PUT')

      data.append('name', formData.name)
      data.append('email', formData.email)

      if (imageFile) {
        data.append('image', imageFile)
      }

      if (formData.password) {
        data.append('password', formData.password)
        data.append('password_confirmation', formData.password_confirmation)
      }

      await axios.post('user/update', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      toast.success('Տվյալները թարմացվեցին')
      router.push('/profile')
    } catch (err) {
      console.error(err.response)
      toast.error('Սխալ թարմացման ժամանակ')
    } finally {
      setSaving(false)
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
            width: 45px;
            height: 45px;
            border: 4px solid rgba(0, 210, 255, 0.1);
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
      <div className="profile-page-wrapper animate-in">
        <div className="glass-card-edit">
          <header className="form-header">
            <div className="icon-badge">
              <HiOutlineUser size={32} />
            </div>
            <h2>Պրոֆիլի Խմբագրում</h2>
            <p>Կառավարեք ձեր անձնական տվյալները և անվտանգությունը</p>
          </header>

          <form onSubmit={handleSubmit} className="styled-form">
            <div className="avatar-upload-container">
              <div className="avatar-preview">
                {previewUrl ? (
                  <img src={previewUrl} alt="Avatar Preview" />
                ) : (
                  <div className="avatar-placeholder">
                    <HiOutlineUser size={40} />
                  </div>
                )}
                <label htmlFor="avatar-input" className="camera-btn">
                  <HiOutlineCamera size={20} />
                  <input id="avatar-input" type="file" accept="image/*" onChange={handleImageChange} hidden />
                </label>
              </div>
              <p className="upload-text">Փոխել պրոֆիլի նկարը</p>
            </div>
            <div className="input-grid">
              <div className="edit-form-group">
                <label>
                  <HiOutlineUser size={18} /> Անուն
                </label>
                <input
                  className="form-input-styled"
                  type="text"
                  placeholder="Ձեր անունը"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="edit-form-group">
                <label>
                  <HiOutlineMail size={18} /> Էլ. փոստ
                </label>
                <input
                  className="form-input-styled"
                  type="email"
                  placeholder="example@mail.com"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="divider-section">
              <div className="line"></div>
              <span className="divider-tag">
                <HiOutlineShieldCheck size={16} /> Անվտանգություն
              </span>
            </div>

            <div className="password-alert">
              <p>Թողեք դատարկ, եթե չեք ցանկանում փոխել գաղտնաբառը</p>
            </div>

            <div className="input-grid">
              <div className="edit-form-group">
                <label>
                  <HiOutlineLockClosed size={18} /> Նոր գաղտնաբառ
                </label>
                <input
                  className="form-input-styled"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <div className="edit-form-group">
                <label>
                  <HiOutlineLockClosed size={18} /> Հաստատել
                </label>
                <input
                  className="form-input-styled"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password_confirmation}
                  onChange={e => setFormData({ ...formData, password_confirmation: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" className="save-profile-btn" disabled={saving}>
              {saving ? (
                <div className="btn-spinner"></div>
              ) : (
                <>
                  <HiOutlineSave size={20} /> Պահպանել Փոփոխությունները
                </>
              )}
            </button>
          </form>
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

        .animate-in {
          animation: slideUp 0.6s cubic-bezier(0.23, 1, 0.32, 1);
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .glass-card-edit {
          background: rgba(13, 25, 48, 0.7);
          backdrop-filter: blur(25px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 24px;
          padding: 40px;
          width: 100%;
          max-width: 650px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .form-header {
          text-align: center;
          margin-bottom: 35px;
        }

        .icon-badge {
          width: 64px;
          height: 64px;
          background: rgba(0, 210, 255, 0.1);
          color: #00d2ff;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 15px;
          border: 1px solid rgba(0, 210, 255, 0.2);
        }

        .form-header h2 {
          color: #fff;
          font-size: 1.8rem;
          font-weight: 800;
          margin: 0;
        }

        .form-header p {
          color: #8493a5;
          font-size: 0.95rem;
          margin-top: 8px;
        }

        .input-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .edit-form-group {
          margin-bottom: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .edit-form-group label {
          color: #f0f4f8;
          font-size: 0.85rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          padding-left: 4px;
        }

        .form-input-styled {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 12px 16px;
          color: #fff;
          font-size: 0.95rem;
          transition: all 0.3s ease;
          outline: none;
        }

        .form-input-styled:focus {
          background: rgba(255, 255, 255, 0.07);
          border-color: #00d2ff;
          box-shadow: 0 0 0 4px rgba(0, 210, 255, 0.1);
        }

        .divider-section {
          position: relative;
          margin: 30px 0 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .line {
          position: absolute;
          width: 100%;
          height: 1px;
          background: rgba(255, 255, 255, 0.05);
        }

        .divider-tag {
          position: relative;
          background: #0d1930;
          padding: 4px 15px;
          border-radius: 20px;
          color: #00d2ff;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          display: flex;
          align-items: center;
          gap: 6px;
          border: 1px solid rgba(0, 210, 255, 0.2);
        }

        .password-alert {
          background: rgba(245, 158, 11, 0.05);
          border: 1px solid rgba(245, 158, 11, 0.1);
          padding: 10px;
          border-radius: 10px;
          margin-bottom: 20px;
          text-align: center;
        }

        .password-alert p {
          color: #fbbf24;
          font-size: 0.8rem;
          margin: 0;
        }

        .save-profile-btn {
          width: 100%;
          background: linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%);
          color: #fff;
          padding: 14px;
          border: none;
          border-radius: 14px;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 15px;
          transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .save-profile-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 10px 25px rgba(0, 210, 255, 0.3);
          filter: brightness(1.1);
        }

        .save-profile-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @media (max-width: 600px) {
          .input-grid {
            grid-template-columns: 1fr;
          }
          .glass-card-edit {
            padding: 25px;
          }
        }

        .avatar-upload-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 30px;
        }

        .avatar-preview {
          position: relative;
          width: 120px;
          height: 120px;
          border-radius: 50%;
          border: 3px solid #00d2ff;
          padding: 5px;
          background: #111427;
        }

        .avatar-preview img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 50%;
          color: #4b5563;
        }

        .camera-btn {
          position: absolute;
          bottom: 0;
          right: 0;
          background: #00d2ff;
          width: 35px;
          height: 35px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          cursor: pointer;
          border: 3px solid #111427;
          transition: 0.3s;
        }

        .camera-btn:hover {
          transform: scale(1.1);
        }

        .upload-text {
          color: #8493a5;
          font-size: 0.8rem;
          margin-top: 10px;
        }
      `}</style>
    </DashboardLayout>
  )
}
