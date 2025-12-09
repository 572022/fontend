import React from "react";

interface ReviewFilterProps {
  avgRating: number;
  total: number;
  starCounts: number[];
  filterStar: 0 | 1 | 2 | 3 | 4 | 5;
  setFilterStar: React.Dispatch<React.SetStateAction<0 | 1 | 2 | 3 | 4 | 5>>;
}

export default function ReviewFilter({
  avgRating,
  total,
  starCounts,
  filterStar,
  setFilterStar,
}: ReviewFilterProps) {
  const stars = [5, 4, 3, 2, 1] as const;

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4">
      {/* Tổng điểm trung bình */}
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold">{avgRating.toFixed(1)}</span>
        <span className="flex text-yellow-400">
          {Array.from({ length: Math.round(avgRating) }).map((_, i) => (
            <span key={i}>★</span>
          ))}
        </span>
        <span className="text-gray-500">({total} đánh giá)</span>
      </div>

      {/* Bộ lọc sao */}
      <div className="flex gap-2 mt-2 md:mt-0">
        <button
          className={`px-2 py-1 border border-gray-300 rounded text-gray-700 ${
            filterStar === 0 ? "bg-yellow-400 text-white" : "bg-white"
          }`}
          onClick={() => setFilterStar(0)}
        >
          Tất cả
        </button>

        {stars.map((s, i) => (
          <button
            key={s}
            className={`flex items-center gap-1 px-2 py-1 border rounded ${
              filterStar === s ? "bg-yellow-400 text-white border-yellow-400" : "border-gray-300 text-gray-700 bg-white"
            }`}
            onClick={() => setFilterStar(s as 0 | 1 | 2 | 3 | 4 | 5)}
          >
            <span className="text-yellow-400">{"★".repeat(s)}</span>
            <span className="text-gray-500">({starCounts[i]})</span>
          </button>
        ))}
      </div>
    </div>
  );
}
