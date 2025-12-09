interface Review {
  review_id: number;
  diem: number;
  tieude: string;
  noi_dung: string;
  ngay_tao: string;
  traloi?: string;
  user_name: string;
  avatar?: string;
  sp_ten: string;
  mausac?: string;
  kichco?: string;
  images?: string[];
  videos?: string[];
}

interface ReviewItemProps {
  review: Review;
}

export default function ReviewItem({ review }: ReviewItemProps) {
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "" : d.toLocaleDateString();
  };

  const getImageUrl = (path: string) => {
    if (!path) return "";
    return path.startsWith("http")
      ? path
      : `http://localhost:8080/img/review/${path}`;
  };

  return (
    <div className="border p-4 rounded shadow-sm bg-white">
      {/* User info */}
      <div className="flex items-center gap-3">
        <img
          src={review.avatar ? getImageUrl(review.avatar) : "/default-avatar.png"}
          alt={review.user_name}
          className="w-10 h-10 rounded-full object-cover border"
        />
        <div className="flex flex-col">
          <span className="font-semibold">{review.user_name}</span>
          <span className="text-yellow-500 text-sm">{"★".repeat(review.diem)}</span>
          <span className="text-gray-400 text-xs">{formatDate(review.ngay_tao)}</span>
        </div>
      </div>

      {/* Product info */}
      <div className="mt-2 text-gray-600 text-sm">
        <span>{review.sp_ten}</span>
        {review.kichco && <span> • Size: {review.kichco}</span>}
        {review.mausac && <span> • Màu: {review.mausac}</span>}
      </div>

      {/* Title */}
      {review.tieude && (
        <div className="mt-2 font-medium text-gray-800">{review.tieude}</div>
      )}

      {/* Content */}
      <div className="mt-1 text-gray-700">{review.noi_dung}</div>

      {/* Images */}
      {review.images && review.images.length > 0 && (
        <div className="flex gap-2 mt-3 overflow-x-auto">
          {review.images.map((img, i) => (
            <img
              key={i}
              src={getImageUrl(img)}
              alt=""
              className="w-20 h-20 rounded object-cover border"
            />
          ))}
        </div>
      )}

      {/* Videos */}
      {review.videos && review.videos.length > 0 && (
        <div className="flex gap-2 mt-3 overflow-x-auto">
          {review.videos.map((vid, i) => (
            <video
              key={i}
              src={getImageUrl(vid)}
              controls
              className="w-32 h-32 rounded border bg-black"
            />
          ))}
        </div>
      )}

      {/* Seller reply */}
      {review.traloi && (
        <div className="mt-3 p-3 bg-gray-50 border-l-4 border-gray-300 text-gray-700">
          <span className="font-medium">Phản hồi người bán:</span> {review.traloi}
        </div>
      )}
    </div>
  );
}
