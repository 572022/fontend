import { useEffect, useState } from "react";
import axios from "axios";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import SoldCount from "./SoldCount";
interface ProductStatsProps {
  sp_id: number;
}

export default function ProductStats({ sp_id }: ProductStatsProps) {
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [totalSold, setTotalSold] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/review/product/${sp_id}`);
        const reviews = Array.isArray(res.data) ? res.data : [];

        setTotalReviews(reviews.length);

        if (reviews.length > 0) {
          const avg = reviews.reduce((sum, r) => sum + r.review_diem, 0) / reviews.length;
          setAvgRating(Number(avg.toFixed(1)));
        } else {
          setAvgRating(0);
        }

        // Lấy số lượt bán từ review đầu tiên (giả sử backend trả kèm trong mỗi review)
        const totalSoldFromData = reviews[0]?.so_luot_ban || 0;
        setTotalSold(totalSoldFromData);
      } catch (err) {
        console.error("Lỗi khi fetch thống kê:", err);
        setAvgRating(0);
        setTotalReviews(0);
        setTotalSold(0);
      }
    };

    fetchStats();
  }, [sp_id]);

  return (
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-1">
        <span className="ml-2 font-bold text-[#ee4d2d]">{avgRating.toFixed(1)} / 5</span>
        {Array.from({ length: 5 }, (_, i) => {
          const starValue = i + 1;
          if (avgRating >= starValue) return <FaStar key={i} className="text-yellow-400" />;
          else if (avgRating >= starValue - 0.5) return <FaStarHalfAlt key={i} className="text-yellow-400" />;
          else return <FaRegStar key={i} className="text-gray-300" />;
        })}
      </div>

      <div className="text-gray-700 font-medium">Bình luận {totalReviews} </div>

      <div className="text-gray-700 font-medium"><SoldCount sp_id={sp_id} /> </div>
    </div>
  );
}
