import { useState, useEffect } from "react";
import { Outlet, useParams, useNavigate, useLocation } from "react-router-dom";

export default function DanhMucLayout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [filters, setFilters] = useState({
    sale: false,
    sort: "",
    rating: [] as number[],
    minPrice: "",
    maxPrice: "",
  });

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setFilters({
      sale: q.get("sale") === "1",
      sort: q.get("sort") || "",
      rating: q.get("rating")
        ? q.get("rating")!.split(",").map(Number)
        : [],
      minPrice: q.get("from") || "",
      maxPrice: q.get("to") || "",
    });
  }, [location.search]);

  const applyFilters = () => {
    const q = new URLSearchParams();
    if (filters.sale) q.set("sale", "1");
    if (filters.sort) q.set("sort", filters.sort);
    if (filters.rating.length) q.set("rating", filters.rating.join(","));
    if (filters.minPrice) q.set("from", filters.minPrice);
    if (filters.maxPrice) q.set("to", filters.maxPrice);

    navigate(`/pages/user/danhmuc/${id}?${q.toString()}`);
  };

  const toggleRating = (s: number) => {
    setFilters(prev => {
      const has = prev.rating.includes(s);
      return {
        ...prev,
        rating: has ? prev.rating.filter(x => x !== s) : [...prev.rating, s],
      };
    });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* SIDEBAR */}
      <aside className="w-[260px] bg-white border-r shadow-sm p-4 space-y-6">
        <h3 className="text-lg font-bold">Bộ lọc</h3>

        {/* SALE */}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={filters.sale}
            onChange={() =>
              setFilters(p => ({ ...p, sale: !p.sale }))
            }
          />
          <span>Khuyến mãi</span>
        </label>

        {/* PRICE */}
        <div>
          <h4 className="font-semibold text-sm">Giá</h4>
          <input
            placeholder="Từ"
            value={filters.minPrice}
            onChange={e => setFilters(p => ({ ...p, minPrice: e.target.value }))}
            className="border p-2 w-full mb-2"
          />
          <input
            placeholder="Đến"
            value={filters.maxPrice}
            onChange={e => setFilters(p => ({ ...p, maxPrice: e.target.value }))}
            className="border p-2 w-full"
          />
        </div>

        {/* RATING */}
        <div>
          <h4 className="font-semibold text-sm">Đánh giá</h4>
          {[5,4,3,2,1].map(st => (
            <label key={st} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.rating.includes(st)}
                onChange={() => toggleRating(st)}
              />
              {st} sao trở lên
            </label>
          ))}
        </div>

        {/* SORT */}
        <div>
          <h4 className="font-semibold text-sm">Sắp xếp</h4>
          {[
            { v: "newest", t: "Mới nhất" },
            { v: "popular", t: "Phổ biến" },
            { v: "price", t: "Giá thấp đến cao" },
          ].map(o => (
            <label key={o.v} className="flex items-center gap-2">
              <input
                type="radio"
                name="sort"
                checked={filters.sort === o.v}
                onChange={() =>
                  setFilters(p => ({ ...p, sort: o.v }))
                }
              />
              {o.t}
            </label>
          ))}
        </div>

        <button className="bg-blue-600 text-white w-full py-2 rounded" onClick={applyFilters}>
          Áp dụng
        </button>
      </aside>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
