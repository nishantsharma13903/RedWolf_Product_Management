import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";

import ProductSearch from "../components/ProductSearch";
import ProductTable from "../components/ProductTable";
import productService from "../services/product.services";
import ConfirmDialog from "../../../components/common/ConfirmDialog";

import type { Product } from "../types/product.types";

function ProductListPage() {
  const pageSize = 10;
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await productService.getProducts(page, pageSize, searchTerm.trim());
        if (cancelled) return;

        setProducts(result.products);
        setTotalItems(result.totalItems);
        setTotalProducts(result.totalProducts);
        setTotalPages(result.totalPages);
        if (result.page !== page) setPage(result.page);
      } catch {
        if (!cancelled) setError("Failed to fetch products.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [page, pageSize, refresh, searchTerm]);

  const pageCount = Math.max(totalPages, 1);
  const rangeStart = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, totalItems);

  const handleDelete = async () => {
    if (selectedProductId === null) return;

    try {
      setDeleting(true);
      await productService.deleteProduct(selectedProductId);

      if (products.length === 1 && page > 1) setPage(page - 1);
      else setRefresh((value) => value + 1);
      setSelectedProductId(null);
    } catch {
      toast.error("Unable to delete product. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading && products.length === 0) {
    return <div className="py-20 text-center text-gray-500">Loading products...</div>;
  }

  if (error && products.length === 0) {
    return <div className="py-20 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage your products here.</p>
        </div>

        <Link to="/products/new" className="primary-button">
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      <div className="panel stat-card">
        <p className="stat-label">Total Products</p>
        <h2 className="stat-value">{totalProducts}</h2>
      </div>

      <ProductSearch
        searchTerm={searchTerm}
        onSearchChange={(value) => {
          setSearchTerm(value);
          setPage(1);
        }}
      />

      <div>
        {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
        <ProductTable products={products} onDelete={setSelectedProductId} />
        {totalItems > 0 && (
          <div className="panel pagination-bar">
            <span>Showing {rangeStart}–{rangeEnd} of {totalItems} products</span>
            <div className="pagination-controls" aria-label="Product list pages">
              <button
                type="button"
                className="pagination-button"
                aria-label="Previous page"
                disabled={page === 1 || loading}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  aria-current={pageNumber === page ? "page" : undefined}
                  className={`pagination-button${pageNumber === page ? " active" : ""}`}
                  disabled={loading}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                className="pagination-button"
                aria-label="Next page"
                disabled={page === pageCount || loading}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={selectedProductId !== null}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setSelectedProductId(null)}
      />
    </div>
  );
}

export default ProductListPage;
