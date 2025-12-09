import { useEffect, useState } from "react";
import axios from "axios";
import { FaShoppingCart } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const CartIcon = () => {
  const [totalQuantity, setTotalQuantity] = useState(0);
  const navigate = useNavigate();

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;

    const fetchCartCount = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/cart/${userId}`);
        // API trả về { total_quantity: 5 }
        setTotalQuantity(res.data.total_quantity);
      } catch (err) {
        console.error("Lỗi khi lấy tổng số lượng giỏ hàng:", err);
      }
    };

    fetchCartCount();
  }, [userId]);

  // 🛒 Khi click vào icon
  const handleCartClick = () => {
    if (totalQuantity > 0) {
      navigate("/pages/user/Cart"); 
    }
  };

  return (
    <div className="relative  group">
      <FaShoppingCart
        className="text-2xl text-white cursor-pointer"
        onClick={handleCartClick}
      />
      {totalQuantity > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-1">
          {totalQuantity}
        </span>
      )}

      {/* 🔽 Chỉ hiển thị box khi chưa có sản phẩm */}
      {totalQuantity === 0 && (
        <div className="absolute right-0 mt-1 w-60 h-40 bg-white text-black p-2 shadow-lg rounded hidden group-hover:flex flex-col justify-center items-center">
          <img
            src="http://localhost:8080/img/icon_cart.jpg"
            className="w-20 h-16 object-contain"
            alt=""
          />
          <p>Chưa có sản phẩm nào</p>
        </div>
      )}
    </div>
  );
};

export default CartIcon;
