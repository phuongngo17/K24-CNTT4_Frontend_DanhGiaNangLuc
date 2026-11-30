import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

export default function ProductsPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { showToast } = useToast();

    const urlQ = searchParams.get('q') || '';
    const urlCategory = searchParams.get('category') || '';
    const urlStatus = searchParams.get('status') || '';
    const rawPage = Number(searchParams.get('page') || 1);
    const safePage = !Number.isInteger(rawPage) || rawPage < 1 ? 1 : rawPage;

    const [searchTerm, setSearchTerm] = useState(urlQ);
    const [categories, setCategories] = useState([]);
    const [deleteTarget, setDeleteTarget] = useState(null);

    useEffect(() => {
        setSearchTerm(urlQ);
    }, [urlQ]);

    useEffect(() => {
        async function fetchCategories() {
            try {
                const res = await api.get('/categories');
                setCategories(res.data || []);
            } catch (err) {
                console.error('Lỗi khi tải danh mục:', err);
            }
        }
        fetchCategories();
    }, []);
    const {
        data: products,
        total,
        loading,
        error,
        refetch,
    } = useProductSearch({
        q: urlQ,
        category: urlCategory,
        status: urlStatus,
        page: safePage,
        limit: 10,
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            const trimmedSearch = searchTerm.trim();
            if (trimmedSearch !== urlQ) {
                updateUrlParams({ q: trimmedSearch, page: 1 });
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [searchTerm, urlQ]);

    const updateUrlParams = (newParams) => {
        const nextParams = new URLSearchParams(searchParams);

        Object.entries(newParams).forEach(([key, value]) => {
            if (value === '' || value === null || value === undefined) {
                nextParams.delete(key);
            } else {
                nextParams.set(key, String(value));
            }
        });

        setSearchParams(nextParams);
    };

    const handleCategoryChange = (e) => {
        const newCategory = e.target.value;
        updateUrlParams({ category: newCategory, page: 1 });
    };

    const handleStatusChange = (e) => {
        const newStatus = e.target.value;
        updateUrlParams({ status: newStatus, page: 1 });
    };

    const totalPages = Math.ceil(total / 10) || 1;

    const handlePrevPage = () => {
        if (safePage > 1) {
            updateUrlParams({ page: safePage - 1 });
        }
    };

    const handleNextPage = () => {
        if (safePage < totalPages) {
            updateUrlParams({ page: safePage + 1 });
        }
    };
    const handleEdit = (product) => {
        navigate(`/products/${product.id}/edit`);
    };

    const handleDeleteClick = (product) => {
        setDeleteTarget(product);
    };

    const handleCancelDelete = () => {
        setDeleteTarget(null);
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            await api.delete(`/products/${deleteTarget.id}`);
            showToast('Đã xoá sản phẩm');
            if (products.length === 1 && safePage > 1) {
                updateUrlParams({ page: safePage - 1 });
            } else {
                refetch();
            }
        } catch (err) {
            console.error('Lỗi khi xoá sản phẩm:', err);
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <main className="main-content">
            <div className="page-header">
                <h1 className="page-title">Sản phẩm</h1>
                <button
                    type="button"
                    data-testid="add-button"
                    className="btn btn-primary"
                    onClick={() => navigate('/products/new')}
                >
                    Thêm sản phẩm
                </button>
            </div>

            <div className="filter-bar">
                <div className="filter-item">
                    <input
                        type="text"
                        data-testid="search-input"
                        className="filter-input"
                        placeholder="Tìm theo tên hoặc SKU..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="filter-item">
                    <select
                        data-testid="category-filter"
                        className="filter-select"
                        value={urlCategory}
                        onChange={handleCategoryChange}
                    >
                        <option value="">Tất cả</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-item">
                    <select
                        data-testid="status-filter"
                        className="filter-select"
                        value={urlStatus}
                        onChange={handleStatusChange}
                    >
                        <option value="">Tất cả</option>
                        <option value="active">Đang kinh doanh</option>
                        <option value="inactive">Ngừng kinh doanh</option>
                    </select>
                </div>
            </div>

            {loading && (
                <div className="state-container">
                    <div data-testid="loading" className="loading-spinner"></div>
                    <p>Đang tải danh sách sản phẩm...</p>
                </div>
            )}

            {!loading && error && (
                <div className="state-container">
                    <p data-testid="error-message" className="error-message">
                        {error}
                    </p>
                    <button
                        type="button"
                        data-testid="retry-button"
                        className="btn btn-primary"
                        onClick={refetch}
                    >
                        Thử lại
                    </button>
                </div>
            )}

            {!loading && !error && products.length === 0 && (
                <div className="state-container">
                    <p data-testid="empty-state" className="empty-state">
                        Không có sản phẩm nào
                    </p>
                </div>
            )}

            {!loading && !error && products.length > 0 && (
                <>
                    <ProductTable
                        products={products}
                        onEdit={handleEdit}
                        onDelete={handleDeleteClick}
                    />

                    <div data-testid="pagination" className="pagination">
                        <button
                            type="button"
                            data-testid="page-prev"
                            className="btn btn-secondary btn-sm"
                            disabled={safePage <= 1}
                            onClick={handlePrevPage}
                        >
                            Trước
                        </button>
                        <span data-testid="page-current" className="page-info">
                            {safePage} / {totalPages}
                        </span>
                        <button
                            type="button"
                            data-testid="page-next"
                            className="btn btn-secondary btn-sm"
                            disabled={safePage >= totalPages}
                            onClick={handleNextPage}
                        >
                            Sau
                        </button>
                    </div>
                </>
            )}
            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                title="Xác nhận xoá sản phẩm"
                message={`Bạn có chắc chắn muốn xoá sản phẩm "${deleteTarget?.name}" (SKU: ${deleteTarget?.sku}) không? Thao tác này không thể hoàn tác.`}
                onCancel={handleCancelDelete}
                onConfirm={handleConfirmDelete}
            />
        </main>
    );
}
