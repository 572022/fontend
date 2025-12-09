import { useEffect, useState } from "react";
import axios from "axios";

interface Review {
  review_id: number;
  dh_id: number;
  review_diem: number;
  review_image?: string;
  review_tieude?: string;
  review_noidung?: string;
  review_ngaytao: string;
  review_traloi?: string;
}

interface FullReviewButtonProps {
  dh_id: number;
  existingReview?: Review;
  onSuccess: (dh_id: number) => void;
}

export default function FullReviewButton({
  dh_id,
  existingReview,
  onSuccess,
}: FullReviewButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [review, setReview] = useState<Review | null>(existingReview || null);

  const [rating, setRating] = useState(existingReview?.review_diem || 0);
  const [title, setTitle] = useState(existingReview?.review_tieude || "");
  const [content, setContent] = useState(existingReview?.review_noidung || "");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  // Sync khi existingReview thay đổi
  useEffect(() => {
    if (existingReview) {
      setReview(existingReview);
      setRating(existingReview.review_diem);
      setTitle(existingReview.review_tieude || "");
      setContent(existingReview.review_noidung || "");
    }
  }, [existingReview]);

  // Fetch review nếu chưa có
  const fetchReview = async () => {
    try {
      const res = await axios.get<Review>(`http://localhost:8080/api/review/${dh_id}`);
      setReview(res.data);
      setRating(res.data.review_diem);
      setTitle(res.data.review_tieude || "");
      setContent(res.data.review_noidung || "");
      onSuccess(dh_id);
    } catch {
      setReview(null);
    }
  };

  const openModal = async () => {
    if (!existingReview) await fetchReview();
    setShowModal(true);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("review_diem", rating.toString());
      formData.append("review_tieude", title);
      formData.append("review_noidung", content);
      if (file) formData.append("review_image", file);
      if (!review) formData.append("dh_id", dh_id.toString());

      const url = review
        ? `http://localhost:8080/api/review/${review.review_id}`
        : "http://localhost:8080/api/review";

      const method = review ? "put" : "post";

      const res = await axios({
        method,
        url,
        data: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      setReview(res.data);
      onSuccess(dh_id);
      setShowModal(false);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data || "Lỗi khi lưu đánh giá");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={openModal}
        className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
      >
        {existingReview ? "Cập nhật đánh giá" : "Đánh giá chi tiết"}
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
          <div className="bg-white p-4 rounded w-96 shadow">
            <h2 className="font-bold text-lg mb-2">
              {review ? "Cập nhật đánh giá" : "Viết đánh giá"}
            </h2>

            {/* Rating */}
            <div className="flex gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`text-2xl cursor-pointer ${
                    rating >= star ? "text-yellow-400" : "text-gray-300"
                  }`}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>

            <input
              className="border p-2 w-full mb-2"
              placeholder="Tiêu đề"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              className="border p-2 w-full h-24 mb-2"
              placeholder="Nội dung đánh giá"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mb-2"
            />

            <div className="flex justify-end gap-3 mt-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-3 py-1 border rounded"
              >
                Hủy
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-3 py-1 bg-blue-600 text-white rounded"
              >
                {loading ? "Đang lưu..." : "Lưu đánh giá"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
