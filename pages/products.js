import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "../lib/axios";
import Link from "next/link";
import toast from "react-hot-toast";
import Swal from 'sweetalert2';
import DashboardLayout from "../pages/DashboardLayout";
import { FiEdit2, FiTrash2, FiPlus, FiPackage, FiImage, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function ProductsList() {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  const loadData = async (page = 1) => {
    setLoading(true);
    try {
      const userRes = await axios.get("user");
      setUser(userRes.data);

      if (userRes.data.role?.name !== "Admin" && userRes.data.role?.name !== "Super Admin") {
        router.push("/user");
        return;
      }

      const productsRes = await axios.get(`products?page=${page}`);
      const productsData = productsRes.data.data || productsRes.data;
      setProducts(Array.isArray(productsData) ? productsData : []);
      setMeta(productsRes.data);
    } catch (err) {
      console.error("Access Error", err);
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(currentPage);
  }, [currentPage]);

  const deleteProduct = async (id) => {
    const result = await Swal.fire({
      title: 'Ջնջե՞լ ապրանքը',
      text: "Այս գործողությունը հնարավոր չէ չեղարկել:",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#00d2ff',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Այո, ջնջել',
      cancelButtonText: 'Չեղարկել',
      background: '#111827',
      color: '#fff',
      borderRadius: '20px'
    });

    if (!result.isConfirmed) return;
    const loadingToast = toast.loading("Ապրանքը ջնջվում է...");

    try {
      await axios.delete(`products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Ապրանքը ջնջվեց ✅", { id: loadingToast });
    } catch (err) {
      toast.error("Չհաջողվեց ջնջել", { id: loadingToast });
    }
  };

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
  <div className="products-card">
    <div className="card-header-flex">
      <div className="title-section">
        <span className="icon-badge">
          <FiPackage size={20}  style={{ color: '#818cf8' }}/>
        </span>
        <h3>Ապրանքների Կառավարում</h3>
      </div>
      <Link href="/add-product">
        <button className="add-product-btn">
          <FiPlus /> Նոր Ապրանք
        </button>
      </Link>
    </div>

    <div className="table-responsive">
      <table className="premium-table">
        <thead>
          <tr>
            <th>Նկար</th>
            <th>Անվանում</th>
            <th>Վաճառող</th>
            <th>Գին</th>
            <th>Կատեգորիա</th>
            <th style={{ textAlign: 'right' }}>Գործողություն</th>
          </tr>
        </thead>
        <tbody>
          {products.length > 0 ? (
            products.map((product) => (
              <tr key={product.id} className="table-row">
                <td>
                  <div className="img-container">
                    {product.image ? (
                      <img
                        src={`http://localhost:8000/storage/${product.image}`}
                        alt={product.title}
                        className="product-img"
                      />
                    ) : (
                      <div className="no-img">
                        <FiImage size={24} style={{ opacity: 0.5 }} />
                      </div>
                    )}
                  </div>
                </td>
                <td>
                  <div className="product-title-cell">
                    <span className="p-name">{product.title}</span>
                    <span className="p-id">ID: #{product.id}</span>
                  </div>
                </td>
                <td>
                  <div className="seller-info">
                    <span className="seller-name">{product.user?.name || "Անհայտ"}</span>
                    <span className="seller-email">{product.user?.email || ""}</span>
                  </div>
                </td>
                <td><span className="price-tag">{product.price} $</span></td>
                <td><span className="cat-badge">{product.category?.name || "---"}</span></td>
                <td>
                  <div className="actions-cell">
                    <Link href={`/edit-product/${product.id}`}>
                      <button className="action-btn edit" title="Խմբագրել">
                        <FiEdit2 size={16} />
                      </button>
                    </Link>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="action-btn delete"
                      title="Ջնջել"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="empty-row">Ցուցակը դատարկ է</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    {meta && meta.last_page > 1 && (
      <div className="pagination-container">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(prev => prev - 1)}
          className="pag-btn"
        >
          <FiChevronLeft /> Նախորդ
        </button>
        <span className="pag-info">
          Էջ {meta.current_page} / {meta.last_page}
        </span>
        <button
          disabled={currentPage === meta.last_page}
          onClick={() => setCurrentPage(prev => prev + 1)}
          className="pag-btn"
        >
          Հաջորդ <FiChevronRight />
        </button>
      </div>
    )}
  </div>
</div>

      <style jsx>{`
        .content-wrapper {
          padding: 30px;
          min-height: 100vh;
          background:
            radial-gradient(circle at 0% 0%, rgba(0, 210, 255, 0.08) 0%, transparent 60%),
            radial-gradient(circle at 100% 100%, rgba(79, 70, 229, 0.1) 0%, transparent 40%), #111427;
        }

        .products-card {
          background: #111827;
          border-radius: 24px;
          padding: 30px;
          border: 1px solid #1f2937;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        }

        .card-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .title-section {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .icon-badge {
          font-size: 20px;
          background: #1f2937;
          padding: 10px;
          border-radius: 12px;
          border: 1px solid #374151;
        }

        h3 {
          color: #fff;
          margin: 0;
          font-size: 1.4rem;
          font-weight: 700;
        }

        .add-product-btn {
          background: #00d2ff;
          color: #fff;
          border: none;
          padding: 10px 20px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }

        .add-product-btn:hover {
          background: #00b4db;
          box-shadow: 0 0 15px rgba(0, 210, 255, 0.4);
          transform: translateY(-2px);
        }

        .table-responsive {
          overflow-x: auto;
        }

        .premium-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0 10px;
        }

        .premium-table th {
          padding: 15px 20px;
          color: #64748b;
          text-align: left;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .table-row {
          background: #1f2937;
          transition: 0.3s;
        }

        .table-row:hover {
          background: #2d3748;
          transform: scale(1.005);
        }

        .table-row td {
          padding: 15px 20px;
          color: #e2e8f0;
          border-top: 1px solid #2d343633;
        }

        .table-row td:first-child { border-radius: 15px 0 0 15px; }
        .table-row td:last-child { border-radius: 0 15px 15px 0; }

        .img-container {
          width: 50px;
          height: 50px;
          border-radius: 10px;
          overflow: hidden;
          background: #0f172a;
          border: 1px solid #374151;
        }

        .product-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .no-img {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          font-size: 18px;
          opacity: 0.3;
        }

        .product-title-cell {
          display: flex;
          flex-direction: column;
        }

        .p-name {
          font-weight: 600;
          color: #fff;
        }

        .p-id {
          font-size: 11px;
          color: #64748b;
        }

        .price-tag {
          color: #00d2ff;
          font-weight: 700;
        }

        .cat-badge {
          background: rgba(56, 189, 248, 0.1);
          color: #38bdf8;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
        }

        .actions-cell {
          display: flex;
          gap: 15px;
          justify-content: flex-end;
        }

        .action-btn {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          transition: 0.2s;
          padding: 5px;
          border-radius: 8px;
        }

        .action-btn:hover {
          background: rgba(255, 255, 255, 0.05);
          transform: scale(1.2);
        }

        .empty-row {
          text-align: center;
          padding: 40px !important;
          color: #64748b;
        }

        @media (max-width: 768px) {
          .card-header-flex { flex-direction: column; gap: 20px; align-items: flex-start; }
          .add-product-btn { width: 100%; }
        }

        .pagination-container {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 15px;
          padding: 20px;
          border-top: 1px solid #374151;
          margin-top: 10px;
        }
        .pag-btn {
          padding: 8px 16px;
          background: #00d2ff;
          border: none;
          color: white;
          border-radius: 8px;
          cursor: pointer;
          transition: 0.3s;
        }
        .pag-btn:disabled {
          background: #374151;
          opacity: 0.5;
          cursor: not-allowed;
        }
        .pag-info {
          color: #9ca3af;
          font-size: 0.9rem;
        }

        .seller-info { display: flex; flex-direction: column; gap: 2px; }
        .seller-name { color: #fff; font-size: 0.9rem; font-weight: 500; }
        .seller-email { color: #9ca3af; font-size: 0.75rem; }

        .pagination-container { display: flex; justify-content: center; align-items: center; gap: 15px; padding: 20px; border-top: 1px solid #374151; margin-top: 10px; }
        .pag-btn { padding: 8px 16px; background: #00d2ff; border: none; color: white; border-radius: 8px; cursor: pointer; transition: 0.3s; }
        .pag-btn:disabled { background: #374151; opacity: 0.5; cursor: not-allowed; }
        .pag-info { color: #9ca3af; font-size: 0.9rem; }
      `}</style>
    </DashboardLayout>
  );
}
