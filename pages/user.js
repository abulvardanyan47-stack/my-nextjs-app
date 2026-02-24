import { useEffect, useState, useRef } from 'react'
import { getUser, logout } from '../lib/auth'
import axios from '../lib/axios'
import SalesChart from '../pages/SalesChart'
import { useRouter } from 'next/router'
import '../styles/Dashboard.css'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'
import DashboardLayout from '../pages/DashboardLayout'
import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules'
import {
  HiOutlineShoppingCart,
  HiOutlineTrash,
  HiOutlineCreditCard,
  HiOutlineCube,
  HiOutlineGlobe,
  HiOutlineSearch,
  HiOutlineFire,
  HiOutlineLightningBolt,
  HiOutlineStar,
  HiOutlineLocationMarker,
  HiOutlineTag,
  HiOutlineChatAlt2,
  HiOutlineUserCircle,
  HiOutlineCheckCircle,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineTrendingUp,
  HiOutlineX,
} from 'react-icons/hi'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'

const ProductSkeleton = () => (
  <div className="skeleton-card">
    <div className="skeleton skeleton-img"></div>
    <div className="skeleton skeleton-title"></div>
    <div className="skeleton skeleton-price"></div>
    <div className="skeleton skeleton-btn"></div>
  </div>
)

export default function UserPage() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [user, setUser] = useState(null)
  const [myProducts, setMyProducts] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [amountToAdd, setAmountToAdd] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)
  const [hoverRating, setHoverRating] = useState(0)
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [comment, setComment] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedFlag, setSelectedFlag] = useState('')
  const [salesData, setSalesData] = useState([])
  const [statsLoading, setStatsLoading] = useState(true)
  const [activeDelivery, setActiveDelivery] = useState(null)
  const observerTarget = useRef(null)
  const loadingRef = useRef(false)
  const [activeBranch, setActiveBranch] = useState('avan')

  const branches = {
    avan: {
      name: 'Ավան Մասնաճյուղ',
      address: 'ք. Երևան, Ավան, Խուդյակով փող.',
      map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d12191.07123456789!2d44.5750!3d40.2150!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x406aa29000000000%3A0x0!2zNDDCsDEyJzU0LjAiTiA0NMKwMzQnMzAuMCJF!5e0!3m2!1shy!2s!4v1234567890',
      time: '09:00 - 21:00',
    },
    sevan: {
      name: 'Սևան Մասնաճյուղ',
      address: 'ք. Սևան, Խաղաղության փող. 5',
      map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d12150.0!2d44.9550!3d40.5500!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4040180000000000%3A0x0!2zNDDCsDMzJzAwLjAiTiA0NMKwNTcnMTguMCJF!5e0!3m2!1shy!2s!4v1234567890',
      time: '10:00 - 19:00',
    },
    gyumri: {
  name: 'Գյումրի Մասնաճյուղ',
  address: 'ք. Գյումրի, Սայաթ-Նովա պող. 7',
  // Օգտագործում ենք /embed/v1/place տարբերակը, որը Marker-ը դնում է ըստ հասցեի
  map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3005.123456789!2d43.841562!3d40.785234!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4041fb89a9c6802f%3A0x2a6773950f117f7b!2zNyBTYXlhdC1Ob3ZhIEF2ZSwgR3l1bXJpLCBBcm1lbmlh!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s',
  time: '09:00 - 20:00',
},
  }

  useEffect(() => {
    if (!observerTarget.current) return

    const observer = new IntersectionObserver(
      entries => {
        if (!entries[0].isIntersecting) return
        if (loadingRef.current) return
        if (!hasMore) return

        loadingRef.current = true
        setPage(prev => prev + 1)
      },
      {
        rootMargin: '300px',
        threshold: 0,
      }
    )

    observer.observe(observerTarget.current)

    return () => observer.disconnect()
  }, [hasMore])

  const loadProducts = async pageNum => {
    if (isFetching || (pageNum > 1 && !hasMore)) return

    setIsFetching(true)

    try {
      const res = await axios.get(`/products?page=${pageNum}`)

      const result = res.data

      const newData = result.data || []

      setAllProducts(prev => (pageNum === 1 ? newData : [...prev, ...newData]))

      if (pageNum >= result.last_page) {
        setHasMore(false)
      }
    } catch (err) {
      console.error('Error loading products:', err)
    } finally {
      setIsFetching(false)
      loadingRef.current = false
    }
  }

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true)
      try {
        const catRes = await axios.get('categories')
        setCategories(catRes.data)

        try {
          const userRes = await getUser()
          setUser(userRes.data)

          const myProdRes = await axios.get('my-products')
          setMyProducts(myProdRes.data)
        } catch (authErr) {
          console.log('Օգտատերը լոգին չի եղել (Հյուր)')
          setUser(null)
        }
      } catch (err) {
        console.error('Ընդհանուր սխալ:', err)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return

      setStatsLoading(true)

      try {
        const res = await axios.get('/seller/stats')
        setSalesData(res.data)
      } catch (err) {
        console.error('Stats error:', err)
      } finally {
        setStatsLoading(false)
      }
    }

    fetchStats()
  }, [user])

  useEffect(() => {
    loadProducts(page)
  }, [page])

  useEffect(() => {
    const savedCart = localStorage.getItem('user_cart')

    if (savedCart) setCart(JSON.parse(savedCart))
  }, [])

  useEffect(() => {
    localStorage.setItem('user_cart', JSON.stringify(cart))
  }, [cart])

  const addToCart = product => {
    if (!user) {
      toast.error('Զամբյուղից օգտվելու համար խնդրում ենք մուտք գործել')
      router.push('/login')
      return
    }
    if (product.user_id === user.id) {
      return toast.error('Դուք չեք կարող ձեր ապրանքը ավելացնել զամբյուղում:')
    }

    if (cart.find(item => item.id === product.id)) return

    setCart([...cart, product])
  }

  const removeFromCart = id => {
    setCart(cart.filter(item => item.id !== id))
  }

  const clearCart = () => setCart([])

  const handlePurchase = async product => {
    if (!user) {
      toast.error('Գնում կատարելու համար խնդրում ենք մուտք գործել')
      router.push('/login')
      return
    }

    if (product.user_id === user.id) {
      return toast.error('Դուք չեք կարող գնել ձեր սեփական ապրանքը:')
    }

    if (Number(user.balance) < Number(product.price)) {
      return toast.error('Ձեր հաշվեկշիռը բավարար չէ այս գնումը կատարելու համար:')
    }

    const result = await Swal.fire({
      title: 'Հաստատե՞լ գնումը',
      text: `Ցանկանո՞ւմ եք գնել "${product.title}" ապրանքը ${product.price} $ -ով:`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#6366f1',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Այո, գնել',
      cancelButtonText: 'Չեղարկել',
      background: '#111827',
      color: '#fff',
    })

    if (!result.isConfirmed) return

    try {
      setIsUpdating(true)
      const res = await axios.post(`/products/${product.id}/purchase`)

      setUser({ ...user, balance: res.data.new_balance })
      setAllProducts(prevProducts => prevProducts.filter(p => p.id !== product.id))
      setCart(prevCart => prevCart.filter(p => p.id !== product.id))

      const deliveryData = {
        id: product.id,
        title: product.title,
        startTime: Date.now(),
        userId: user.id,
        isRead: false,
      }
      localStorage.setItem('activeDelivery', JSON.stringify(deliveryData))

      toast.success('Ապրանքը հաջողությամբ գնվեց: Առաքումը սկսված է:')
    } catch (err) {
      console.error('Purchase error:', err)
      toast.error(err.response?.data?.message || 'Սխալ գնման ընթացքում:')
    } finally {
      setIsUpdating(false)
    }
  }

  useEffect(() => {
    const checkDelivery = () => {
      const saved = localStorage.getItem('activeDelivery')
      if (!saved) {
        setActiveDelivery(null)
        return
      }

      const delivery = JSON.parse(saved)
      const now = Date.now()
      const duration = 5 * 60 * 1000 // 5 րոպե
      const elapsed = now - delivery.startTime

      if (elapsed >= duration) {
        setActiveDelivery({ ...delivery, status: 'delivered', progress: 100 })
      } else {
        setActiveDelivery({
          ...delivery,
          status: 'shipping',
          progress: (elapsed / duration) * 100,
          remaining: Math.ceil((duration - elapsed) / 1000),
        })
      }
    }

    const timer = setInterval(checkDelivery, 1000)
    checkDelivery()
    return () => clearInterval(timer)
  }, [])

  const handleTopUp = async () => {
    if (!user) {
      toast.error('Հաշիվը համալրելու համար խնդրում ենք նախ մուտք գործել')
      router.push('/login')
      return
    }

    if (!amountToAdd || amountToAdd <= 0) {
      return toast.error('Խնդրում ենք մուտքագրել ճիշտ գումար')
    }

    if (!paymentMethod) {
      return toast.error('Խնդրում ենք ընտրել վճարման եղանակը')
    }

    try {
      setIsUpdating(true)

      const res = await axios.post('/user/top-up', {
        amount: amountToAdd,
        method: paymentMethod,
      })

      setUser({ ...user, balance: res.data.new_balance })

      setAmountToAdd('')
      setPaymentMethod('')
      setIsTopUpModalOpen(false)

      toast.success('Հաշիվը հաջողությամբ համալրվեց')
    } catch (err) {
      console.error('Top-up error:', err)

      if (err.response?.status === 401) {
        router.push('/login')
      } else {
        toast.error('Սխալ համալրման ընթացքում')
      }
    } finally {
      setIsUpdating(false)
    }
  }

  const handleSendComment = async () => {
    if (!user) {
      toast.error('Մեկնաբանություն գրելու համար խնդրում ենք մուտք գործել')
      router.push('/login')
      return
    }

    if (!comment.trim()) {
      return toast.error('Խնդրում ենք գրել մեկնաբանություն:')
    }

    try {
      setIsUpdating(true)

      const res = await axios.post(`/products/${selectedProduct.id}/comments`, {
        content: comment,
      })

      const newComment = res.data

      setSelectedProduct(prev => ({
        ...prev,
        comments: [...(prev.comments || []), newComment],
      }))

      const updateComments = p => (p.id === selectedProduct.id ? { ...p, comments: [...(p.comments || []), newComment] } : p)

      setAllProducts(prevProducts => prevProducts.map(updateComments))
      setMyProducts(prevProducts => prevProducts.map(updateComments))

      toast.success('Մեկնաբանությունը հաջողությամբ ուղարկվեց:')
      setComment('')
    } catch (err) {
      console.error('Comment error:', err)
      if (err.response?.status === 401) {
        router.push('/login')
      } else {
        toast.error('Սխալ մեկնաբանությունը ուղարկելիս:')
      }
    } finally {
      setIsUpdating(false)
    }
  }

  const handleRate = async (productId, ratingValue) => {
    if (!user) {
      toast.error('Գնահատելու համար խնդրում ենք մուտք գործել')
      router.push('/login')
      return
    }

    if (!ratingValue || ratingValue < 1 || ratingValue > 5) {
      return toast.error('Խնդրում ենք ընտրել աստղիկների քանակը')
    }

    try {
      setIsUpdating(true)

      const res = await axios.post(`/products/${productId}/rate`, {
        rating: ratingValue,
      })

      toast.success('Շնորհակալություն գնահատականի համար:')
    } catch (err) {
      console.error('Rating error:', err)
      if (err.response?.status === 401) {
        router.push('/login')
      } else {
        toast.error(err.response?.data?.message || 'Չհաջողվեց գնահատել:')
      }
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteComment = async commentId => {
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
      setIsUpdating(true)
      const deletePromise = axios.delete(`/comments/${commentId}`)

      toast.promise(deletePromise, {
        loading: 'Մեկնաբանությունը ջնջվում է...',
        success: () => {
          setSelectedProduct(prevProduct => {
            if (!prevProduct) return null
            return {
              ...prevProduct,
              comments: (prevProduct.comments || []).filter(c => c.id !== commentId),
            }
          })

          setAllProducts(prevProducts =>
            prevProducts.map(p => (p.id === selectedProduct?.id ? { ...p, comments: (p.comments || []).filter(c => c.id !== commentId) } : p))
          )

          return 'Մեկնաբանությունը ջնջվեց:'
        },
        error: 'Չհաջողվեց ջնջել մեկնաբանությունը:',
      })

      await deletePromise
    } catch (err) {
      console.error('Delete comment error:', err)
    } finally {
      setIsUpdating(false)
    }
  }

  const filteredProducts = allProducts.filter(product => {
    const matchesSearch =
      product.title?.toLowerCase().includes(searchTerm.toLowerCase()) || product.description?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = selectedCategory === '' || product.category_id == selectedCategory

    const matchesFlag =
      selectedFlag === '' ||
      (selectedFlag === 'is_hot' && product.is_hot) ||
      (selectedFlag === 'is_urgent' && product.is_urgent) ||
      (selectedFlag === 'is_new' && product.is_new) ||
      (selectedFlag === 'is_discount' && product.is_discount)

    return matchesSearch && matchesCategory && matchesFlag
  })

  const cartTotal = cart.reduce((sum, item) => sum + Number(item.price), 0)

  return (
    <DashboardLayout user={user}>
      {/* --- HEADER WITH CART --- */}
      <div className="main-contentt">
        <header className="top-navbar-modern">
          <div className="welcome-header-mini"></div>
          <div className="nav-actions">
            <Link href="/profile" style={{ textDecoration: 'none' }}>
              <div className="action-group">
                <div className="user-pill">
                  <div className="user-info-text">
                    <span className="user-name">{user?.name}</span>
                    <span className="user-role">{user?.role.name}</span>
                  </div>
                  <div className="user-avatar-small">{user?.name[0]}</div>
                </div>
              </div>
            </Link>
            <div className="cart-container">
              <button className="cart-trigger-btn" onClick={() => setIsCartOpen(!isCartOpen)}>
                <span className="cart-icon-wrapper">
                  <HiOutlineShoppingCart size={20} /> {cart.length > 0 && <span className="cart-badge">{cart.length}</span>}
                </span>
                <span className="cart-label">Զամբյուղ</span>
              </button>
              {isCartOpen && (
                <div className="cart-dropdown-active">
                  <div className="cart-dropdown-header">Ձեր զամբյուղը</div>
                  <div className="cart-dropdown-list">
                    {cart.length > 0 ? (
                      cart.map(item => (
                        <div key={item.id} className="dropdown-item">
                          <div className="item-meta">
                            <span className="item-title">{item.title}</span>
                            <span className="item-price">{item.price} $</span>
                          </div>
                          <div className="item-btns">
                            <button className="buy-item-btn" onClick={() => handlePurchase(item)}>
                              Գնել
                            </button>
                            <button className="remove-item-btn" onClick={() => removeFromCart(item.id)}>
                              <HiOutlineX />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="empty-cart-msg">Զամբյուղը դատարկ է</p>
                    )}
                  </div>
                  {cart.length > 0 && (
                    <div className="cart-dropdown-footer">
                      <div className="total-row">
                        Ընդամենը: <strong>{cartTotal} $</strong>
                      </div>
                      <button className="clear-all-btn" onClick={clearCart}>
                        Մաքրել բոլորը
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* --- STATS GRID --- */}
        <div className="stats-grid">
          <div className="stat-card balance-card">
            <div className="stat-icon-wrapper">
              <HiOutlineCreditCard />
            </div>
            <div className="stat-info">
              <h3>Իմ հաշվեկշիռը</h3>
              <p className="stat-number">{user?.balance || 0} $</p>
            </div>
            <button className="top-up-btn" onClick={() => setIsTopUpModalOpen(true)}>
              <span className="plus-icon">+</span> Համալրել
            </button>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrapper blue-icon">
              <HiOutlineCube />
            </div>
            <div className="stat-info">
              <h3>Իմ ապրանքները</h3>
              <p className="stat-number">{myProducts.length}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrapper purple-icon">
              <HiOutlineGlobe />
            </div>
            <div className="stat-info">
              <h3>Ընդհանուր բազա</h3>
              <p className="stat-number">{allProducts.length}</p>
            </div>
          </div>
        </div>
        {/* Սլայդերի հատվածը */}
        {loading ? (
          /* Սա կցուցադրվի բեռնման ժամանակ */
          <div className="skeleton-hero-wrapper">
            <div className="skeleton-hero-content">
              <div className="skeleton-badge pulse"></div>
              <div className="skeleton-title pulse"></div>
              <div className="skeleton-text pulse"></div>
              <div className="skeleton-btn pulse"></div>
            </div>
          </div>
        ) : (
          /* Սա կցուցադրվի, երբ loading-ը լինի false */
          allProducts.length > 0 && (
            <div className="main-hero-slider animate-in">
              <Swiper
                modules={[Navigation, Pagination, Autoplay, EffectFade]}
                effect="fade"
                loop={true}
                autoplay={{ delay: 4000, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                navigation={true}
                className="mySwiper"
              >
                {allProducts.slice(0, 4).map(product => (
                  <SwiperSlide key={`slide-${product.id}`}>
                    <div className="slide-inner">
                      <img src={product.image || 'https://via.placeholder.com/1200x500'} alt={product.title} className="slide-image" />
                      <div className="slide-overlay">
                        <div className="slide-info">
                          <span className="slide-badge">ԹՈՓ ԱՌԱՋԱՐԿ</span>
                          <h2>{product.title}</h2>
                          <p>{product.description?.substring(0, 120)}...</p>
                          <div className="slide-price">{product.price} $</div>
                          <button onClick={() => setSelectedProduct(product)} className="slide-btn">
                            Մանրամասն
                          </button>
                        </div>
                      </div>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )
        )}

        <div className="map-section">
          <div className="section-header-flex">
            <div className="section-title">
              <HiOutlineLocationMarker size={20} />
              <span>Մեր Մասնաճյուղերը</span>
            </div>
            <div className="branch-selector">
              <button className={`branch-btn ${activeBranch === 'avan' ? 'active' : ''}`} onClick={() => setActiveBranch('avan')}>
                Երևան
              </button>
              <button className={`branch-btn ${activeBranch === 'sevan' ? 'active' : ''}`} onClick={() => setActiveBranch('sevan')}>
                Սևան
              </button>
              <button className={`branch-btn ${activeBranch === 'gyumri' ? 'active' : ''}`} onClick={() => setActiveBranch('gyumri')}>
                Գյումրի
              </button>
            </div>
          </div>

          <div className="map-wrapper">
            <iframe
              src={branches[activeBranch].map}
              width="100%"
              height="350"
              style={{ border: 0, borderRadius: '24px', filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)' }}
              allowFullScreen=""
              loading="lazy"
            ></iframe>

            <div className="map-info-card">
              <h4>{branches[activeBranch].name}</h4>
              <p>{branches[activeBranch].address}</p>
              <div className="status-badge">Բաց է մինչև {branches[activeBranch].time.split(' - ')[1]}</div>
            </div>
          </div>
        </div>
        {/* --- STATS VISUALIZATION --- */}
        <section className="stats-visualization">
          <div className="visualization-container">
            <div className="chart-area">
              {statsLoading ? (
                <div className="chart-placeholder loading">
                  <div className="spinner"></div>
                  <p>Տվյալները բեռնվում են...</p>
                </div>
              ) : salesData && salesData.length > 0 ? (
                <SalesChart data={salesData} />
              ) : (
                <div className="chart-placeholder empty">
                  <div className="empty-icon">
                    <HiOutlineTrendingUp />
                  </div>
                  <p>Վաճառքներ դեռ չկան</p>
                  <span>Ձեր առաջին վաճառքից հետո այստեղ կհայտնվի գրաֆիկը</span>
                </div>
              )}
            </div>

            <div className="mini-stats-aside">
              <div className="mini-stat-box revenue">
                <span className="label">Ընդհանուր եկամուտ</span>
                <strong className="value">{(salesData?.reduce((a, b) => a + (Number(b.total_revenue) || 0), 0) || 0).toFixed(2)} $</strong>
              </div>
              <div className="mini-stat-box count">
                <span className="label">Վաճառված քանակ</span>
                <strong className="value">
                  {salesData?.reduce((a, b) => a + (Number(b.count) || 0), 0) || 0} <small>հատ</small>
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* --- FILTER BAR --- */}
        <div className="filter-section-modern">
          <div className="search-box">
            <input type="text" placeholder="Որոնել..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div className="filter-controls">
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
              <option value="">Բոլոր կատեգորիաները</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <select value={selectedFlag} onChange={e => setSelectedFlag(e.target.value)}>
              <option value="">Բոլոր դրոշակները</option>
              <option value="is_hot">🔥 Hot Offer</option>
              <option value="is_urgent">🚨 Շտապ</option>
              <option value="is_new">✨ Նոր</option>
              <option value="is_discount">🏷️ Զեղչ</option>
            </select>
          </div>
        </div>

        {/* --- ALL PRODUCTS SECTION --- */}
        <section className="all-products-section">
          <h3 className="section-title">
            <HiOutlineLightningBolt style={{ color: '#ffc107', verticalAlign: 'middle' }} /> Համակարգի հայտարարությունները{' '}
            {!loading && `(${filteredProducts.length})`}
          </h3>
          <div className="products-grid-custom">
            {loading ? (
              Array(10)
                .fill(0)
                .map((_, index) => (
                  <div key={index} className="product-card-modern skeleton-card">
                    <div className="skeleton skeleton-img"></div>
                    <div className="skeleton-info-area">
                      <div className="skeleton skeleton-text skeleton-title"></div>
                      <div className="skeleton skeleton-text skeleton-price"></div>
                    </div>
                    <div className="skeleton-actions">
                      <div className="skeleton skeleton-btn"></div>
                    </div>
                  </div>
                ))
            ) : filteredProducts.length > 0 ? (
              <>
                {filteredProducts.map(product => {
                  const isInCart = cart.some(item => item.id === product.id)
                  const isOwner = product.user_id === user?.id

                  return (
                    <div key={product.id} className="product-card-modern">
                      <div className="clickable-area" onClick={() => setSelectedProduct(product)}>
                        <div className="card-img-container">
                          {product.image ? (
                            <img className="productImg" src={`http://localhost:8000/storage/${product.image}`} alt={product.title} />
                          ) : (
                            <div className="no-image-placeholder">Նկար չկա</div>
                          )}
                          {/* Սիրուն badge նկարի վրա */}
                          <div className="seller-badge">
                            <HiOutlineUserCircle size={14} />
                            <span>{product.user?.name || 'Անանուն'}</span>
                          </div>
                        </div>
                        <div className="card-info-area" style={{ padding: '15px 15px 0 15px' }}>
                          <div className="card-category">{product.category?.name || 'Այլ'}</div>
                          <h4 className="card-title">{product.title}</h4>
                          <div className="card-rating-display" style={{ marginBottom: '5px', color: '#ffc107', fontSize: '0.9rem' }}>
                            {'★'.repeat(Math.round(product.avg_rating || 0))}
                            {'☆'.repeat(5 - Math.round(product.avg_rating || 0))}
                            <span style={{ color: '#94a3b8', marginLeft: '5px', fontSize: '0.75rem' }}>({product.reviews_count || 0})</span>
                          </div>
                          <p className="card-price">{product.price} $</p>
                        </div>
                      </div>
                      <div className="card-body" style={{ padding: '0 15px 15px 15px' }}>
                        {isOwner ? (
                          <div className="my-product-tag">
                            <span>
                              <HiOutlineUserCircle style={{ verticalAlign: 'middle' }} /> Իմ հայտարարությունը
                            </span>
                          </div>
                        ) : (
                          <div className="card-actions">
                            <button className={`add-to-cart-btn ${isInCart ? 'in-cart' : ''}`} onClick={() => addToCart(product)} disabled={isInCart}>
                              {isInCart ? (
                                <>
                                  <HiOutlineCheckCircle style={{ verticalAlign: 'middle' }} /> Զամբյուղում է
                                </>
                              ) : (
                                <>
                                  <HiOutlineShoppingCart style={{ verticalAlign: 'middle' }} /> Զամբյուղ
                                </>
                              )}
                            </button>
                            <button
                              className="buy-now-btn-small"
                              onClick={() => handlePurchase(product)}
                              disabled={isUpdating || Number(user?.balance) < Number(product.price)}
                            >
                              Գնել
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
                <div ref={observerTarget} style={{ height: '20px', gridColumn: '1/-1' }}></div>
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  <HiOutlineSearch />
                </div>
                <h4>Ապրանք չի գտնվել</h4>
              </div>
            )}
          </div>

          {filteredProducts.map(product => (
            <div key={product.id} className="product-card"></div>
          ))}

          {isFetching && <div style={{ textAlign: 'center', padding: '20px' }}>Բեռնվում է...</div>}

          {!hasMore && filteredProducts.length > 0 && <div style={{ textAlign: 'center', padding: '20px' }}>Այսքանն էր, էլ ապրանք չկա</div>}

          <div ref={observerTarget} style={{ height: '1px' }} />
        </section>

        {/* Ստուգում ենք՝ և՛ առաքումը կա, և՛ այն պատկանում է ներկա մուտք գործած օգտատիրոջը */}
        {activeDelivery && user && String(activeDelivery.userId) === String(user.id) && (
          <div className="delivery-toast animate-in">
            <div className="delivery-info">
              <div className="delivery-header">
                <span className="icon">{activeDelivery.status === 'delivered' ? '✅' : '🚚'}</span>
                <div className="text-content">
                  <p className="delivery-title">{activeDelivery.title}</p>
                  <p className="delivery-status">
                    {activeDelivery.status === 'delivered' ? 'Հասել է տեղում' : `Ճանապարհին է... (${activeDelivery.remaining} վրկ)`}
                  </p>
                </div>

                {activeDelivery.status === 'delivered' && (
                  <button
                    className="close-btn"
                    onClick={() => {
                      localStorage.removeItem('activeDelivery')
                      setActiveDelivery(null)
                    }}
                  >
                    <HiOutlineX />
                  </button>
                )}
              </div>

              <div className="progress-bar-container">
                <div className={`progress-fill ${activeDelivery.status}`} style={{ width: `${activeDelivery.progress}%` }}></div>
              </div>
            </div>
          </div>
        )}
        {/* --- TOP-UP MODAL --- */}
        {isTopUpModalOpen && (
          <div className="modal-overlay">
            <div className="payment-modal">
              <div className="modal-header">
                <h3>Համալրել հաշվեկշիռը</h3>
                <button className="close-modal-btn" onClick={() => setIsTopUpModalOpen(false)}>
                  <HiOutlineX />
                </button>
              </div>
              <div className="modal-body">
                <label>Մուտքագրեք գումարը</label>
                <input
                  type="number"
                  className="modal-input"
                  placeholder="0.00 $"
                  value={amountToAdd}
                  onChange={e => setAmountToAdd(e.target.value)}
                />
                <label>Ընտրեք վճարման եղանակը</label>
                <div className="payment-methods-grid">
                  <div className={`method-item ${paymentMethod === 'idram' ? 'active' : ''}`} onClick={() => setPaymentMethod('idram')}>
                    <span className="method-icon" style={{ color: '#ff6b00' }}>
                      🍊
                    </span>
                    <span>Idram</span>
                  </div>
                  <div className={`method-item ${paymentMethod === 'telcell' ? 'active' : ''}`} onClick={() => setPaymentMethod('telcell')}>
                    <span className="method-icon" style={{ color: '#ff9800' }}>
                      🟠
                    </span>
                    <span>Telcell</span>
                  </div>
                  <div className={`method-item ${paymentMethod === 'visa' ? 'active' : ''}`} onClick={() => setPaymentMethod('visa')}>
                    <span className="method-icon">
                      <HiOutlineCreditCard />
                    </span>
                    <span>Քարտ</span>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="modal-cancel-btn" onClick={() => setIsTopUpModalOpen(false)}>
                  Չեղարկել
                </button>
                <button className="modal-confirm-btn" disabled={!amountToAdd || !paymentMethod || isUpdating} onClick={handleTopUp}>
                  {isUpdating ? '...' : 'Հաստատել'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- PRODUCT DETAIL MODAL --- */}
        {selectedProduct && (
          <div className="product-modal-overlay" id="modalid" onClick={() => setSelectedProduct(null)}>
            <div className="product-detailed-modal" onClick={e => e.stopPropagation()}>
              <button className="close-detail-btn" onClick={() => setSelectedProduct(null)}>
                <HiOutlineX />
              </button>
              <div className="product-detail-grid">
                <div className="product-detail-image">
                  <img src={`http://localhost:8000/storage/${selectedProduct.image}`} alt={selectedProduct.title} />
                </div>
                <div className="product-detail-info">
                  <div className="detail-header">
                    <span className="detail-category">
                      <HiOutlineTag style={{ verticalAlign: 'middle' }} /> {selectedProduct.category?.name}
                    </span>
                    <h2>{selectedProduct.title}</h2>
                    <div className="interactive-rating-row" style={{ margin: '10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <span
                          key={star}
                          style={{
                            fontSize: '1.8rem',
                            cursor: 'pointer',
                            color:
                              star <= (hoverRating || selectedProduct.user_rating || Math.round(selectedProduct.avg_rating || 0))
                                ? '#ffc107'
                                : '#e4e5e9',
                          }}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => handleRate(selectedProduct.id, star)}
                        >
                          ★
                        </span>
                      ))}
                      <span style={{ fontSize: '0.9rem', color: '#64748b' }}>({selectedProduct.avg_rating || 0} / 5)</span>
                    </div>
                    <p className="detail-price">{selectedProduct.price} $</p>
                    <p className="detail-desc">{selectedProduct.description}</p>
                  </div>

                  <div className="comment-section">
                    <h4>
                      <HiOutlineChatAlt2 style={{ verticalAlign: 'middle' }} /> Մեկնաբանություններ
                    </h4>
                    <div className="comments-list">
                      {selectedProduct.comments?.length > 0 ? (
                        selectedProduct.comments.map(c => (
                          <div
                            key={c.id}
                            className="comment-item"
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '8px',
                              borderBottom: '1px solid #eee',
                            }}
                          >
                            <div>
                              <strong>{c.user?.name}:</strong> {c.content}
                            </div>
                            {(user?.id === c.user_id || user?.id === selectedProduct.user_id) && (
                              <button
                                onClick={() => handleDeleteComment(c.id)}
                                style={{ background: 'none', border: 'none', color: '#ff4d4f', cursor: 'pointer', fontSize: '0.8rem' }}
                              >
                                <HiOutlineTrash /> Ջնջել
                              </button>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="no-comments">Դեռևս մեկնաբանություններ չկան:</p>
                      )}
                    </div>
                    <div className="comment-input-group">
                      <textarea placeholder="Գրեք ձեր կարծիքը..." value={comment} onChange={e => setComment(e.target.value)} />
                      <button className="send-comment-btn" onClick={handleSendComment} disabled={isUpdating}>
                        {isUpdating ? 'Ուղարկվում է...' : 'Ուղարկել'}
                      </button>
                    </div>
                  </div>
                  <div className="detail-actions">
                    <button className="add-to-cart-btn-large" onClick={() => addToCart(selectedProduct)}>
                      <HiOutlineShoppingCart style={{ verticalAlign: 'middle' }} /> Ավելացնել զամբյուղ
                    </button>
                    <button className="buy-now-btn-large" onClick={() => handlePurchase(selectedProduct)}>
                      Գնել հիմա
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="dashboard-footer">
          <div className="footer-content" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="footer-section">
              <h4>ShopAdmin</h4>
              <p>Ձեր վստահելի առևտրային հարթակը:</p>
            </div>

            <div className="footer-section">
              <Link href="/about" style={{ textDecoration: 'none', color: 'inherit' }}>
                <h2 style={{ cursor: 'pointer', transition: '0.3s' }} className="footer-link-hover">
                  Մեր Մասին
                </h2>
              </Link>
            </div>

            <div className="footer-section">
              <h5>Կապ մեզ հետ</h5>
              <p>
                <HiOutlineMail style={{ verticalAlign: 'middle', marginRight: '5px' }} /> support@shopadmin.am
              </p>
              <p>
                <HiOutlinePhone style={{ verticalAlign: 'middle', marginRight: '5px' }} /> +374 00 000000
              </p>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2024 ShopAdmin. Բոլոր իրավունքները պաշտպանված են:</p>
          </div>
        </footer>
      </div>

      <style jsx>{`
        .nav-actions {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }
        /* --- MODAL STYLES --- */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          backdrop-filter: blur(5px);
        }
        .payment-modal {
          background: white;
          width: 100%;
          max-width: 420px;
          border-radius: 24px;
          padding: 30px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
          color: #333;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }
        .modal-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 800;
        }
        .close-modal-btn {
          background: none;
          border: none;
          font-size: 22px;
          cursor: pointer;
          color: #999;
        }

        .modal-body label {
          display: block;
          margin-bottom: 10px;
          font-size: 14px;
          font-weight: 600;
          color: #666;
        }
        .modal-input {
          width: 100%;
          padding: 15px;
          border-radius: 12px;
          border: 2px solid #eee;
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 25px;
          outline: none;
        }
        .modal-input:focus {
          border-color: #3b82f6;
        }

        .payment-methods-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 30px;
        }
        .method-item {
          border: 2px solid #f0f0f0;
          padding: 15px 10px;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: 0.2s;
          font-size: 13px;
          font-weight: 600;
        }
        .method-item:hover {
          border-color: #3b82f6;
          background: #f8fbff;
        }
        .method-item.active {
          border-color: #3b82f6;
          background: #eff6ff;
          color: #3b82f6;
        }
        .method-icon {
          font-size: 24px;
        }

        .modal-footer {
          display: flex;
          gap: 12px;
        }
        .modal-cancel-btn {
          flex: 1;
          padding: 12px;
          border-radius: 12px;
          border: none;
          background: #f5f5f5;
          cursor: pointer;
          font-weight: 600;
        }
        .modal-confirm-btn {
          flex: 2;
          padding: 12px;
          border-radius: 12px;
          border: none;
          background: #2ecc71;
          color: white;
          cursor: pointer;
          font-weight: bold;
        }
        .modal-confirm-btn:disabled {
          background: #ccc;
          cursor: not-allowed;
        }

        /* Balance Card Trigger Button */
        .modal-trigger-btn {
          background: #2ecc71;
          color: white;
          border: none;
          padding: 10px 18px;
          border-radius: 10px;
          font-weight: bold;
          cursor: pointer;
          transition: 0.2s;
        }
        .modal-trigger-btn:hover {
          background: #27ae60;
          transform: translateY(-2px);
        }

        /* --- Naxkin Styles --- */
        .top-navbar-modern {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 30px;
        }

        .cart-container {
          position: relative;
          z-index: 1000;
        }

        .cart-trigger-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          background: white;
          border: 1px solid #ddd;
          padding: 10px 20px;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 600;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
          transition: 0.2s;
        }

        .cart-icon-wrapper {
          position: relative;
          font-size: 20px;
        }

        .cart-badge {
          position: absolute;
          top: -10px;
          right: -12px;
          background: #ff4d4d;
          color: white;
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 10px;
          font-weight: bold;
        }

        .cart-dropdown-active {
          position: absolute;
          right: 0;
          top: 55px;
          width: 320px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
          padding: 20px;
          border: 1px solid #eee;
          color: #333;
        }

        .cart-dropdown-header {
          font-weight: 800;
          font-size: 16px;
          margin-bottom: 15px;
          border-bottom: 1px solid #eee;
          padding-bottom: 10px;
          color: #2d3436;
        }

        .cart-dropdown-list {
          max-height: 280px;
          overflow-y: auto;
        }

        .dropdown-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid #f8f9fa;
        }

        .item-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .item-title {
          font-size: 14px;
          font-weight: 600;
          color: #2d3436;
        }
        .item-price {
          font-size: 13px;
          color: #2ecc71;
          font-weight: bold;
        }

        .item-btns {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .buy-item-btn {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 5px 12px;
          border-radius: 6px;
          font-size: 12px;
          cursor: pointer;
          font-weight: 600;
        }

        .remove-item-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 14px;
        }

        .empty-cart-msg {
          text-align: center;
          color: #b2bec3;
          padding: 20px 0;
        }

        .cart-dropdown-footer {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 2px solid #f8f9fa;
        }

        .total-row {
          font-size: 15px;
          margin-bottom: 12px;
          color: #2d3436;
        }
        .total-row strong {
          color: #2ecc71;
          font-size: 18px;
        }

        .clear-all-btn {
          width: 100%;
          padding: 8px;
          background: #fff;
          border: 1px solid #ff7675;
          color: #ff7675;
          border-radius: 8px;
          cursor: pointer;
          font-size: 12px;
          transition: 0.2s;
        }
        .clear-all-btn:hover {
          background: #fff5f5;
        }

        .filter-section-modern {
          display: flex;
          justify-content: space-between;
          background: white;
          padding: 15px;
          border-radius: 12px;
          margin-bottom: 25px;
          gap: 15px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.03);
          flex-wrap: wrap;
        }
        .search-box {
          flex: 2;
          min-width: 250px;
        }
        .search-box input {
          width: 100%;
          padding: 10px 15px;
          border-radius: 8px;
          border: 1px solid #ddd;
          outline: none;
        }
        .filter-controls {
          flex: 1;
          display: flex;
          gap: 10px;
          min-width: 250px;
        }
        .filter-controls select {
          flex: 1;
          padding: 10px;
          border-radius: 8px;
          border: 1px solid #ddd;
          background: white;
          cursor: pointer;
        }

        .balance-card {
          border: 2px solid #2ecc71;
          display: flex;
          flex-direction: row; /* Popoxvac koxk-koxki hamar */
          align-items: center !important;
          gap: 15px;
        }

        /* Stats Grid Layout */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
          margin-bottom: 32px;
        }

        .stat-card {
          background: #ffffff;
          padding: 24px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.03);
          border: 1px solid #f0f2f5;
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.06);
        }

        /* Icon Styles */
        .stat-icon-wrapper {
          font-size: 28px;
          background: #fef3c7; /* Gold/Yellow background for money */
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 16px;
          flex-shrink: 0;
        }

        .blue-icon {
          background: #e0e7ff;
        }
        .purple-icon {
          background: #f3e8ff;
        }

        /* Text Content */
        .stat-info h3 {
          font-size: 14px;
          color: #64748b;
          margin: 0 0 4px 0;
          font-weight: 600;
        }

        .stat-number {
          font-size: 26px;
          font-weight: 800;
          color: #1e293b;
          margin: 0;
        }

        /* Balance Card Specifics */
        .balance-card {
          background: linear-gradient(to right, #ffffff, #f8fafc);
          border-left: 5px solid #2ecc71;
        }

        .top-up-btn {
          margin-left: auto;
          background: #2ecc71;
          color: white;
          border: none;
          padding: 10px 18px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .top-up-btn:hover {
          background: #27ae60;
          box-shadow: 0 4px 12px rgba(46, 204, 113, 0.3);
        }

        .visualization-container {
          display: flex;
          gap: 24px;
          background: #ffffff;
          padding: 24px;
          border-radius: 24px;
          border: 1px solid #f0f2f5;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.03);
        }

        .chart-area {
          flex: 3;
          min-height: 350px; /* Մի փոքր ավելացրինք բարձրությունը */
          background: #ffffff; /* Եթե մութ թեմա է, օգտագործիր #1f2937 */
          border-radius: 20px;
          padding: 24px;
          box-shadow:
            0 10px 25px -5px rgba(0, 0, 0, 0.05),
            0 8px 10px -6px rgba(0, 0, 0, 0.05);
          border: 1px solid rgba(226, 232, 240, 0.8); /* Նուրբ եզրագիծ */
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;

          /* Կենտրոնացնում ենք գրաֆիկը կամ loading-ը */
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }

        /* Hover էֆեկտ՝ ավելի ինտերակտիվ զգացողության համար */
        .chart-area:hover {
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }

        /* Ավելացնենք նուրբ փայլ վերևի մասում */
        .chart-area::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6); /* Կապույտից մանուշակագույն */
          border-radius: 20px 20px 0 0;
        }

        .mini-stats-aside {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* Mini Stats Boxes */
        .mini-stat-box {
          padding: 20px;
          border-radius: 18px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .revenue {
          background: #f0fdf4;
          border: 1px solid #dcfce7;
        }
        .count {
          background: #eff6ff;
          border: 1px solid #dbeafe;
        }

        .mini-stat-box .label {
          font-size: 13px;
          color: #64748b;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .mini-stat-box .value {
          font-size: 22px;
          color: #1e293b;
          font-weight: 800;
        }

        /* Placeholder & Spinners */
        .chart-placeholder {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          text-align: center;
        }

        .empty-icon {
          font-size: 48px;
          margin-bottom: 12px;
          opacity: 0.5;
        }

        @media (max-width: 992px) {
          .visualization-container {
            flex-direction: column;
          }
          .mini-stats-aside {
            flex-direction: row;
          }
          .mini-stat-box {
            flex: 1;
          }
        }

        .products-grid-custom {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 20px;
        }
        .product-card-modern {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          transition: 0.3s;
          border: 1px solid #eee;
        }
        .product-card-modern:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
        }

        .card-img-container {
          position: relative;
          height: 160px;
          background-color: #f8fafc; /* Կամ քո դիզայնին համապատասխան գույն */
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          border-radius: 12px 12px 0 0; /* Եթե վերևի անկյունները կլոր են */
        }

        .card-img-container img {
          width: 100%;
          height: 100%;
          /* Փոխարինում ենք cover-ը contain-ով */
          object-fit: contain;
          /* Որպեսզի նկարը շատ չկպնի եզրերին */
          padding: 5px;
        }

        .card-body {
          padding: 15px;
        }
        .card-category {
          font-size: 11px;
          color: #3b82f6;
          font-weight: 600;
          text-transform: uppercase;
        }
        .card-title {
          font-size: 15px;
          margin: 5px 0;
          color: #2d3436;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .card-price {
          font-size: 17px;
          font-weight: 800;
          color: #2ecc71;
        }

        .card-actions {
          display: flex;
          gap: 8px;
          margin-top: 15px;
        }
        .add-to-cart-btn {
          flex: 1;
          padding: 8px;
          background: #f0f2f5;
          border: 1px solid #ddd;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: 0.2s;
        }
        .buy-now-btn-small {
          flex: 1;
          padding: 8px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }
        .buy-now-btn-small:disabled {
          background: #cbd5e1;
        }

        .product-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 3000;
          backdrop-filter: blur(8px);
          padding: 20px;
        }
        .product-detailed-modal {
          background: white;
          width: 100%;
          max-width: 900px;
          max-height: 90vh;
          border-radius: 24px;
          position: relative;
          overflow: hidden;
          animation: modalSlideUp 0.3s ease-out;
        }
        @keyframes modalSlideUp {
          from {
            transform: translateY(50px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .close-detail-btn {
          position: absolute;
          top: 20px;
          right: 20px;
          background: rgba(255, 255, 255, 0.9);
          border: none;
          font-size: 20px;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          cursor: pointer;
          z-index: 10;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        .product-detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          height: 100%;
        }

        .product-detail-image {
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #f1f5f9;
          border-radius: 12px;
          overflow: hidden;
          height: 100%;
        }

        .product-detail-image img {
          width: 100%;
          height: 100%;
          /* Փոխում ենք cover-ը contain-ի */
          object-fit: contain;
          padding: 10px;
        }
        .product-detail-info {
          padding: 40px;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
        }
        .detail-category {
          color: #3b82f6;
          font-weight: 700;
          text-transform: uppercase;
          font-size: 12px;
        }
        .detail-header h2 {
          font-size: 28px;
          margin: 10px 0;
          color: #1a1a1a;
        }
        .detail-price {
          font-size: 24px;
          font-weight: 800;
          color: #2ecc71;
          margin-bottom: 15px;
        }
        .detail-desc {
          color: #666;
          line-height: 1.6;
          margin-bottom: 25px;
        }

        .comment-section {
          flex: 1;
          margin-bottom: 20px;
        }
        .comments-list {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 15px;
          min-height: 100px;
          margin: 10px 0;
        }
        .comment-input-group textarea {
          width: 100%;
          padding: 12px;
          border-radius: 10px;
          border: 1px solid #ddd;
          resize: none;
          height: 80px;
          outline: none;
          margin-bottom: 10px;
        }
        .send-comment-btn {
          background: #1a1a1a;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }

        .detail-actions {
          display: flex;
          gap: 15px;
          margin-top: auto;
        }
        .add-to-cart-btn-large {
          flex: 1;
          padding: 15px;
          border-radius: 12px;
          border: 1px solid #ddd;
          background: white;
          font-weight: 700;
          cursor: pointer;
        }
        .buy-now-btn-large {
          flex: 1;
          padding: 15px;
          border-radius: 12px;
          border: none;
          background: #3b82f6;
          color: white;
          font-weight: 700;
          cursor: pointer;
        }

        /* --- REST OF STYLES --- */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          backdrop-filter: blur(5px);
        }
        .payment-modal {
          background: white;
          width: 100%;
          max-width: 420px;
          border-radius: 24px;
          padding: 30px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
          color: #333;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }
        .modal-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 800;
        }
        .close-modal-btn {
          background: none;
          border: none;
          font-size: 22px;
          cursor: pointer;
          color: #999;
        }
        .modal-input {
          width: 100%;
          padding: 15px;
          border-radius: 12px;
          border: 2px solid #eee;
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 25px;
          outline: none;
        }
        .payment-methods-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 30px;
        }
        .method-item {
          border: 2px solid #f0f0f0;
          padding: 15px 10px;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: 0.2s;
          font-size: 13px;
          font-weight: 600;
        }
        .method-item.active {
          border-color: #3b82f6;
          background: #eff6ff;
          color: #3b82f6;
        }
        .modal-footer {
          display: flex;
          gap: 12px;
        }
        .modal-confirm-btn {
          flex: 2;
          padding: 12px;
          border-radius: 12px;
          border: none;
          background: #2ecc71;
          color: white;
          cursor: pointer;
          font-weight: bold;
        }
        .modal-trigger-btn {
          background: #2ecc71;
          color: white;
          border: none;
          padding: 10px 18px;
          border-radius: 10px;
          font-weight: bold;
          cursor: pointer;
        }

        .top-navbar-modern {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 30px;
        }
        .cart-container {
          position: relative;
          z-index: 1000;
        }
        .cart-trigger-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          background: white;
          border: 1px solid #ddd;
          padding: 10px 20px;
          border-radius: 12px;
          cursor: pointer;
        }
        .cart-badge {
          position: absolute;
          top: -10px;
          right: -12px;
          background: #ff4d4d;
          color: white;
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 10px;
        }
        .cart-dropdown-active {
          position: absolute;
          right: 0;
          top: 55px;
          width: 320px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
          padding: 20px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        .stat-card {
          background: white;
          padding: 20px;
          border-radius: 15px;
          display: flex;
          align-items: center;
          gap: 15px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        }
        .stat-number {
          font-size: 24px;
          font-weight: 800;
          color: #3b82f6;
        }

        .products-grid-custom {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 20px;
        }
        .product-card-modern {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          transition: 0.3s;
          border: 1px solid #eee;
          cursor: pointer;
        }
        .product-card-modern:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
        }

        .card-body {
          padding: 15px;
        }
        .card-price {
          font-size: 17px;
          font-weight: 800;
          color: #2ecc71;
        }
        .card-actions {
          display: flex;
          gap: 8px;
          margin-top: 15px;
        }

        .filter-section-modern {
          display: flex;
          justify-content: space-between;
          background: white;
          padding: 15px;
          border-radius: 12px;
          margin-bottom: 25px;
          gap: 15px;
        }
        .search-box {
          flex: 2;
        }
        .search-box input {
          width: 100%;
          padding: 10px 15px;
          border-radius: 8px;
          border: 1px solid #ddd;
        }
        .filter-controls {
          display: flex;
          gap: 10px;
          flex: 1;
        }

        /* --- FOOTER STYLES --- */
        .dashboard-footer {
          background: #f8f9fa;
          border-top: 1px solid #eee;
          padding: 40px 20px 20px 20px;
          margin-top: 50px;
          color: #2d3436;
        }

        .footer-content {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 40px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .footer-section h4 {
          font-size: 22px;
          font-weight: 800;
          color: #3b82f6;
          margin-bottom: 15px;
        }

        .footer-section h5 {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 15px;
          color: #1a1a1a;
        }

        .footer-section ul {
          list-style: none;
          padding: 0;
        }

        .footer-section ul li {
          margin-bottom: 10px;
        }

        .footer-section ul li a {
          text-decoration: none;
          color: #636e72;
          transition: 0.2s;
        }

        .footer-section ul li a:hover {
          color: #3b82f6;
          padding-left: 5px;
        }

        .footer-section p {
          font-size: 14px;
          color: #636e72;
          line-height: 1.6;
        }

        .footer-bottom {
          text-align: center;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #eee;
          font-size: 13px;
          color: #b2bec3;
        }

        /* Որպեսզի հարմարվի մոբայլին */
        @media (max-width: 768px) {
          .footer-content {
            grid-template-columns: 1fr;
            text-align: center;
          }
        }

        .add-to-cart-btn {
          transition: all 0.3s ease;
        }
        .add-to-cart-btn.in-cart {
          background-color: #2ecc71 !important;
          color: white !important;
          border: none !important;
          cursor: default;
          opacity: 0.9;
        }
        .add-to-cart-btn:active:not(:disabled) {
          transform: scale(0.95);
        }
        .cart-badge {
          animation: pop 0.3s ease-out;
        }
        @keyframes pop {
          0% {
            transform: scale(0.5);
          }
          50% {
            transform: scale(1.4);
          }
          100% {
            transform: scale(1);
          }
        }

        .my-product-tag {
          background: #f1f5f9;
          color: #64748b;
          text-align: center;
          padding: 8px;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 600;
          border: 1px dashed #cbd5e1;
          width: 100%;
        }

        :global(a) {
          text-decoration: none !important;
        }
        .user-pill {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #ffffff;
          padding: 6px 6px 6px 15px;
          border-radius: 50px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          transition: all 0.3s ease; /* Սահուն անցման համար */
          cursor: pointer;
        }
        .user-pill:hover {
          background: #f8fafc; /* Մի փոքր մոխրագույն երանգ */
          border-color: #0ea5e9; /* Եզրագիծը դառնում է կապույտ */
          transform: translateY(-2px); /* Մի փոքր բարձրանում է վերև */
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.15); /* Կապույտ շողք */
        }

        .user-info-text {
          display: flex;
          flex-direction: column;
          text-align: right;
        }
        .user-name {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          text-decoration: none;
        }
        .user-role {
          font-size: 11px;
          color: #0ea5e9;
        }
        .user-avatar-small {
          width: 32px;
          height: 32px;
          background: #0ea5e9;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #fff;
        }
        .main-contentt {
          padding: 20;
        }
        .card-img-container {
          position: relative; /* Որպեսզի badge-ը դիրքավորվի նկարի վրա */
        }

        .seller-badge {
          position: absolute;
          bottom: 8px;
          left: 8px;
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(4px);
          padding: 4px 8px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.75rem;
          color: #475569;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(0, 0, 0, 0.05);
          font-weight: 500;
        }

        .seller-badge svg {
          color: #6366f1; /* Կարող ես փոխել գույնը ըստ քո դիզայնի */
        }
        .delivery-toast {
          position: fixed;
          bottom: 30px;
          right: 30px;
          width: 320px;
          background: rgba(17, 24, 39, 0.95);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 16px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
          z-index: 9999;
        }
        .delivery-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
          position: relative;
        }
        .icon {
          font-size: 24px;
        }
        .delivery-title {
          font-weight: 700;
          font-size: 14px;
          margin: 0;
          color: #fff;
        }
        .delivery-status {
          font-size: 12px;
          margin: 0;
          color: #94a3b8;
        }

        .progress-bar-container {
          height: 6px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #6366f1, #00d2ff);
          transition: width 1s linear;
        }
        .progress-fill.delivered {
          background: #10b981;
        }
        .close-btn {
          position: absolute;
          top: 0;
          right: 0;
          background: none;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          font-size: 18px;
        }
        .animate-in {
          animation: slideUp 0.4s ease-out;
        }
        @keyframes slideUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .footer-link-hover:hover {
          color: #00d2ff;
          transform: translateY(-2px);
        }
        .main-hero-slider {
          width: 100%;
          height: 450px;
          margin-bottom: 40px;
          border-radius: 30px; /* Ավելի կլորավուն՝ ժամանակակից տեսքի համար */
          overflow: hidden;
          background: #f8fafc; /* Շատ բաց մոխրագույն ֆոն մինչ նկարի բեռնվելը */
          box-shadow: 0 10px 30px rgba(148, 163, 184, 0.2); /* Փափուկ, բաց ստվեր */
          border: 1px solid rgba(226, 232, 240, 0.8);
        }

        .slide-inner {
          position: relative;
          width: 100%;
          height: 450px;
        }

        .slide-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .slide-overlay {
          position: absolute;
          inset: 0;
          /* Լուսավոր գրադիենտ սպիտակից դեպի թափանցիկ */
          background: linear-gradient(to right, rgba(255, 255, 255, 0.95) 20%, rgba(255, 255, 255, 0.4) 60%, transparent);
          display: flex;
          align-items: center;
          padding-left: 80px;
        }

        .slide-info {
          max-width: 550px;
          color: #1e293b; /* Մուգ կապտավուն մոխրագույն տեքստի համար */
        }

        .slide-badge {
          display: inline-block;
          background: rgba(99, 102, 241, 0.1); /* Շատ բաց ինդիգո */
          color: #4f46e5;
          padding: 6px 16px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.5px;
          border: 1px solid rgba(99, 102, 241, 0.2);
          margin-bottom: 10px;
        }

        .slide-info h2 {
          font-size: 48px;
          font-weight: 800;
          line-height: 1.1;
          margin: 15px 0;
          color: #0f172a;
        }

        .slide-price {
          font-size: 32px;
          color: #6366f1; /* Ինդիգո գույն */
          font-weight: 700;
          margin-bottom: 25px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .slide-price::before {
          content: 'Սկսած՝';
          font-size: 14px;
          color: #64748b;
          font-weight: 400;
        }

        .slide-btn {
          background: #0f172a; /* Մուգ կոճակ լուսավոր ֆոնի վրա */
          color: white;
          padding: 14px 32px;
          border-radius: 16px;
          border: none;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.2);
        }

        .slide-btn:hover {
          background: #4f46e5;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(79, 70, 229, 0.3);
        }

        @media (max-width: 768px) {
          .main-hero-slider {
            height: 400px;
            border-radius: 0; /* Հեռախոսի վրա ավելի լավ է լինի լրիվ լայնությամբ */
          }
          .slide-overlay {
            padding: 40px 20px;
            background: rgba(255, 255, 255, 0.85); /* Ավելի խիտ սպիտակ հեռախոսի վրա */
            text-align: center;
            justify-content: center;
          }
          .slide-info h2 {
            font-size: 32px;
          }
        }
        .skeleton-hero-wrapper {
          width: 100%;
          height: 450px;
          background: #f3f4f6; /* Բաց մոխրագույն ֆոն (Gray 100) */
          border-radius: 24px;
          display: flex;
          align-items: center;
          padding-left: 60px;
          margin-bottom: 40px;
          position: relative;
          overflow: hidden;
          border: 1px solid #e5e7eb; /* Նուրբ եզրագիծ ավելի ընդգծված լինելու համար */
        }

        .skeleton-hero-content {
          width: 500px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        /* Էլեմենտների գույները դարձնում ենք մի քիչ ավելի մուգ մոխրագույն, որ երևան բաց ֆոնի վրա */
        .skeleton-badge {
          width: 120px;
          height: 25px;
          background: #e5e7eb;
          border-radius: 8px;
        }
        .skeleton-title {
          width: 100%;
          height: 50px;
          background: #e5e7eb;
          border-radius: 12px;
        }
        .skeleton-text {
          width: 80%;
          height: 20px;
          background: #e5e7eb;
          border-radius: 6px;
        }
        .skeleton-btn {
          width: 150px;
          height: 45px;
          background: #e5e7eb;
          border-radius: 12px;
          margin-top: 10px;
        }

        /* Թարթող անիմացիա (Pulse) */
        .pulse {
          animation: pulseAnimation 1.5s infinite ease-in-out;
        }

        @keyframes pulseAnimation {
          0% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
          100% {
            opacity: 1;
          }
        }

        @media (max-width: 768px) {
          .skeleton-hero-wrapper {
            height: 350px;
            padding-left: 20px;
          }
          .skeleton-hero-content {
            width: 80%;
          }
        }

        .map-section {
          margin-top: 50px;
          padding-top: 30px;
          border-top: 1px solid #1e293b;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #94a3b8;
          font-size: 14px;
          font-weight: 600;
          text-transform: uppercase;
          margin-bottom: 20px;
          letter-spacing: 1px;
        }

        .map-wrapper {
          position: relative;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid #1e293b;
        }

        /* Քարտեզի վրա տեղադրվող փոքրիկ ինֆո-քարտ */
        .map-info-card {
          position: absolute;
          bottom: 20px;
          left: 20px;
          background: rgba(15, 23, 42, 0.9);
          backdrop-filter: blur(10px);
          padding: 15px;
          border-radius: 15px;
          border: 1px solid rgba(99, 102, 241, 0.3);
          max-width: 250px;
          z-index: 10;
        }

        .map-info-card h4 {
          margin: 0 0 5px 0;
          color: #f8fafc;
          font-size: 15px;
        }

        .map-info-card p {
          margin: 0 0 10px 0;
          color: #94a3b8;
          font-size: 13px;
        }

        .status-badge {
          display: inline-block;
          background: rgba(34, 197, 94, 0.1);
          color: #22c55e;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .map-info-card {
            position: static;
            max-width: 100%;
            margin-top: 10px;
            border-radius: 0;
          }
        }
        .section-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .branch-selector {
          display: flex;
          background: #0f172a;
          padding: 4px;
          border-radius: 12px;
          border: 1px solid #1e293b;
        }

        .branch-btn {
          background: transparent;
          border: none;
          color: #64748b;
          padding: 6px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }

        .branch-btn.active {
          background: #1e293b;
          color: #818cf8;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
        }

        .map-wrapper {
          position: relative;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
        }

        /* Անիմացիա քարտեզի փոփոխության համար */
        iframe {
          transition: opacity 0.3s ease;
        }
      `}</style>
    </DashboardLayout>
  )
}
