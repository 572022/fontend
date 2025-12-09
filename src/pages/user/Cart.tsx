import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

interface CartItem {
  ctgh_id: number;
  gh_id: number;
  sp_id: number;
  sp_ten: string;
  sp_anhbia: string;
  mau_sac: string;
  kich_co: string;
  so_luong: number;
  gia: number;
  thanh_tien: number;
}

export default function Cart() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const navigate = useNavigate();

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    const fetchCart = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8080/api/cart/user/details?user_id=${userId}`
        );
console.log("res.dataxxx  ", res.data);
setCartItems(Array.isArray(res.data) ? res.data : res.data.items ?? []);
      } catch (err) {
        console.error("Lỗi khi lấy giỏ hàng:", err);
      }
    };

    fetchCart();
  }, [userId]);

  // Cập nhật tổng tiền chỉ dựa trên các sản phẩm được chọn
  useEffect(() => {
    const total = cartItems
      .filter((item) => selectedItems.includes(item.ctgh_id))
      .reduce((sum, item) => sum + item.thanh_tien, 0);
    setTotalPrice(total);
  }, [selectedItems, cartItems]);

  // Chọn / bỏ chọn 1 sản phẩm
  const toggleSelect = (ctgh_id: number) => {
    setSelectedItems((prev) =>
      prev.includes(ctgh_id)
        ? prev.filter((id) => id !== ctgh_id)
        : [...prev, ctgh_id]
    );
  };

  // Chọn / bỏ chọn tất cả
  const toggleSelectAll = () => {
    if (selectedItems.length === cartItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cartItems.map((item) => item.ctgh_id));
    }
  };

  // Cập nhật số lượng
  const updateQuantity = async (ctgh_id: number, newQty: number) => {
    if (newQty < 1) return;

    try {
      await axios.put(`http://localhost:8080/api/giohang_chitiet/${ctgh_id}`, {
        so_luong: newQty,
      });

      const updated = cartItems.map((item) =>
        item.ctgh_id === ctgh_id
          ? {
              ...item,
              so_luong: newQty,
              thanh_tien: newQty * item.gia,
            }
          : item
      );
      setCartItems(updated);
    } catch (err) {
      console.error("Lỗi khi cập nhật số lượng:", err);
    }
  };

  // Xóa sản phẩm khỏi giỏ
  const deleteItem = async (ctgh_id: number) => {
    try {
      await axios.delete(`http://localhost:8080/api/giohang_chitiet/${ctgh_id}`);
      const filtered = cartItems.filter((item) => item.ctgh_id !== ctgh_id);
      setCartItems(filtered);
      setSelectedItems(selectedItems.filter((id) => id !== ctgh_id));
    } catch (err) {
      console.error("Lỗi khi xóa sản phẩm:", err);
    }
  };

const handleCheckout = async () => {
  const selectedProducts = cartItems.filter((item) =>
    selectedItems.includes(item.ctgh_id)
  );

  if (selectedProducts.length === 0) {
    alert("Vui lòng chọn ít nhất một sản phẩm để thanh toán!");
    return;
  }

  // Lưu vào checkout
  localStorage.setItem("checkoutItems", JSON.stringify(selectedProducts));

  // Xóa sản phẩm khỏi giỏ hàng trên backend
  try {
    await Promise.all(
      selectedProducts.map((item) =>
        axios.delete(
          `http://localhost:8080/api/giohang_chitiet/${item.ctgh_id}`
        )
      )
    );

    // Cập nhật giỏ hàng ở frontend
    const remaining = cartItems.filter(
      (item) => !selectedItems.includes(item.ctgh_id)
    );
    setCartItems(remaining);
    setSelectedItems([]);
  } catch (err) {
    console.error("Lỗi khi xóa sản phẩm khỏi giỏ hàng:", err);
  }

  navigate("/pages/user/Checkout");
};


  return (

    
    <div className="w-full min-h-screen bg-gray-100 p-6">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b-2 border-gray-300 pb-3">
        <h1 className="text-2xl font-semibold uppercase">Giỏ hàng</h1>
        <input
          type="text"
          placeholder="Tìm sản phẩm trong giỏ..."
          className="border border-gray-400 px-3 py-1 w-64 focus:outline-none"
        />
      </div>

      {/* Bảng giỏ hàng */}
      <div className="bg-white border border-gray-300 w-full">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-gray-200 border-b border-gray-300">
            <tr>
              <th className="px-4 py-3 border-r border-gray-300">
               <input
                  type="checkbox"
                  className="mr-2"
                  onChange={toggleSelectAll}
                  checked={
                    cartItems && cartItems.length > 0 && selectedItems.length === cartItems.length
                  }
                />
                Sản phẩm
              </th>
              <th className="px-4 py-3 border-r border-gray-300">Màu sắc</th>
              <th className="px-4 py-3 border-r border-gray-300">Size</th>
              <th className="px-4 py-3 border-r border-gray-300">Số lượng</th>
              <th className="px-4 py-3 border-r border-gray-300">Thành tiền</th>
              <th className="px-4 py-3">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {cartItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  Giỏ hàng trống.
                </td>
              </tr>
            ) : (
              cartItems.map((item) => (
                <tr
                  key={item.ctgh_id}
                  className="border-b border-gray-300 hover:bg-gray-100"
                >
                  <td className="px-4 py-3 flex items-center gap-3 border-r border-gray-300">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(item.ctgh_id)}
                      onChange={() => toggleSelect(item.ctgh_id)}
                    />
                    <img
                      src={`http://localhost:8080/img/${item.sp_anhbia}`}
                      alt={item.sp_ten}
                      className="w-16 h-16 object-cover border border-gray-300"
                    />
                    <span className="font-medium">{item.sp_ten}</span>
                  </td>
                  <td className="px-4 py-3 border-r border-gray-300 text-center">
                    {item.mau_sac || "-"}
                  </td>
                  <td className="px-4 py-3 border-r border-gray-300 text-center">
                    {item.kich_co || "-"}
                  </td>
                  <td className="px-4 py-3 border-r border-gray-300 text-center">
                    <div className="flex justify-center items-center">
                      <button
                        className="px-2 border border-gray-400"
                        onClick={() =>
                          updateQuantity(item.ctgh_id, item.so_luong - 1)
                        }
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={item.so_luong}
                        readOnly
                        className="w-12 text-center border-t border-b border-gray-400"
                      />
                      <button
                        className="px-2 border border-gray-400"
                        onClick={() =>
                          updateQuantity(item.ctgh_id, item.so_luong + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 border-r border-gray-300 text-center">
                 
                       {item.thanh_tien.toLocaleString("vi-VN")}đ
                   
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => deleteItem(item.ctgh_id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Tổng tiền */}
      <div className="flex justify-end mt-6 border-t-2 border-gray-300 pt-4">
        <div className="text-right">
          <p className="text-lg">
            Tổng thanh toán:{" "}
            <span className="font-semibold text-red-600">
              {totalPrice.toLocaleString("vi-VN")}đ
            </span>
          </p>
          <button
            className="mt-3 bg-blue-600 text-white px-6 py-2 uppercase hover:bg-blue-700"
            onClick={handleCheckout}
          >
            Thanh toán
          </button>
        </div>
      </div>
    </div>
  );
}
