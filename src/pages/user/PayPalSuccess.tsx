import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

export default function PayPalSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [donhang, setDonhang] = useState<any>(null);
  const [voucher, setVoucher] = useState<string | null>("Bạn vừa nhận được voucher 10% giảm giá!");
  const calledRef = useRef(false); // tránh gọi nhiều lần trong StrictMode

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    const q = new URLSearchParams(location.search);
    const token = q.get("token");
    const payerID = q.get("PayerID");
    const dh_id = localStorage.getItem("paypal_dh_id");

    if (!token || !payerID || !dh_id) {
      alert("Missing PayPal info or order ID");
      navigate("/pages/user/Home");
      return;
    }

    const id = parseInt(dh_id, 10);

    axios.post("http://localhost:8080/api/paypal/capture-payment", { token, payerID, dh_id: id })
      .then(async res => {
        console.log("Capture response:", res.data);

        // Nếu PayPal báo order đã capture, coi là thành công
        if (res.data?.error === "ORDER_ALREADY_CAPTURED") {
          console.log("Order đã capture trước đó.");
        }

        // Lấy thông tin đơn hàng từ backend
        const orderRes = await axios.get(`http://localhost:8080/api/admin/donhang/${id}`);
        setDonhang(orderRes.data);

        // Hiển thị modal cảm ơn
        setShowModal(true);
        localStorage.removeItem("paypal_dh_id");
      })
      .catch(err => {
        console.error(err);
        alert("Thanh toán thất bại");
        navigate("/pages/user/Home");
      })
      .finally(() => setLoading(false));
  }, [location, navigate]);

  if (loading) return <div className="p-4 text-center">Đang xử lý thanh toán PayPal...</div>;

  return (
    <>
      {showModal && donhang && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg w-96 p-6 relative">
            <img
              className="w-16 m-auto"
              src="https://cdn2.iconfinder.com/data/icons/greenline/512/check-512.png"
              alt="Success"
            />
            <h2 className="text-xl font-bold mb-4 mt-5 text-center">Cảm ơn bạn đã đặt hàng!</h2>
            <p className="text-center mb-2">Cập nhật thông tin ở phần xem đơn hàng nhé!</p>

            <button
              className="w-[90%] m-3 bg-[#2bb673] text-white rounded hover:bg-green-700"
              onClick={() => navigate(`/pages/user/order-detail/${donhang.dh_id}`)}
            >
              Xem đơn hàng
            </button>

            {voucher && (
              <div className="mb-4 p-4 bg-yellow-100 border border-yellow-300 rounded text-center">
                {voucher}
              </div>
            )}

            <div className=" mt-6 text-center">
              <button
            className="px-4 py-2 bg-gray-900 text-white hover:bg-[#383d3d] rounded-sm"
                onClick={() => navigate("/pages/user/Home")}
              >
                Nhận và mua sắm ngay
              </button>
            </div>

            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
              onClick={() => setShowModal(false)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
