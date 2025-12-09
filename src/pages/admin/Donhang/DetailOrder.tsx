import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function DetailOrder() {
  const { dh_id } = useParams();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `http://localhost:8080/api/admin/donhang/${dh_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log(res.data);
        setOrder(res.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchOrder();
  }, [dh_id]);

  if (!order) return <div className="p-6">Đang tải dữ liệu...</div>;

  return (
    <div className="w-full h-full p-6 bg-gray-100 flex">
      <div className="w-full max-w-6xl p-3">

        {/* HEADER */}
        <div className="bg-white p-4 flex shadow">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-[15px]">

            <div className="flex flex-col text-left">
              <span className="text-gray-600">Mã đơn hàng</span>
              <span className="font-semibold text-[16px]">#{order.dh_id}</span>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-gray-600">Trạng thái đơn</span>
              <span className="font-semibold text-[16px]">{order.trangthai}</span>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-gray-600">Trạng thái giao hàng</span>
              <span className="font-semibold text-[16px]">
                {order.trang_thai_vc || "Chưa cập nhật"}
              </span>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-gray-600">Thanh toán</span>
              <span className="font-semibold text-[16px]">
                {order.phuongthuctt === "COD" ? "Thanh toán khi nhận hàng" : "Đã thanh toán"}
              </span>
            </div>

            <p className="text-gray-700 text-sm mt-3 text-left">
              <span className="font-semibold">Ngày đặt:</span>{" "}
              {new Date(order.ngay_dat).toLocaleString()}
            </p>
          </div>

          <div className="bg-amber-400 ">
            <button className="border-none">In</button>
          </div>
        </div>

        {/* BODY */}
        <div className="flex gap-4 mt-4">

          {/* LEFT */}
          <div className="p-4 w-[70%] bg-white text-left shadow">
            <h3 className="text-lg font-semibold mb-3">Thông tin Đơn Hàng</h3>
            <div className="border-b border-gray-300 mb-3"></div>

            <div className="space-y-1">

              {order.chitiet.map((item: any) => (
                <div
                  key={item.ctdh_id}
                  className="flex items-center gap-4 p-2 text-left border-b border-gray-300"
                >
                  <img
                    src={`http://localhost:8080/img/${item.sp_anhbia}`}
                    className="w-15 h-15 object-cover"
                    alt={item.sp_ten}
                  />

                  <div className="flex-1 text-left">
                    <p className="font-semibold text-[15px]">{item.sp_ten}</p>

                    <div className="text-sm text-gray-600 mt-1">
                      <span>Kích thước: {item.kichco}</span> , 
                      <span> Màu sắc: {item.mausac}</span>
                      <p>Số lượng: {item.so_luong}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold">
                      {item.don_gia.toLocaleString()}đ
                    </p>
                    <p className="text-sm text-gray-600">
                      Thành tiền: {item.thanh_tien.toLocaleString()}đ
                    </p>
                  </div>
                </div>
              ))}
                <div className="text-[#ee4d2d] font-bold m-3">Tổng tiền: {order.tong_tien}đ</div>

            </div>
          </div>

          {/* RIGHT */}
          <div className="w-[30%] flex flex-col gap-4 ">

            {/* Xác thực */} 
            <div className="p-4 bg-white text-left shadow">
              <h3 className="text-lg font-semibold mb-2">Xác thực đơn hàng</h3>

              <button className="px-4 py-2 bg-green-600 text-white w-full">
                Xác thực
              </button>

              <div className="border-b border-gray-300 mt-3"></div>
            </div>

            {/* THÔNG TIN NGƯỜI MUA */}
            <div className="p-4 bg-white text-left shadow">
              <h3 className="text-lg font-semibold mb-2">Thông tin người mua</h3>
              <div className="border-b border-gray-300 my-3"></div>

              <p className="text-sm mb-1 text-gray-800">
                <span className="font-semibold">Tên: </span>
                {order.NguoiDung.HoTen}
              </p>

              <p className="text-sm mb-1 text-gray-800">
                <span className="font-semibold">Email: </span>
                {order.NguoiDung.Email}
              </p>
            </div>

            {/* GIAO HÀNG */}
            <div className="p-4 bg-white text-left shadow">
              <h3 className="text-lg font-semibold">Thông tin giao hàng</h3>
              <div className="border-b border-gray-300 my-3"></div>

              <p className="text-sm text-gray-800">
                <span className="font-semibold">Tên người nhận: </span>
                {order.NguoiDung.HoTen}
              </p>

              <p className="text-sm text-gray-800">
                <span className="font-semibold">Số điện thoại: </span>
                {order.NguoiDung.SoDienThoai}
              </p>

              <p className="text-sm text-gray-800">
                <span className="font-semibold">Địa chỉ: </span>
                {order.diachigiao}
              </p>

              <p className="font-semibold mt-2 text-gray-800">Ghi chú:</p>
              <p className="text-gray-800">{order.ghichu}</p>

            </div>


          </div>
        </div>

      </div>
    </div>
  );
}
