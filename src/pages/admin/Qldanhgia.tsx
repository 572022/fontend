import React, { useEffect, useState } from "react";

interface AdminReview {
  review_id: number;
  dh_id: number;
  diem: number;
  image?: string;
  tieude?: string;
  noi_dung?: string;
  ngay_tao: string;
  traloi?: string;
  user_name: string;
  user_email: string;
  product_name: string;
  hidden?: boolean;
}

export default function Qldanhgia() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [replyText, setReplyText] = useState<{ [key: number]: string }>({});
  const [showReplyInput, setShowReplyInput] = useState<{ [key: number]: boolean }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8080/api/admin/reviews")
      .then(res => res.json())
      .then(data => {
        console.log("API /reviews response:", data);
        setReviews(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);

  const handleReply = async (review_id: number) => {
    const text = replyText[review_id];
    if (!text?.trim()) return;
    try {
      await fetch(`http://localhost:8080/api/admin/reviews/${review_id}/reply`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: text }),
      });
      setReviews(prev =>
        prev.map(r => (r.review_id === review_id ? { ...r, traloi: text } : r))
      );
      setReplyText(prev => ({ ...prev, [review_id]: "" }));
      setShowReplyInput(prev => ({ ...prev, [review_id]: false }));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleHidden = async (review_id: number) => {
    try {
      await fetch(`http://localhost:8080/api/admin/reviews/${review_id}/toggle-hidden`, {
        method: "PUT",
      });
      setReviews(prev =>
        prev.map(r => (r.review_id === review_id ? { ...r, hidden: !r.hidden } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const toggleReplyInput = (review_id: number) => {
    setShowReplyInput(prev => ({ ...prev, [review_id]: !prev[review_id] }));
  };

  const formatDate = (date: string) => new Date(date).toLocaleDateString("vi-VN");

  const renderStars = (diem: number) => (
    <div className="flex">
      {[...Array(5)].map((_, idx) => (
        <span key={idx} className={idx < diem ? "text-yellow-500" : "text-gray-300"}>★</span>
      ))}
    </div>
  );

  if (loading) return (
    <div className="p-4 text-center">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <p className="mt-2 text-gray-600">Đang tải dữ liệu...</p>
    </div>
  );

return (
  <div className="p-6">
    <h2 className="text-2xl font-semibold text-gray-900 mb-6">Quản lý Đánh giá</h2>

    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="p-4 text-left text-sm font-medium text-gray-700">Khách hàng</th>
              <th className="p-4 text-left text-sm font-medium text-gray-700">Đánh giá & Ảnh</th>
              <th className="p-4 text-left text-sm font-medium text-gray-700">Nội dung & Phản hồi</th>
              <th className="p-4 text-left text-sm font-medium text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {reviews.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-400">
                  <div className="flex flex-col items-center">
                    <svg className="w-12 h-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p>Không có đánh giá nào</p>
                  </div>
                </td>
              </tr>
            ) : reviews.map(r => (
              <tr key={r.review_id} className="border-b hover:bg-gray-50/50 transition-colors">
                {/* Khách hàng */}
                <td className="p-4">
                  <div className="space-y-2">
                    <div>
                      <div className="font-medium text-gray-900">{r.user_name}</div>
                      <div className="text-sm text-gray-500">{r.user_email}</div>
                    </div>
                   
                    <div className="text-sm text-gray-400">{formatDate(r.ngay_tao)}</div>
                  </div>
                </td>

                {/* Điểm & Ảnh */}
                <td className="p-4">
                  <div className="space-y-3">
                    {r.product_name && (
  <div className="text-sm text-gray-500 mt-1">Sản phẩm: {r.product_name}</div>
)}
                    <div className="flex items-center gap-2">
                     
                      <div className="flex">{renderStars(r.diem)}</div>
                      <span className="font-semibold text-gray-900">{r.diem}/5</span>
                    </div>
                    {r.image && (
                      <img 
                        src={`http://localhost:8080/img/${r.image}`} 
                        alt="Sản phẩm" 
                        className="w-10 h-10 object-cover  border border-gray-200" 
                      />
                    )}
                  </div>
                </td>

                {/* Nội dung + phản hồi */}
                <td className="p-4">
                  <div className="space-y-3">
                    {r.tieude && (
                      <div className="font-medium text-gray-900">{r.tieude}</div>
                    )}
                    <div className="text-gray-700">{r.noi_dung}</div>
                    
                    {r.traloi ? (
                      <div className="bg-blue-50 border-l-4 border-blue-500 rounded-r px-4 py-3">
                        <div className="text-sm font-medium text-gray-900 mb-1">Phản hồi của quản trị viên</div>
                        <div className="text-gray-700">{r.traloi}</div>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-400 italic">Chưa có phản hồi</div>
                    )}

                    {showReplyInput[r.review_id] && (
                      <div className="space-y-2 mt-3">
                        <textarea
                          value={replyText[r.review_id] || ""}
                          onChange={e => setReplyText(prev => ({ ...prev, [r.review_id]: e.target.value }))}
                          placeholder="Nhập phản hồi của bạn..."
                          className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                          rows={3}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleReply(r.review_id)}
                            disabled={!replyText[r.review_id]?.trim()}
                            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Gửi phản hồi
                          </button>
                          <button
                            onClick={() => toggleReplyInput(r.review_id)}
                            className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            Hủy
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </td>

                {/* Thao tác */}
                <td className="p-4">
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => toggleHidden(r.review_id)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                        r.hidden 
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200" 
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200"
                      }`}
                    >
                      {r.hidden ? "Hiện lại" : "Ẩn đánh giá"}
                    </button>

                    <button
                      onClick={() => toggleReplyInput(r.review_id)}
                      className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
                    >
                      {showReplyInput[r.review_id] ? "Đóng" : "Phản hồi"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
}
