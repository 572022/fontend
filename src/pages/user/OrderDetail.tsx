import React, { useEffect, useState } from "react";
import { useParams,useNavigate  } from "react-router-dom";
import axios from "axios";
import {
  HiArrowLeft,
  HiOutlineClock,
  HiOutlineLocationMarker,
} from "react-icons/hi";

// ------------------ Interface ------------------
interface DonHangChiTiet {
  ctdh_id: number;
  dh_id: number;
  sp_id: number;
  sp_ten: string;
  sp_anhbia: string;
  mausac: string;
  kichco: string;
  so_luong: number;
  don_gia: number;
  thanh_tien: number;
}

interface DonHang {
  dh_id: number;
  user_id: number;
  ngay_dat: string;
  tong_tien: number;
  ngay_giao: string;
  phivanchuyen: number;
  phuongthuctt: string;
  ghichu: string;
  trangthai: string;
  diachigiao: string;
  chitiet: DonHangChiTiet[];
}

// ------------------ Data phụ ------------------
const CancelReasons = [
  "Không cần nữa",
  "Thay đổi phương thức thanh toán",
  "Chi phí cao",
  "Có giá tốt hơn",
  "Cần thay đổi địa chỉ đơn hàng",
  "Người bán yêu cầu hủy đơn",
];

// ------------------ Component chính ------------------
export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<DonHang | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");
  const navigate = useNavigate();

  // ---------- Lấy đơn hàng ----------
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    axios
      .get<DonHang>(`http://localhost:8080/api/checkout/${id}`)
      .then((res) => {
        setOrder(res.data);
        setError("");
      })
      .catch((err) => {
        console.error("Lỗi khi fetch đơn hàng:", err);
        setError("Không thể tải đơn hàng");
        setOrder(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // ---------- Dịch trạng thái ----------
  const getStatusText = (status: string) => {
    switch (status) {
      case "Pending":
        return "chờ xử lý";
      case "Completed":
        return "đã giao";
      case "Canceled":
        return "đã hủy";
      case "Refunded":
        return "đang giao";
      default:
        return status.toLowerCase();
    }
  };

  // ---------- Hủy đơn hàng ----------
const handleCancelOrder = () => {
  if (!selectedReason) {
    alert("Vui lòng chọn lý do hủy đơn");
    return;
  }

 axios
  .post(`http://localhost:8080/api/checkout/${id}/cancel`, { reason: selectedReason })
  .then(() => {
    alert("Đơn hàng đã được hủy!");
    setShowCancelModal(false);
    
    if (order) setOrder({ ...order, trangthai: "đã hủy" });
  })
  .catch((err) => console.error("Lỗi hủy đơn:", err));

};


  // ---------- Render ----------
  if (loading)
    return <p className="text-center mt-10 text-gray-600">Đang tải...</p>;
  if (error)
    return <p className="text-center text-red-600 mt-10">{error}</p>;
  if (!order)
    return <p className="text-center mt-10 text-gray-600">Không tìm thấy đơn hàng</p>;

  return (
    <div className="mx-auto p-4 w-[80%] space-y-6 text-left bg-[#f9fafb]">
      {/* --- Thông tin đơn hàng --- */}
      <h1 className="text-2xl flex items-center gap-2 font-semibold text-gray-800">
      <HiArrowLeft
              className="text-gray-600 cursor-pointer text-2xl hover:text-amber-4     00"
              onClick={() => navigate("/pages/user/Management_order")}
            />        Đã đặt hàng
      </h1>

      {/* Ngày dự kiến */}
      <p className="flex items-center gap-2 text-gray-700">
        <HiOutlineClock className="text-yellow-500" />
        <strong>Ngày dự kiến:</strong>{" "}
        {order.ngay_giao
          ? new Date(order.ngay_giao).toLocaleString()
          : "Chưa có"}
      </p>

      {/* Giao hàng đúng hạn */}
      <p className="flex items-center gap-2 text-gray-600 bg-white p-3 rounded shadow-sm">
        <HiOutlineClock className="text-yellow-500" />
        Dịch vụ giao hàng đúng hạn, cam kết sẽ có lần đến giao chậm nhất là{" "}
        {order.ngay_giao
          ? new Date(order.ngay_giao).toLocaleString()
          : "Chưa có"}
      </p>

      {/* Thông tin người nhận */}
      <div className="p-4 space-y-2 rounded bg-white shadow-sm">
        <p className="text-gray-700">
          <strong>Trạng thái:</strong>{" "}
          <span className="text-blue-600 font-medium">
            {getStatusText(order.trangthai)}
          </span>
        </p>

        <p className="flex items-center gap-2 text-gray-800">
          <HiOutlineLocationMarker className="text-red-500" />
          <strong>Tên người nhận:</strong> Người nhận (SĐT ẩn)
        </p>

        <p className="text-gray-800">
          <strong>Địa chỉ:</strong> {order.diachigiao}
        </p>

        <button
          className="text-blue-600 hover:underline text-sm"
          onClick={() => alert("Thay đổi địa chỉ")}
        >
          Thay đổi địa chỉ
        </button>
      </div>

      {/* --- Danh sách sản phẩm --- */}
      <div className="space-y-4 bg-white rounded shadow-sm p-3">
        {order.chitiet.map((item) => (
          <div
            key={item.ctdh_id}
            className="flex items-center gap-4 border-b pb-3 hover:bg-gray-50 transition"
          >
            <img
              src={`http://localhost:8080/img/${item.sp_anhbia}`}
              alt={item.sp_ten}
              className="w-24 h-24 object-cover rounded border"
            />
            <div className="flex-1 space-y-1 text-gray-700">
              <p className="font-semibold text-black">{item.sp_ten}</p>
              <div className="flex gap-4">
                <span>Màu sắc: {item.mausac}</span>
                <span>Kích cỡ: {item.kichco}</span>
              </div>
              <div className="flex justify-between">
                <p>Số lượng: {item.so_luong}</p>
                <p className="text-green-600 font-medium">
                  {item.thanh_tien.toLocaleString()} VNĐ
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- Hành động --- */}
      <div className="flex gap-4">
        <button
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          onClick={() => alert("Liên hệ người bán")}
        >
          Liên hệ người bán
        </button>
        <button
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          onClick={() => setShowCancelModal(true)}
        >
          Hủy đơn hàng
        </button>
      </div>

      {/* --- Modal hủy đơn --- */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded w-[400px] space-y-4 shadow-lg">
            <h3 className="text-lg font-semibold">Chọn lý do hủy đơn</h3>

            {CancelReasons.map((reason) => (
              <label key={reason} className="flex items-center gap-2 text-gray-700">
                <input
                  type="radio"
                  name="cancelReason"
                  value={reason}
                  checked={selectedReason === reason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                />
                {reason}
              </label>
            ))}

            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                onClick={() => setShowCancelModal(false)}
              >
                Đóng
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                onClick={handleCancelOrder}
              >
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
