    import { useState, useEffect } from 'react'
    import { useRouter } from 'next/router'
    import api, { getUser } from '../lib/auth'
    import toast from 'react-hot-toast'
    import Swal from 'sweetalert2'
    import DashboardLayout from '../pages/DashboardLayout'
    import { HiOutlineUsers } from 'react-icons/hi'

    export default function UsersList() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [currentUser, setCurrentUser] = useState(null)
    const [updatingUserId, setUpdatingUserId] = useState(null)
    const router = useRouter()

    useEffect(() => {
        let isMounted = true
        const loadInitialData = async () => {
        try {
            setLoading(true)
            const userRes = await getUser()
            if (!isMounted) return

            if (userRes?.data && userRes.data.role?.name === 'Super Admin') {
            setCurrentUser(userRes.data)
            const usersRes = await api.get('/users')
            setUsers(usersRes.data)
            } else {
            router.replace('/login')
            }
        } catch (err) {
            if (isMounted) router.replace('/login')
        } finally {
            if (isMounted) setLoading(false)
        }
        }
        loadInitialData()
        return () => {
        isMounted = false
        }
    }, [router])

    const updateRole = async (userId, newRoleId) => {
        setUpdatingUserId(userId)
        try {
        await api.patch(`/users/${userId}`, { role_id: newRoleId })
        setUsers(users.map(u => (u.id === userId ? { ...u, role_id: newRoleId } : u)))
        toast.success('Դերը հաջողությամբ թարմացվեց')
        } catch (err) {
        toast.error('Սխալ թարմացման ժամանակ')
        } finally {
        setUpdatingUserId(null)
        }
    }

    const deleteUser = async id => {
        if (id === currentUser?.id) {
        toast.error('Դուք չեք կարող ջնջել ձեր սեփական հաշիվը')
        return
        }

        const result = await Swal.fire({
        title: 'Ջնջե՞լ օգտատիրոջը',
        text: 'Այս գործողությունը անդառնալի է:',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#00d2ff',
        cancelButtonColor: '#ef4444',
        confirmButtonText: 'Այո, ջնջել',
        cancelButtonText: 'Չեղարկել',
        background: '#111827',
        color: '#fff',
        borderRadius: '20px',
        })

        if (!result.isConfirmed) return
        const loadingToast = toast.loading('Օգտատերը ջնջվում է...')

        try {
        await api.delete(`/users/${id}`)
        setUsers(users.filter(user => user.id !== id))
        toast.success('Օգտատերը ջնջվեց', { id: loadingToast })
        } catch (err) {
        toast.error('Ջնջման սխալ', { id: loadingToast })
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
        <DashboardLayout user={currentUser}>
        <div className="content-wrapper">
            <div className="users-card">
            <div className="header-section">
                <div className="title-box">
                <span className="icon-wrapper">
                    <HiOutlineUsers size={20} className="feature-icon-small" style={{ color: '#818cf8' }} />
                </span>
                <h3>Օգտատերերի Կառավարում</h3>
                </div>
                <div className="user-count-badge">Ընդհանուր: {users.length}</div>
            </div>

            <div className="table-container">
                <table className="premium-table">
                <thead>
                    <tr>
                    <th>ID</th>
                    <th>Անուն / Էլ. փոստ</th>
                    <th>Դեր (Role)</th>
                    <th style={{ textAlign: 'right' }}>Գործողություն</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                    <tr key={user.id} className={`table-row ${currentUser?.id === user.id ? 'current-user-row' : ''}`}>
                        <td>
                        <span className="id-tag">#{user.id}</span>
                        </td>
                        <td>
                        <div className="user-info">
                            <span className="user-name">
                            {user.name}
                            {currentUser?.id === user.id && <span className="you-label">(Դուք)</span>}
                            </span>
                            <span className="user-email">{user.email}</span>
                        </div>
                        </td>
                        <td>
                        {currentUser?.id !== user.id ? (
                            <div className="role-wrapper">
                            <select
                                className="premium-select"
                                value={user.role_id || ''}
                                onChange={e => updateRole(user.id, e.target.value)}
                                disabled={updatingUserId === user.id}
                            >
                                <option value="1">Super Admin</option>
                                <option value="2">Admin</option>
                                <option value="3">User</option>
                            </select>
                            {updatingUserId === user.id && <div className="mini-spinner"></div>}
                            </div>
                        ) : (
                            <span className="badge-super-admin">Super Admin</span>
                        )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                        {currentUser?.id !== user.id ? (
                            <button onClick={() => deleteUser(user.id)} className="delete-icon-btn" title="Ջնջել">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            </button>
                        ) : (
                            <span className="protected-tag">🛡️</span>
                        )}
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

            .users-card {
            background: #111827;
            border-radius: 24px;
            padding: 35px;
            width: 100%;
            max-width: 950px;
            border: 1px solid #1f2937;
            box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
            }

            .header-section {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            }

            .title-box {
            display: flex;
            align-items: center;
            gap: 15px;
            }

            .icon {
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
            color: #fff;
            margin: 0;
            font-size: 22px;
            font-weight: 700;
            }

            .user-count-badge {
            background: rgba(0, 210, 255, 0.1);
            color: #00d2ff;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 600;
            border: 1px solid rgba(0, 210, 255, 0.2);
            }

            .table-container {
            background: #0f172a;
            border-radius: 20px;
            overflow: hidden;
            border: 1px solid #1f2937;
            }

            .premium-table {
            width: 100%;
            border-collapse: collapse;
            }

            .premium-table th {
            text-align: left;
            padding: 18px 25px;
            background: #1e293b;
            color: #94a3b8;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1.2px;
            }

            .table-row {
            transition: 0.3s;
            border-bottom: 1px solid #1f2937;
            }

            .table-row:hover {
            background: #161e2d;
            }

            .current-user-row {
            background: rgba(0, 210, 255, 0.03);
            }

            .premium-table td {
            padding: 18px 25px;
            vertical-align: middle;
            }

            .id-tag {
            color: #38bdf8;
            font-family: 'Courier New', monospace;
            background: rgba(56, 189, 248, 0.1);
            padding: 4px 10px;
            border-radius: 8px;
            font-size: 13px;
            }

            .user-info {
            display: flex;
            flex-direction: column;
            gap: 4px;
            }
            .user-name {
            color: #fff;
            font-weight: 600;
            font-size: 15px;
            }
            .user-email {
            color: #64748b;
            font-size: 13px;
            }
            .you-label {
            color: #00d2ff;
            margin-left: 8px;
            font-size: 12px;
            }

            .role-wrapper {
            display: flex;
            align-items: center;
            gap: 10px;
            }

            .premium-select {
            background: #111827;
            border: 1px solid #334155;
            color: #e2e8f0;
            padding: 8px 12px;
            border-radius: 10px;
            outline: none;
            cursor: pointer;
            font-size: 13px;
            transition: 0.3s;
            }

            .premium-select:focus {
            border-color: #00d2ff;
            }

            .badge-super-admin {
            background: linear-gradient(135deg, #00d2ff, #00b4db);
            color: #fff;
            padding: 6px 14px;
            border-radius: 10px;
            font-size: 12px;
            font-weight: 700;
            box-shadow: 0 4px 10px rgba(0, 210, 255, 0.2);
            }

            .delete-icon-btn {
            background: none;
            border: none;
            color: #64748b;
            cursor: pointer;
            padding: 8px;
            border-radius: 10px;
            transition: 0.2s;
            }

            .delete-icon-btn:hover {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
            transform: scale(1.1);
            }

            .protected-tag {
            font-size: 18px;
            opacity: 0.8;
            }

            .mini-spinner {
            width: 14px;
            height: 14px;
            border: 2px solid #1f2937;
            border-top-color: #00d2ff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            }

            @keyframes spin {
            to {
                transform: rotate(360deg);
            }
            }

            @media (max-width: 768px) {
            .users-card {
                padding: 20px;
            }
            .premium-table th:nth-child(1),
            .premium-table td:nth-child(1) {
                display: none;
            }
            }
        `}</style>
        </DashboardLayout>
    )
    }
