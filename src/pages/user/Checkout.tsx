import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Kiểu dữ liệu từng item giỏ hàng
interface GioHangItem {
  sp_id: number;
  sp_ten: string;
  sp_anhbia: string;
  mau_sac: string;
  kich_co: string;
  gia: number;
  so_luong: number;
   sp_anhchitiet?: string;
}

// Kiểu dữ liệu đơn hàng
interface DonHang {
  user_id: number | string;
  diachigiao: string;
  ghichu: string;
  phuongthuctt: string;
  phivanchuyen: number;
  tong_tien: number;
}

interface PaymentMethod {
  code: string;
  label: string;
}

export default function Checkout() {
      const navigate = useNavigate();

//   const userId = parseInt(localStorage.getItem("user_id") || "0", 10);
  const userStr = localStorage.getItem("user");
const user = userStr ? JSON.parse(userStr) : null;
  const [showModal, setShowModal] = useState(false);
  const [voucher, setVoucher] = useState<string | null>("Bạn vừa nhận được voucher 10% giảm giá!");
  const [newOrderId, setNewOrderId] = useState<number | null>(null);

// Lấy user_id thực sự
const userId = user ? user.id : null;
console.log("userId test paypal",userId);
  const checkoutItems: GioHangItem[] =
    JSON.parse(localStorage.getItem("checkoutItems") || "[]") || [];
console.log ("giỏ hàng: ",checkoutItems);
  const tongTienHang = checkoutItems.reduce(
    (sum, item) => sum + item.gia * item.so_luong,
    0
  );
  const [donhang, setDonhang] = useState<DonHang>({
    user_id: userId,
    diachigiao: "",
    ghichu: "",
    phuongthuctt: "COD",
    phivanchuyen: 30000,
    tong_tien: tongTienHang,
  });

  const [voucherDiscount] = useState<number>(0);

  const tongCong = donhang.tong_tien + donhang.phivanchuyen - voucherDiscount;

  const paymentMethods: PaymentMethod[] = [
    { code: "COD", label: "Thanh toán khi nhận hàng" },
    { code: "PAYPAL", label: "Thanh toán Paypal" },
   
  ];

  const handleSelectPayment = (code: string) => {
    setDonhang({ ...donhang, phuongthuctt: code });
  };
  // thanh toán
const USD_RATE = 23000; 

  const handlePlaceOrder = async () => {
    if (!donhang.diachigiao.trim()) {
      alert("Vui lòng nhập địa chỉ giao hàng!");
      return;
    }

    // Nếu phương thức thanh toán là PAYPAL
    if (donhang.phuongthuctt === "PAYPAL") {
      try {
        // Chuẩn bị body gửi lên backend
        const paypalBody = {
          user_id: donhang.user_id,
         amount: tongCong / USD_RATE,  // VND -> USD
          currency: "USD",
          diachigiao: donhang.diachigiao,
          ghichu: donhang.ghichu || "",
        phivanchuyen: donhang.phivanchuyen / USD_RATE,

          items: checkoutItems.map(item => ({
            sp_id: item.sp_id,
            so_luong: item.so_luong,
            don_gia: item.gia / USD_RATE,
            mausac: item.mau_sac,
            kichco: item.kich_co,
            sp_ten: item.sp_ten,
            sp_anhbia: item.sp_anhbia,
            sp_anhchitiet: item.sp_anhchitiet || null,
          })),
        };

        const res = await axios.post(
          "http://localhost:8080/api/paypal/create-payment",
          paypalBody
        );
        console.log(res.data);
        const { approveUrl, dh_id } = res.data;

        if (dh_id) {
          localStorage.setItem("paypal_dh_id", dh_id.toString());
        }

        if (approveUrl) {
          // Redirect sang PayPal để thanh toán
          window.location.href = approveUrl;
        } else {
          alert("Không tạo được thanh toán PayPal. Thử lại sau.");
        }
      } catch (err: any) {
        console.error("PayPal create-payment error:", err);
        alert("Có lỗi khi tạo thanh toán PayPal!");
      }

      return; // không chạy phần COD/VNPAY/MOMO
    }

    // Các phương thức khác (COD, VNPAY, MOMO)
    try {
      const res = await axios.post("http://localhost:8080/api/checkout", {
        user_id: userId,
        diachigiao: donhang.diachigiao,
        phivanchuyen: donhang.phivanchuyen,
        ngay_dat: new Date().toISOString(), // ngày đặt hiện tại
        payment_status: "pending",          // tạm thời pending
        tong_tien: tongCong,
        trangthai: "pending",
        phuongthuctt: donhang.phuongthuctt,
        ghichu: donhang.ghichu || "",
        lydo: "",                            // mặc định rỗng
        chitiet: checkoutItems.map(item => ({
          sp_id: item.sp_id,
          so_luong: item.so_luong,
          don_gia: item.gia,
          mausac: item.mau_sac,
          kichco: item.kich_co,
          thanh_tien: item.gia * item.so_luong,
          sp_ten: item.sp_ten,
          sp_anhbia: item.sp_anhbia,
          sp_anhchitiet: item.sp_anhchitiet || null,
        })),
      });

      setNewOrderId(res.data.dh_id);
      alert("Đặt hàng thành công!");
      setShowModal(true);
      localStorage.removeItem("checkoutItems");
    } catch (error: any) {
      console.error(error);
      alert("Có lỗi xảy ra khi đặt hàng!");
    }
  };


  return (
 <div className="container mx-auto px-4 py-6 w-[55%]">
  <h2 className="text-2xl font-semibold mb-6 text-left text-[#ee4d2d]">
    Xác nhận đơn hàng
  </h2>

  {/* Danh sách sản phẩm */}
  {/* Danh sách sản phẩm */}
<div className="bg-white shadow-md p-4 mb-4">
  <h3 className="text-lg font-semibold mb-3 text-left">Sản phẩm</h3>

  {checkoutItems.length === 0 ? (
    <p className="text-gray-500">Giỏ hàng của bạn đang trống.</p>
  ) : (
    <div>
      {/* Header */}
     <div className="flex items-center justify-between py-2 border-b border-gray-300 font-semibold text-gray-700">

        <span className="flex-1 text-left">Sản phẩm</span>
        <span className="w-24 text-right">Đơn giá</span>
        <span className="w-20 text-center">Số lượng</span>
        <span className="w-24 text-right">Thành tiền</span>
      </div>

      {/* Danh sách item */}
      {checkoutItems.map((item, index) => (
        <div
          key={index}
          className="flex items-center justify-between py-3 border-b last:border-b-0"
        >
          <div className="flex-1 flex items-center space-x-3">
            <img
              src={`http://localhost:8080/img/${item.sp_anhchitiet}`}
              alt={item.sp_ten}
              className="w-15 h-15 object-cover"
            />
            <div>
              <p className="font-medium">{item.sp_ten}</p>
              <p className="text-sm text-gray-700">
                Màu: {item.mau_sac} , Size: {item.kich_co}
              </p>
            </div>
          </div>
          <p className="w-24 text-right">{item.gia.toLocaleString("vi-VN")}₫</p>
          <p className="w-20 text-center">{item.so_luong}</p>
          <p className="w-24 text-right font-semibold text-blue-600">
            {(item.so_luong * item.gia).toLocaleString("vi-VN")}₫
          </p>
        </div>
      ))}
    </div>
  )}
</div>


  {/* Địa chỉ giao hàng */}
  <div className="bg-white shadow-md p-4 mb-4">
    <h3 className="text-lg font-semibold mb-3 text-left">Địa chỉ giao hàng</h3>
    <input
      type="text"
      placeholder="Nhập địa chỉ giao hàng"
      className="border border-gray-300 w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 mb-2"
      value={donhang.diachigiao}
      onChange={(e) =>
        setDonhang({ ...donhang, diachigiao: e.target.value })
      }
    />
    <textarea
      placeholder="Ghi chú (tùy chọn)"
      className="border border-gray-300 w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
      value={donhang.ghichu}
      onChange={(e) =>
        setDonhang({ ...donhang, ghichu: e.target.value })
      }
    />
  </div>

  {/* Phương thức thanh toán */}
  <div className="bg-white shadow-md p-4 mb-4">
    <h3 className="text-lg font-semibold mb-3 text-left">Phương thức thanh toán</h3>
    <div className="flex gap-5">
      {paymentMethods.map((pm) => (
        <div
          key={pm.code}
          onClick={() => handleSelectPayment(pm.code)}
          className={`p-3 cursor-pointer text-center transition-colors ${
            donhang.phuongthuctt === pm.code
              ? "bg-blue-50 text-[#0c577d] font-semibold border border-blue-900"
              : "hover:bg-gray-100"
          }`}
        >
          <div className="flex gap-3">
            
          {pm.code === "COD" && (
      <img
        src="https://cdn-icons-png.flaticon.com/512/11237/11237490.png"
        alt="COD"
        className="w-8 h-8 object-contain"
      />
    )}

    {pm.code === "PAYPAL" && (
              <img
                src="https://thumbs.dreamstime.com/b/paypal-app-icon-payment-platform-paypal-app-icon-payment-platform-vector-illustration-financial-application-307045425.jpg"
                alt="PayPal"
                className="w-8 h-8 object-contain"
              />
            )}
          {pm.label}
          </div>
        </div>
      ))}
    </div>
  </div>

  {donhang.phuongthuctt === "PAYPAL" && (
    <div id="paypal-button-container" className="mb-4"></div>
  )}

  {/* Tóm tắt đơn hàng */}
  <div className="bg-white shadow-md p-4">
    <h3 className="text-lg font-semibold mb-3 text-left">Tóm tắt đơn hàng</h3>
    <div className="flex justify-between py-1">
      <span>Tổng tiền hàng:</span>
      <span>{donhang.tong_tien.toLocaleString("vi-VN")}₫</span>
    </div>
    <div className="flex justify-between py-1">
      <span>Phí vận chuyển:</span>
      <span>{donhang.phivanchuyen.toLocaleString("vi-VN")}₫</span>
    </div>
    <div className="flex justify-between py-1">
      <span>Voucher giảm giá:</span>
      <span>-{voucherDiscount.toLocaleString("vi-VN")}₫</span>
    </div>
    <div className="flex justify-between font-semibold text-lg py-2 mt-2 border-t">
      <span className="text-[#ee4d2d]">Tổng thanh toán:</span>
      <span className="text-[#ee4d2d]">{tongCong.toLocaleString("vi-VN")}₫</span>
    </div>
    <button
      onClick={handlePlaceOrder}
      className="w-full bg-[#ee4d2d] text-white py-2 hover:bg-[#c02d0f] mt-4 transition-colors"
    >
      Đặt hàng
    </button>
  </div>

  {/* Modal cảm ơn */}
  {showModal && (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white w-96 p-6 relative shadow-lg">
        <img
          className="w-16 m-auto mb-3"
          src="https://cdn2.iconfinder.com/data/icons/greenline/512/check-512.png"
          alt="Success"
        />
        <h2 className="text-xl font-bold mb-3 text-left">Cảm ơn bạn đã đặt hàng!</h2>
        <p className="mb-4 text-left">Cập nhật thông tin ở phần xem đơn hàng nhé!</p>

        <button
          className="w-[90%] m-auto mb-3 bg-[#2bb673] text-white hover:bg-green-700 py-2 block"
          onClick={() => navigate(`/pages/user/order-detail/${newOrderId}`)}
        >
          Xem đơn hàng
        </button>

        {voucher && (
          <div className="mb-4 p-4 bg-yellow-100 border border-yellow-300 text-center">
            {voucher}
          </div>
        )}

        <div className="flex justify-center mt-4 gap-4 text-center">
          <button
            className="px-4 py-2 bg-gray-900 text-white hover:bg-[#383d3d] rounded-sm"
            onClick={() => navigate("/")}
          >
            Nhận và mua sắm ngay
          </button>
          <button
            className="px-4 py-2 text-gray-500 hover:text-gray-800"
            onClick={() => setShowModal(false)}
          >
            ✕ Đóng
          </button>
        </div>
      </div>
    </div>
  )}
</div>


       
  );
}
