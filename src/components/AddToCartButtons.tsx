import React from "react";
import { FaShoppingCart } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

interface AddToCartButtonsProps {
  sanpham: any;
  quantity: number;
  selectedMau?: string;
  selectedSize?: string;
  id_chitietsp?: number;
  gia?: number; // tùy chọn giá override
}

const AddToCartButtons: React.FC<AddToCartButtonsProps> = ({
  sanpham,
  quantity,
  selectedMau,
  selectedSize,
  id_chitietsp,
  gia,
}) => {
  const navigate = useNavigate();

  // Hàm chung thêm sản phẩm vào giỏ hàng, trả về chi tiết item vừa thêm
// Hàm chung thêm sản phẩm vào giỏ hàng, trả về chi tiết item vừa thêm
const addToCart = async () => {
  const userStr = localStorage.getItem("user");
  const token = localStorage.getItem("token");

  if (!userStr || !token) {
    localStorage.setItem("redirectAfterLogin", window.location.pathname);
    toast.warning("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
    navigate("/login");
    return null;
  }

  if (!selectedMau || !selectedSize) {
    toast.info("Vui lòng chọn màu sắc và kích cỡ trước khi thêm vào giỏ hàng!");
    return null;
  }

  const user = JSON.parse(userStr);

  try {
    // 1️⃣ Lấy giỏ hàng Pending của user
    const resGioHang = await axios.get(
      `http://localhost:8080/api/giohang/user?user_id=${user.id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const listGioHang = Array.isArray(resGioHang.data)
      ? resGioHang.data
      : resGioHang.data
      ? [resGioHang.data]
      : [];

    let giohang = listGioHang.find((g: any) => g.trang_thai === "Pending");

    // 2️⃣ Nếu chưa có giỏ hàng Pending, tạo mới
    if (!giohang) {
      const resCreate = await axios.post(
        "http://localhost:8080/api/giohang",
        { user_id: user.id, tong_tien: 0 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      giohang = resCreate.data;
    }

    // 3️⃣ Lấy chi tiết giỏ hàng
    const resChiTiet = await axios.get(
      `http://localhost:8080/api/giohang_chitiet/${giohang.gh_id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const chiTietList = Array.isArray(resChiTiet.data)
      ? resChiTiet.data
      : resChiTiet.data
      ? [resChiTiet.data]
      : [];

    // 4️⃣ Kiểm tra sản phẩm đã có trong giỏ hàng chưa
    const existed = chiTietList.find((item: any) => {
      const sameSp = item.sp_id === sanpham.sp_id;
      const sameMau = (item.mau_sac ?? item.mau ?? "") === (selectedMau ?? "");
      const sameSize = (item.kich_co ?? item.size ?? "") === (selectedSize ?? "");
      return sameSp && sameMau && sameSize;
    });

    // 🔹 Lấy giá đúng
    const price =
      typeof gia === "number"
        ? gia
        : sanpham.gia_min && sanpham.gia_min > 0
        ? sanpham.gia_min
        : 0;

    // 🔹 Lấy ảnh chi tiết tương ứng (nếu có)
    let anhChiTiet = sanpham.sp_anhbia; // mặc định ảnh bìa
    if (Array.isArray(sanpham.chiTietList) && sanpham.chiTietList.length > 0) {
      const matchedDetail = sanpham.chiTietList.find(
        (ct: any) => ct.id_chitietsp === id_chitietsp
      );
      if (matchedDetail?.anh_chitiet) {
        anhChiTiet = matchedDetail.anh_chitiet;
      }
    }

    if (existed) {
      // 5️⃣ Nếu sản phẩm đã có -> cập nhật số lượng
      await axios.put(
        `http://localhost:8080/api/giohang_chitiet/${existed.ctgh_id}`,
        {
          so_luong: existed.so_luong + quantity,
          thanh_tien: price * (existed.so_luong + quantity),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      return {
        ...existed,
        so_luong: existed.so_luong + quantity,
        gia: price,
        sp_ten: sanpham.sp_ten,
        sp_anhbia: sanpham.sp_anhbia,
        sp_anhchitiet: anhChiTiet,
      };
    } else {
      // 6️⃣ Nếu chưa có -> thêm mới vào giỏ hàng
      const payload: any = {
        gh_id: giohang.gh_id,
        sp_id: sanpham.sp_id,
        so_luong: quantity,
        mau_sac: selectedMau,
        kich_co: selectedSize,
        gia: price,
        thanh_tien: quantity * price,
      };
      if (typeof id_chitietsp !== "undefined") payload.id_chitietsp = id_chitietsp;

      const res = await axios.post(
        "http://localhost:8080/api/giohang_chitiet",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      return {
        ...payload,
        ctgh_id: res.data.ctgh_id,
        gh_id: giohang.gh_id,
        sp_ten: sanpham.sp_ten,
        sp_anhbia: sanpham.sp_anhbia,
        sp_anhchitiet: anhChiTiet,
      };
    }
  } catch (err: any) {
    console.error("Lỗi khi thêm vào giỏ hàng:", err);
    const msg = err?.response?.data ? String(err.response.data) : err?.message ?? "Lỗi";
    toast.error("Không thể thêm sản phẩm vào giỏ hàng! " + msg);
    return null;
  }
};


  // Nút Thêm vào giỏ hàng
  const handleAddToCart = async () => {
    const item = await addToCart();
    if (item) {
      toast.success(
        `Đã thêm vào giỏ hàng: ${sanpham.sp_ten} (Màu: ${selectedMau}, Size: ${selectedSize})`
      );
    }
  };
const handleBuyNow = async () => {
  const userStr = localStorage.getItem("user");
  const token = localStorage.getItem("token");

  if (!userStr || !token) {
    localStorage.setItem("redirectAfterLogin", window.location.pathname);
    toast.warning("Vui lòng đăng nhập để mua sản phẩm!");
    navigate("/login");
    return;
  }

  if (!selectedMau || !selectedSize) {
    toast.info("Vui lòng chọn màu sắc và kích cỡ trước khi mua!");
    return;
  }

  // 🟢 Gọi lại addToCart() để thêm vào DB và nhận dữ liệu chuẩn (có giá, tên, ảnh)
  const item = await addToCart();
  if (item) {
    localStorage.setItem("checkoutItems", JSON.stringify([item]));
    navigate("/pages/user/Checkout");
  }
};


  return (
    <div className="flex gap-3 mt-4 w-[90%] text-sm">
      <button
        onClick={handleAddToCart}
        className="flex-1 flex items-center justify-center gap-2 bg-yellow-300 hover:bg-yellow-500 py-2 rounded font-medium transition"
      >
        <FaShoppingCart className="" />
        Thêm vào giỏ hàng
      </button>

      <button
        onClick={handleBuyNow}
        className="flex-1 bg-[#ee4d2d] hover:bg-[#e32c07] text-white py-2 rounded font-medium transition"
      >
        Mua ngay
      </button>
    </div>
  );
};

export default AddToCartButtons;
