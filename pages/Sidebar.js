import Link from 'next/link'
import { useRouter } from 'next/router'
import {
  HiOutlineHome,
  HiOutlineCog,
  HiOutlineViewGridAdd,
  HiOutlineCube,
  HiOutlineShieldCheck,
  HiOutlineLightningBolt,
  HiOutlineUsers,
  HiOutlineUser,
  HiOutlineLogout,
  HiOutlinePlusCircle,
  HiOutlineClipboardList,
  HiOutlineBell,
  HiOutlinePencilAlt,
  HiOutlineMail,
  HiOutlineMailOpen,
} from 'react-icons/hi'

const Sidebar = ({ user, handleLogout, notificationCount }) => {
  const router = useRouter()

  const isActive = path => (router.pathname === path ? 'active' : '')

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <HiOutlineShieldCheck className="brand-icon" />
        <span>ShopAdmin</span>
      </div>

      <nav className="nav-links">
        {/* 1. Բոլորի համար հասանելի (User, Admin, Super Admin) */}
        <Link href="/user" className={`nav-item ${isActive('/user')}`}>
          <HiOutlineHome className="nav-icon" /> <span>Գլխավոր</span>
        </Link>
        <Link href="/profile" className={`nav-item ${isActive('/profile')}`}>
          <HiOutlineUser className="nav-icon" /> <span>Պրոֆիլ</span>
        </Link>

        <Link href="/profileedit" className={`nav-item ${isActive('/profileedit')}`}>
          <HiOutlineCog className="nav-icon" /> <span>Կառավարել տվյալները</span>
        </Link>

        <Link href="/my-products" className={`nav-item ${isActive('/my-products')}`}>
          <HiOutlineCube className="nav-icon" /> <span>Իմ Ապրանքները</span>
        </Link>

        <Link href="/add-product" className={`nav-item ${isActive('/add-product')}`}>
          <HiOutlinePlusCircle className="nav-icon" /> <span>Ավելացնել Ապրանք</span>
        </Link>

        <Link href="/purchase-history" className={`nav-item ${isActive('/purchase-history')}`}>
          <HiOutlineClipboardList className="nav-icon" /> <span>Գնումների Պատմություն</span>
        </Link>

        <Link href="/notifications" className={`nav-item ${isActive('/notifications')}`}>
  <div className="icon-wrapper">
    <HiOutlineBell className="nav-icon" />
    {notificationCount > 0 && (
      <span className="notification-badge">{notificationCount}</span>
    )}
  </div>
  <span>Ծանուցումներ</span>

  <style jsx>{`
    .icon-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .notification-badge {
      position: absolute;
      top: -5px;
      right: -5px;
      background-color: #ef4444; /* Կարմիր գույն */
      color: white;
      font-size: 10px;
      font-weight: bold;
      min-width: 16px;
      height: 16px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2px;
      border: 2px solid white; /* Որպեսզի icon-ից առանձնանա */
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { transform: scale(1); shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
      70% { transform: scale(1.1); shadow: 0 0 0 5px rgba(239, 68, 68, 0); }
      100% { transform: scale(1); shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: #4b5563;
      padding: 10px;
      border-radius: 8px;
      transition: all 0.2s;
    }

    .nav-item.active {
      background-color: #f3f4f6;
      color: #4f46e5;
    }
  `}</style>
</Link>


        <Link href="/contact" className={`nav-item ${isActive('/contact')}`}>
          <HiOutlineMail className="nav-icon" /> <span>Կապ մեզ հետ</span>
        </Link>



        {/* 2. Admin & Super Admin */}
        {user && (user.role?.name === 'Admin' || user.role?.name === 'Super Admin') && (
          <>
            <div className="nav-divider"></div>
            <Link href="/admin" className={`nav-item ${isActive('/admin')}`}>
              <HiOutlineShieldCheck className="nav-icon" /> <span>Ադմին Պանել</span>
            </Link>
            <Link href="/categories" className={`nav-item ${isActive('/categories')}`}>
              <HiOutlineViewGridAdd className="nav-icon" /> <span>Ավելացնել կատեգորիա</span>
            </Link>
            <Link href="/products" className={`nav-item ${isActive('/products')}`}>
              <HiOutlinePencilAlt className="nav-icon" /> <span>Ապրանքներ (Խմբագրել)</span>
            </Link>
            <Link href="/messages" className={`nav-item ${isActive('/messages')}`}>
              <HiOutlineMailOpen className="nav-icon" /> <span>Նամակներ</span>
            </Link>
          </>
        )}

        {/* 3. Միայն Super Admin */}
        {user && user.role?.name === 'Super Admin' && (
          <>
            <div className="nav-divider"></div>
            <Link href="/superadmin" className={`nav-item ${isActive('/superadmin')}`}>
              <HiOutlineLightningBolt className="nav-icon" style={{ color: '#f59e0b' }} />
              <span>Սուպեր Ադմին Պանել</span>
            </Link>
            <Link href="/users" className={`nav-item ${isActive('/users')}`}>
              <HiOutlineUsers className="nav-icon" /> <span>Օգտատերեր</span>
            </Link>
          </>
        )}
      </nav>

      <button onClick={handleLogout} className="logout-btn">
        <HiOutlineLogout className="nav-icon" /> <span>Ելք</span>
      </button>
    </aside>


  )
}

export default Sidebar
