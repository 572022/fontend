import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import ProductCard from "@/components/ProductCart";
import { FiPercent, FiStar, FiFilter, FiRefreshCw, FiCheck, FiDollarSign, FiClock, FiTrendingUp } from "react-icons/fi";

interface Product {
  sp_id: number;
  sp_ten: string;
  sp_anhbia: string;
  gia_min: number;
  gia_max: number;
  sale: boolean;
  rating: number;
}

type SortOption = "" | "newest" | "popular" | "price";

interface Filters {
  sale: boolean;
  rating: number[];
  minPrice: string;
  maxPrice: string;
  sort: SortOption;
}

const DanhMucProducts: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    sale: false,
    rating: [],
    minPrice: "",
    maxPrice: "",
    sort: "",
  });

  const toggleRating = (r: number) => {
    setFilters((prev) => ({
      ...prev,
      rating: prev.rating.includes(r)
        ? prev.rating.filter((v) => v !== r)
        : [...prev.rating, r],
    }));
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {};
      if (filters.sale) params.sale = 1;
      if (filters.rating.length) params.rating = filters.rating.join(",");
      if (filters.minPrice) params.from = filters.minPrice;
      if (filters.maxPrice) params.to = filters.maxPrice;
      if (filters.sort) params.sort = filters.sort;

      const url =
        Object.keys(params).length > 0
          ? `http://localhost:8080/api/user/sanpham/danhmuc/${id}/filter`
          : `http://localhost:8080/api/sanpham/danhmuc/${id}`;

      const res = await axios.get(url, { params });
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to load products", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, filters]);

  const applyFilters = () => fetchProducts();
  const resetFilters = () => {
    setFilters({ sale: false, rating: [], minPrice: "", maxPrice: "", sort: "" });
    fetchProducts();
  };

  // Format price
  const formatPrice = (price: string) => {
    if (!price) return "";
    return parseInt(price).toLocaleString('vi-VN') + 'đ';
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar filter */}
      <aside className="w-64 bg-white shadow-sm border-r border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
           
            <div>
              <h3 className="font-semibold text-gray-900 text-lg">Bộ lọc sản phẩm</h3>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Khuyến mãi */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Khuyến mãi</h4>
            <label className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-blue-50 transition-colors">
              <input
                type="checkbox"
                checked={filters.sale}
                onChange={() => setFilters((prev) => ({ ...prev, sale: !prev.sale }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex items-center gap-2">
                <span className="text-gray-700">Sản phẩm khuyến mãi</span>
              </div>
            </label>
          </div>

          {/* Lọc theo giá */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Khoảng giá</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  placeholder="Từ"
                  value={filters.minPrice}
                  onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value.replace(/\D/g, '') }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  placeholder="Đến"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value.replace(/\D/g, '') }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              {(filters.minPrice || filters.maxPrice) && (
                <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
                  Khoảng giá: {formatPrice(filters.minPrice)} - {formatPrice(filters.maxPrice)}
                </div>
              )}
            </div>
          </div>

          {/* Đánh giá */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Đánh giá</h4>
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((st) => (
                <label key={st} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-blue-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={filters.rating.includes(st)}
                    onChange={() => toggleRating(st)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <svg
                          key={s}
                          className={`w-4 h-4 ${s <= st ? "text-yellow-400" : "text-gray-300"}`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-sm text-gray-700">
                      {st} sao {st === 5 ? '' : 'trở lên'}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Sắp xếp */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Sắp xếp</h4>
            <div className="space-y-3">
              {[
                { v: "newest" as SortOption, t: "Mới nhất", icon: <FiClock className="text-gray-500" size={16} /> },
                { v: "popular" as SortOption, t: "Phổ biến", icon: <FiTrendingUp className="text-gray-500" size={16} /> },
                { v: "price" as SortOption, t: "Giá thấp đến cao", icon: <FiDollarSign className="text-gray-500" size={16} /> },
              ].map((o) => (
                <label key={o.v} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-blue-50 transition-colors">
                  <input
                    type="radio"
                    name="sort"
                    checked={filters.sort === o.v}
                    onChange={() => setFilters((prev) => ({ ...prev, sort: o.v }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <div className="flex items-center gap-2">
                    {o.icon}
                    <span className="text-gray-700">{o.t}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-md transition-colors flex items-center justify-center gap-2"
              onClick={applyFilters}
            >
              <FiCheck size={18} />
              Áp dụng bộ lọc
            </button>
            <button
              className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2.5 rounded-md transition-colors flex items-center justify-center gap-2"
              onClick={resetFilters}
            >
              <FiRefreshCw size={18} />
              Xóa bộ lọc
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Sản phẩm trong danh mục</h2>
              <p className="text-gray-600 mt-1">
                {loading ? "Đang tải..." : `Tìm thấy ${products.length} sản phẩm`}
              </p>
            </div>
            <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-md px-4 py-2">
              <span className="text-gray-700 font-medium">Sắp xếp:</span>
              <select
                className="font-medium text-gray-900 focus:outline-none bg-transparent"
                value={filters.sort}
                onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value as SortOption }))}
              >
                <option value="">Mặc định</option>
                <option value="newest">Mới nhất</option>
                <option value="popular">Phổ biến</option>
                <option value="price">Giá thấp đến cao</option>
              </select>
            </div>
          </div>

          {/* Active filters tags */}
          <div className="flex flex-wrap gap-2 mb-6">
            {filters.sale && (
              <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1.5 rounded-md text-sm font-medium">
                <FiPercent size={14} />
                Khuyến mãi
                <button
                  onClick={() => setFilters((prev) => ({ ...prev, sale: false }))}
                  className="ml-1 text-blue-500 hover:text-blue-700"
                >
                  ×
                </button>
              </span>
            )}
            {filters.rating.map(rating => (
              <span key={rating} className="inline-flex items-center  bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-md text-sm font-medium">
                <FiStar size={14} />
                {rating} sao 
                <button
                  onClick={() => toggleRating(rating)}
                  className=" text-yellow-500 hover:text-yellow-700"
                >
                  ×
                </button>
              </span>
            ))}
            {(filters.minPrice || filters.maxPrice) && (
              <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1.5 rounded-md text-sm font-medium">
                {formatPrice(filters.minPrice)} - {formatPrice(filters.maxPrice)}
                <button
                  onClick={() => setFilters((prev) => ({ ...prev, minPrice: "", maxPrice: "" }))}
                  className="ml-1 text-green-500 hover:text-green-700"
                >
                  ×
                </button>
              </span>
            )}
            {filters.sort && (
              <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1.5 rounded-md text-sm font-medium">
                {filters.sort === 'newest' ? 'Mới nhất' : filters.sort === 'popular' ? 'Phổ biến' : 'Giá thấp đến cao'}
                <button
                  onClick={() => setFilters((prev) => ({ ...prev, sort: "" }))}
                  className="ml-1 text-purple-500 hover:text-purple-700"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="mt-4 text-gray-600">Đang tải sản phẩm...</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Không tìm thấy sản phẩm</h3>
            <button
              onClick={resetFilters}
              className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {products.map((p) => (
                <ProductCard key={p.sp_id} product={p} />
              ))}
            </div>

            {/* Pagination */}
           <div className="mt-8 flex justify-center">
  <div className="flex items-center gap-0">
    <button className="px-3 py-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-l-md transition-colors text-sm font-medium">
      Trước
    </button>
    <button className="px-3 py-1.5 text-white bg-blue-600 border-b-2 border-blue-700 text-sm font-semibold">
      1
    </button>
    <button className="px-3 py-1.5 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-colors text-sm font-medium">
      2
    </button>
    <button className="px-3 py-1.5 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-colors text-sm font-medium">
      3
    </button>
    <button className="px-3 py-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors text-sm font-medium">
      ...
    </button>
    <button className="px-3 py-1.5 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-colors text-sm font-medium">
      10
    </button>
    <button className="px-3 py-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-r-md transition-colors text-sm font-medium">
      Sau
    </button>
  </div>
</div>
          </>
        )}
      </main>
    </div>
  );
};

export default DanhMucProducts;