import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { CancelOrderModal } from "@/components/CancelOrderModal";
import FullReviewButton from "@/components/FullReviewButton";
interface OrderItem {
  ctdh_id: number;
  sp_id: number;
  sp_ten: string;
  sp_anhbia: string;
  mauSac: string;
  kichCo: string;
  so_luong: number;
  don_gia: number;
}

interface Order {
  dh_id: number;
  user_id: number;
  ngay_dat: string;
  tong_tien: number;
  ngay_giao: string;
  phi_van_chuyen: number;
  phuong_thuc_tt: string;
  ghi_chu: string;
  trangthai: string;
  dia_chi_giao: string;
  lydo?: string;
  chitiet: OrderItem[];
}

export default function Management_order() {
  const tabs = [
    "Tất cả",
    "Chờ xác nhận",
    "Đang vận chuyển",
    "Chờ giao hàng",
    "Hoàn thành",
    "Đã hủy",
    "Trả hàng / Hoàn tiền",

  ];

  const [activeTab, setActiveTab] = useState("Tất cả");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [showCancelModal, setShowCancelModal] = useState(false);

  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const token = localStorage.getItem("token");
  const [hoverStar, setHoverStar] = useState(0);
  const [selectedStar, setSelectedStar] = useState(0);
const [orderReviews, setOrderReviews] = useState<{ [key: number]: any }>({});

  // ánh xạ tiếng Việt ↔ trạng thái DB
  const statusMap: Record<string, string | null> = {
    "Tất cả": null,
    "Chờ xác nhận": "Pending",
    "Đang vận chuyển": "Shipping",
    "Chờ giao hàng": "Delivering",
    "Hoàn thành": "Completed",
    "Đã hủy": "Canceled",
    "Trả hàng / Hoàn tiền": "Refunded",
  };

  // Dịch trạng thái hiển thị
  const translateStatus = (status: string) => {
    switch (status) {
      case "Pending":
        return "Chờ xác nhận";
      case "Shipping":
        return "Đang vận chuyển";
      case "Delivering":
        return "Chờ giao hàng";
      case "Completed":
        return "Hoàn thành";
      case "Canceled":
        return "Đã hủy";
      case "Refunded":
        return "Trả hàng / Hoàn tiền";
      default:
        return status;
    }
  };


  const fetchOrders = async () => {
    try {
      setLoading(true);

      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = user?.id;
      console.log("user dt", userId);
      if (!userId) {
        toast.error("Không tìm thấy user_id. Vui lòng đăng nhập lại");
        return;
      }

      const res = await axios.get<Order[]>(
        `http://localhost:8080/api/donhang/user/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setOrders(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchOrders();
  }, []);

  const handleBuyAgain = (sp_id: number) => {
    if (!sp_id) return;
    navigate(`/pages/user/DetailProduct/${sp_id}`);
  };
  const handleOpenCancelModal = (dh_id: number) => {
    setSelectedOrderId(dh_id);
    setShowCancelModal(true);
  };

  // Callback khi hủy thành công
  const handleCancelSuccess = (orderId: number, reason: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.dh_id === orderId ? { ...o, trangthai: "Canceled", lydo: reason } : o
      )
    );
  };

  const handleReviewSuccess = (dh_id: number, newReview: any) => {
  setOrderReviews((prev) => ({
    ...prev,
    [dh_id]: newReview,
  }));
};

const handleQuickReview = async (dh_id: number, star: number) => {
  setSelectedStar(star);

  const formData = new FormData();
  formData.append("dh_id", dh_id.toString());
  formData.append("review_diem", star.toString());

  try {
    const res = await axios.post("http://localhost:8080/api/review", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    toast.success("Đánh giá thành công!");

    // Cập nhật state local luôn, không cần reload
    handleReviewSuccess(dh_id, res.data);

  } catch (error) {
    console.error(error);
    toast.error("Lỗi khi gửi đánh giá");
  }
};



const fetchReview = async (dh_id: number) => {
  try {
    const res = await axios.get(`http://localhost:8080/api/review/${dh_id}`);
    setOrderReviews((prev) => ({ ...prev, [dh_id]: res.data }));
  } catch (err: any) {
    // Chỉ log lỗi ngoài 404
    if (err.response?.status === 404) {
      setOrderReviews((prev) => ({ ...prev, [dh_id]: null }));
    } else {
      console.error("Lỗi khi fetch review:", err);
    }
  }
};


useEffect(() => {
  orders.forEach((o) => fetchReview(o.dh_id));
}, [orders]);

  const filteredOrders =
    statusMap[activeTab] === null
      ? orders
      : orders.filter((o) => o.trangthai === statusMap[activeTab]);

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Quản lý đơn hàng</h1>

      {/* Tabs trạng thái */}
      <div className="flex flex-wrap gap-3 pb-2 mb-4 border-b border-gray-200">
        {tabs.map((tab) => (
          <div
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-2 cursor-pointer font-medium ${activeTab === tab
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500 hover:text-blue-500"
              }`}
          >
            {tab}
          </div>
        ))}
      </div>

      {/* Danh sách đơn */}
      {loading ? (
        <div className="text-center py-10 text-gray-500">Đang tải...</div>
      ) : filteredOrders.length > 0 ? (
        filteredOrders.map((order) => (
          <div
            key={order.dh_id}
            className="mb-3 shadow-sm bg-white rounded border border-gray-200"
          >
            {/* Header đơn hàng */}
            <div className="flex justify-between items-center px-4 py-2 border-b border-gray-300 ">
              <span className="font-semibold">Mã đơn: {order.dh_id}</span>
              <span className="flex gap-2 items-center">
                 <span  className="text-[#009996] font-bold">
                  Liên hệ người bán
                </span>
              <span className="text-sm text-gray-600">
                {translateStatus(order.trangthai)}
              </span>
              </span>
             
            </div>

            {/* Sản phẩm trong đơn */}
            <div className="p-4">
              {order.chitiet.map((item) => (
                <div
                  key={item.ctdh_id}
                  className="flex items-center justify-between border-b border-gray-200 py-2 last:border-none"
                >
                  <div className="flex gap-4 items-center">
                    <img
                      src={`http://localhost:8080/img/${item.sp_anhbia}`}
                      alt={item.sp_ten}
                      className="w-20 h-20 object-cover rounded"
                    />
                    <div>
                      <p className="font-semibold">{item.sp_ten}</p>
                      <p className="text-sm text-gray-500">
                        Màu: {item.mauSac}, Size: {item.kichCo}, SL:{" "}
                        {item.so_luong}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex items-center">
                    <p className="font-semibold">
                      <span className="text-red-600 text-lg">
                        {(item.don_gia * item.so_luong).toLocaleString()}đ
                      </span>
                    </p>
                     <button
              className="w-auto m-3 bg-[#2bb673] text-white rounded hover:bg-green-700"
              onClick={() => navigate(`/pages/user/order-detail/${order.dh_id}`)}
            >
              Xem đơn hàng
            </button>

                  </div>
                   
                </div>
              ))}
            </div>

            {/* Footer thao tác + lý do hủy */}
<div className="border-t border-gray-300 p-3 flex justify-between gap-3 ">

  {/* Lý do hủy: bên trái */}
  {order.trangthai === "Canceled" && order.lydo && (
    <p className="text-red-600 font-medium text-left">Lý do hủy: {order.lydo}</p>
  )}

  {/* Nếu Completed → hiện nút đánh giá + hoàn tiền */}
{order.trangthai === "Completed" && (
  <div className="mt-2">
    <div className="flex gap-3">

      {/* Full Review */}
      <FullReviewButton
        dh_id={order.dh_id}
        existingReview={orderReviews[order.dh_id]}
        onSuccess={() => fetchReview(order.dh_id)}
      />

      <button
      onClick={() => navigate(`/pages/user/orderreturn/${order.dh_id}`)}
      className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
    >
      Yêu cầu hoàn tiền
    </button>
    </div>

    {/* Đánh giá nhanh */}
    <div className="mt-2">
      <div className="flex items-center gap-1">
        <span className="text-gray-700 font-medium">Đánh giá nhanh:</span>

        {orderReviews[order.dh_id] ? (
          <span className="text-green-600 font-semibold ml-2">
            Đã đánh giá ({orderReviews[order.dh_id].review_diem} ★)
          </span>
        ) : (
          <>
            {[1, 2, 3, 4, 5].map((star) => {
              const isActive = hoverStar >= star || selectedStar >= star;

              return (
                <span
                  key={star}
                  className={`text-xl cursor-pointer transition 
                    ${isActive ? "text-yellow-400" : "text-gray-300"}`}
                  onMouseEnter={() => setHoverStar(star)}
                  onMouseLeave={() => setHoverStar(0)}
                  onClick={() => handleQuickReview(order.dh_id, star)}
                >
                  ★
                </span>
              );
            })}
          </>
        )}
      </div>
    </div>
  </div>
)}



  {/* Nếu Pending → hiện nút Hủy đơn */}
  {order.trangthai === "Pending" && (
    <div className="flex justify-end gap-2">
      <button
        onClick={() => handleOpenCancelModal(order.dh_id)}
        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
      >
        Hủy đơn
      </button>
    </div>
  )}

  {/* Nếu trạng thái khác (In Transit, Delivered...) → chỉ hiện mua lại */}
  {order.trangthai !== "Pending" && order.trangthai !== "Completed" && (
    <div className="flex justify-end">
      <button
        onClick={() => handleBuyAgain(order.chitiet[0]?.sp_id)}
        className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
      >
        Mua lại
      </button>
    </div>
  )}

  {/* Modal */}
  <CancelOrderModal
    show={showCancelModal}
    orderId={selectedOrderId}
    token={token}
    onClose={() => setShowCancelModal(false)}
    onSuccess={handleCancelSuccess}
  />
</div>




          </div>
        ))
      ) : (
        <div className="text-center text-gray-500 py-10">
          Không có đơn hàng nào trong mục này.
        </div>
      )}
    </div>
  );
}
