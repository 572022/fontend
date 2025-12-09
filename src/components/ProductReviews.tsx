import { useEffect, useState } from "react";
import axios from "axios";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";

interface ReviewItemType {
  review_id: number;
  dh_id: number;
  review_diem: number;
  review_tieude: string;
  review_noidung: string;
  review_ngaytao: string;
  review_traloi?: string;
  review_image?: string;

  user_id: number;
  user_name: string;

  sp_ten: string;
  kichco?: string;
  mausac?: string;
}

interface ProductReviewsProps {
  sp_id: number;
}

export default function ProductReviews({ sp_id }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<ReviewItemType[]>([]);
  const [filterStar, setFilterStar] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [avgRating, setAvgRating] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const reviewsPerPage = 3;

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/review/product/${sp_id}`);
        const data: ReviewItemType[] = Array.isArray(res.data) ? res.data : [];

        setReviews(data);

        if (data.length > 0) {
          const avg = data.reduce((sum, r) => sum + r.review_diem, 0) / data.length;
          setAvgRating(Number(avg.toFixed(1)));
        } else {
          setAvgRating(0);
        }
      } catch (err) {
        console.error("Lỗi khi fetch review:", err);
        setReviews([]);
        setAvgRating(0);
      }
    };

    fetchReviews();
  }, [sp_id]);

  // Filter
  const filteredReviews = filterStar === 0 ? reviews : reviews.filter(r => r.review_diem === filterStar);

  // Pagination
  const totalPages = Math.ceil(filteredReviews.length / reviewsPerPage);
  const displayedReviews = filteredReviews.slice(
    (currentPage - 1) * reviewsPerPage,
    currentPage * reviewsPerPage
  );

  const starCounts = [5, 4, 3, 2, 1].map(s => reviews.filter(r => r.review_diem === s).length);

  const handlePrev = () => setCurrentPage(prev => Math.max(prev - 1, 1));
  const handleNext = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const handleStarClick = (star: 0 | 1 | 2 | 3 | 4 | 5) => {
    setFilterStar(star);
    setCurrentPage(1); // reset page khi đổi filter
  };

  return (
    <div className="mt-6">

      {/* Header trung bình + filter */}
      <div className="items-center justify-between mb-4 bg-[#fffbf8] p-3 border border-[#f9ede5] gap-2">
        <h1 className="m-2 text-lg font-bold  text-left">Đánh giá sản phẩm: </h1>

           <div className="">

        <div className="flex items-center gap-1 ">
  {Array.from({ length: 5 }, (_, i) => {
    const starValue = i + 1;
    if (avgRating >= starValue) return <FaStar key={i} className="text-yellow-400" />;
    else if (avgRating >= starValue - 0.5) return <FaStarHalfAlt key={i} className="text-yellow-400" />;
    else return <FaRegStar key={i} className="text-gray-300" />;
  })}
  <span className="ml-2 text-lg font-bold text-[#ee4d2d]">
    
    {avgRating.toFixed(1)} trên 5</span>
</div>
        <div className="flex gap-2 flex-wrap m-3">
          <button
            onClick={() => handleStarClick(0)}
            className={`px-3 py-1 rounded font-medium ${filterStar === 0 ? 'bg-[#ee4d2d] text-white' : 'bg-white border border-gray-300'}`}
          >
            Tất cả
          </button>
          {starCounts.map((count, index) => {
            const star = 5 - index as 1 | 2 | 3 | 4 | 5;
            return (
              <button
                key={index}
                className={`px-3 py-1 rounded font-medium ${filterStar === star ? 'bg-[#ee4d2d] text-white' : 'bg-white border border-gray-300'}`}
                onClick={() => handleStarClick(star)}
              >
                {star} sao ({count})
              </button>
            );
          })}
        </div>
      </div>
      </div>
      {/* Danh sách review */}
      <div className="space-y-4">
        {displayedReviews.length === 0 ? (
          <p>Chưa có đánh giá nào.</p>
        ) : (
          displayedReviews.map(r => (
            <div key={r.review_id} className="border-b border-gray-300 p-3">
              {/* User info */}
              <div className="flex items-center gap-2 mb-2">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm text-gray-500 m-2">
                  {r.user_name[0]}
                </div>
                <div className="text-left">
                  <p className="font-medium">{r.user_name}</p>
                  <span className="text-yellow-400">{'★'.repeat(r.review_diem)}</span>
                  <div className="flex items-center text-sm text-gray-500 gap-1">
                    <span>{new Date(r.review_ngaytao).toLocaleDateString()}</span>
                    <span>{r.kichco && `, Size: ${r.kichco}`}</span>
                    <span>{r.mausac && `, Màu: ${r.mausac}`}</span>
                  </div>
                </div>
              </div>

              {/* Nội dung */}
              <div className="text-left px-2 mb-2"><span className="text-gray-400">Mô tả:</span> {r.review_noidung}</div>

              {/* Ảnh */}
              {r.review_image && (
                <img src={`http://localhost:8080/img/${r.review_image}`} alt="" className="w-30 h-30 object-cover rounded m-3" />
              )}

              {/* Phản hồi người bán */}
              {r.review_traloi && (
                <div className="pl-4 border-l-2 border-gray-300 text-gray-600 bg-gray-50">
                  Phản hồi người bán: {r.review_traloi}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-4 text-gray-700">
          <button onClick={handlePrev} disabled={currentPage === 1} className="px-3 py-1 border rounded disabled:opacity-50">&#60;</button>
          <span>Trang {currentPage}/{totalPages}</span>
          <button onClick={handleNext} disabled={currentPage === totalPages} className="px-3 py-1 border rounded disabled:opacity-50">  &#62;</button>
        </div>
      )}
    </div>
  );
}
