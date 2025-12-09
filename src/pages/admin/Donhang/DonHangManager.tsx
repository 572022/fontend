import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PrintSelectedOrders from "@/components/PrintSelectedOrders";
import Processed from "@/components/Status/Processed";
import UpdateVCAll from "@/components/Status/UpdateVCAll";
interface Sanpham {
  ten: string;
  anhbia: string;
  so_luong: number;
  don_gia: number;
}
interface NguoiDung {
  ho_ten: string;
  email: string;
  so_dien_thoai: string;
  dia_chi: string;
  vai_tro: string;
}
interface Donhang {
  dh_id: number;
  sanpham: Sanpham[];
  nguoi_dung?: NguoiDung;
  trang_thai: string;       // Pending, Completed, Canceled, Refunded
  trang_thai_vc: string;    // Waiting Pickup, In Transit, Delivered, Delivery Failed
  phuong_thuc: string;
  ngay_dat: string;
}

export default function DonHangManager() {
  const [orders, setOrders] = useState<Donhang[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [filterVC, setFilterVC] = useState("");
  const [sort, setSort] = useState("newest");
  const [selectedOrders, setSelectedOrders] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  // đóng mở menu
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  // Lấy dữ liệu đơn hàng
const fetchOrders = async () => {
  try {
    const res = await axios.get("http://localhost:8080/api/admin/donhang");
    const data = res.data.map((order: any) => ({
      dh_id: order.dh_id,
      sanpham: (order.chitiet || []).map((sp: any) => ({
        ten: sp.sp_ten,
        anhbia: sp.sp_anhbia,
        so_luong: sp.so_luong,
        don_gia: sp.don_gia,
      })),
      nguoi_dung: order.NguoiDung
        ? {
            ho_ten: order.NguoiDung.HoTen,
            email: order.NguoiDung.Email,
            so_dien_thoai: order.NguoiDung.SoDienThoai,
            dia_chi: order.NguoiDung.DiaChi,
            vai_tro: order.NguoiDung.VaiTro,
          }
        : undefined,
      trang_thai: order.trangthai,
      trang_thai_vc: order.trang_thai_vc ?? "",
      phuong_thuc: order.phuongthuctt,
      ngay_dat: order.ngay_dat,
    }));
    setOrders(data);
  } catch (err) {
    console.error("Lỗi khi tải đơn hàng:", err);
  }
};

useEffect(() => {
  fetchOrders();
}, []);

  const vcStatusMap: Record<string, string> = {
    "Waiting Pickup": "Chờ lấy hàng",
    "In Transit": "Đang giao",
    "Delivered": "Đã giao",
    "Delivery Failed": "Giao thất bại",
  };

  const navigate = useNavigate();

  const handleDetail = (dh_id: number) => {
    navigate(`/pages/admin/Donhang/${dh_id}`); // chuyển sang route chi tiết
  };
  // Lọc đơn hàng
  const filteredOrders = orders
    .filter((order) => {
      const matchSearch =
        search === "" ||
        order.dh_id.toString().includes(search) ||
        order.sanpham.some((sp) =>
          sp.ten.toLowerCase().includes(search.toLowerCase())
        );
      const matchFilter = filter === "" || order.trang_thai === filter;
      const matchVC = filterVC === "" || order.trang_thai_vc === filterVC;
      return matchSearch && matchFilter && matchVC;
    })
    .sort((a, b) => {
      if (sort === "newest")
        return new Date(b.ngay_dat).getTime() - new Date(a.ngay_dat).getTime();
      if (sort === "oldest")
        return new Date(a.ngay_dat).getTime() - new Date(b.ngay_dat).getTime();
      return 0;
    });

  // Checkbox chọn tất cả

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(filteredOrders.map((o) => o.dh_id));
    }
    setSelectAll(!selectAll);
  };

  // Checkbox từng đơn
  const toggleSelectOrder = (dh_id: number) => {
    if (selectedOrders.includes(dh_id)) {
      setSelectedOrders(selectedOrders.filter((id) => id !== dh_id));
    } else {
      setSelectedOrders([...selectedOrders, dh_id]);
    }
  };

  // hủy đơn

  const handleCancelOrder = async (dh_id: number) => {
    try {
      const res = await axios.post(
        `http://localhost:8080/api/checkout/${dh_id}/cancel`,
        { reason: "Shop hủy đơn" } // lý do mặc định
      );

      // Nếu server trả về thành công
      if (res.status === 200) {
        alert("Đơn hàng đã được hủy!");

        // Cập nhật state orders trong admin
        setOrders((prev) =>
          prev.map((o) =>
            o.dh_id === dh_id ? { ...o, trang_thai: "Canceled" } : o
          )
        );
      } else {
        alert("Hủy đơn thất bại!");
      }
    } catch (err) {
      console.error("Lỗi hủy đơn:", err);
      alert("Có lỗi xảy ra khi hủy đơn!");
    }
  };


  return (
    <div className="container mx-auto p-4">
      {/* Header quản lý */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold mb-3 md:mb-0">Quản lý đơn hàng</h1>
        <div className="flex flex-wrap gap-2 items-center">
          <input
            type="text"
            placeholder="Tìm kiếm theo ID hoặc tên sản phẩm..."
            className="border px-3 py-2 rounded focus:outline-none focus:ring md:w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filterVC}
            onChange={(e) => setFilterVC(e.target.value)}
            className="border px-3 py-2 rounded text-gray-700"
          >
            <option value="">Lọc vận chuyển</option>
            <option value="Waiting Pickup">Chờ lấy hàng</option>
            <option value="In Transit">Đang giao</option>
            <option value="Delivered">Đã giao</option>
            <option value="Delivery Failed">Giao thất bại</option>
          </select>

          <button
            className="bg-[#009996] text-white px-4 py-2 rounded hover:bg-green-600"
            onClick={() => alert("Xuất file Excel")}
          >
            Xuất
          </button>
        </div>
      </div>
      <div className="flex gap-4 mb-6 bg-white shadow">
        {/* Đơn hàng hôm nay */}
        <div className="flex-1 p-4 text-center">
          <p className="text-gray-700">Đơn hàng hôm nay</p>
          <p className="text-2xl font-bold">
            {orders.filter(
              (o) =>
                new Date(o.ngay_dat).toDateString() === new Date().toDateString()
            ).length}
          </p>
        </div>

        {/* Đơn hủy */}
        <div className="flex-1 p-4 text-center">
          <p className="text-gray-700">Đơn hủy</p>
          <p className="text-2xl font-bold">
            {orders.filter((o) => o.trang_thai === "Canceled").length}
          </p>
        </div>

        {/* Đơn trả hàng / hoàn tiền */}
        <div className="flex-1 p-4 text-center">
          <p className="text-gray-700">Đơn trả hàng / Hoàn tiền</p>
          <p className="text-2xl font-bold">
            {orders.filter((o) => o.trang_thai === "Refunded").length}
          </p>
        </div>
      </div>
      {/* in đơn */}
      <div className="text-left">
        <PrintSelectedOrders orders={orders} selectedOrders={selectedOrders} />

      </div>

      {/* Tabs trạng thái đơn */}
      <div className="flex flex-wrap gap-2 mb-4 border-b-1 border-gray-200">
        {[
          { label: "Tất cả", value: "" },
          { label: "Chờ xác nhận", value: "Pending" },
          { label: "Đã xác nhận", value: "Processed" },

          { label: "Hoàn tất", value: "Completed" },
          { label: "Đã hủy", value: "Canceled" },
          { label: "Hoàn tiền", value: "Refunded" },
        ].map((tab) => (
          <div
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 text-sm font-medium transition-all border-0 border-b-2 rounded-t cursor-pointer
    ${filter === tab.value
                ? "text-[#009996] border-[#009996] border-0"
                : "text-gray-700 border-b-2 border-transparent hover:text-[#009996]"
              }`}
          >
            {tab.label}
          </div>

        ))}

      </div>

      {/* Danh sách đơn hàng */}
      <div className="">
        {/* Header bảng */}
        <div className="hidden md:flex items-center  px-4 py-2 bg-gray-50 font-semibold text-gray-700">
          <input
            type="checkbox"
            className="mr-2"
            checked={selectAll}
            onChange={toggleSelectAll}
          /> Chọn tất cả
          {selectedOrders.length > 0 && (
    <>
      <span className="text-sm font-medium text-[#009996] ml-2">
        Đã chọn {selectedOrders.length} đơn hàng
      </span>
      <Processed
        selectedOrders={orders.filter((o) => selectedOrders.includes(o.dh_id))}
        onConfirmed={fetchOrders} 
      />
      <UpdateVCAll
      orders={orders}
      selectedOrders={selectedOrders}
      onUpdated={fetchOrders}
    />
    </>
  )}
        </div>

        {/* Danh sách đơn */}
        <div className="flex flex-col">
          {/* Kiểm tra đơn hàng */}
          {filteredOrders.length === 0 ? (
            <div className="text-center py-10 text-gray-500 text-lg">
              Không có đơn hàng phù hợp
            </div>
          ) : (
            filteredOrders.map((order, orderIndex) => (
              <div
                key={order.dh_id}
                // Bỏ 'rounded-s-sm' nếu muốn bo tròn cả 4 góc
                className={`border border-gray-200 rounded-lg bg-white shadow-sm ${orderIndex === filteredOrders.length - 1 ? '' : 'mb-2'}`}
              >

                {/* --- HEADER ĐƠN HÀNG --- */}
                <div className="px-4 py-2 flex items-center justify-between text-sm border-b border-gray-200 bg-[#ffffffac] ">

                  {/* Thông tin bên trái: Checkbox, ID */}
                  <div className="flex items-center space-x-4">
                    <input
                      type="checkbox"
                      className="form-checkbox h-4 w-4 text-indigo-600 rounded cursor-pointer"
                      checked={selectedOrders.includes(order.dh_id)}
                      onChange={() => toggleSelectOrder(order.dh_id)}
                    />
                    <span className="font-semibold text-gray-800">ID đơn hàng: {order.dh_id}</span>
                  </div>

                  {/* Thông tin bên phải: Tên, Ngày đặt, Menu (Cần nâng z-index ở đây) */}
                  <div className="flex items-center space-x-6  ">
                    <span>Họ tên: <span className="font-medium text-gray-800">{order.nguoi_dung?.ho_ten}</span></span>
                    <span>Ngày đặt: {new Date(order.ngay_dat).toLocaleString("vi-VN")}</span>

                    {/* Menu 3 chấm (Dropdown) */}
                    <div className="relative flex items-center">
                      <span
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 cursor-pointer transition"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === order.dh_id ? null : order.dh_id);
                        }}
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zm0 6a2 2 0 110-4 2 2 0 010 4zm0 6a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </span>

                      {openMenuId === order.dh_id && (
                        <div
                          className="
                              absolute right-0 top-full mt-1 w-44
                              bg-white shadow-lg border border-gray-300 rounded-lg
                              z-[9999]
                            "
                          onClick={(e) => e.stopPropagation()}
                        >

                          {/* Hủy đơn - chỉ hiển thị nếu trạng thái là Pending */}
                          {(order.trang_thai === "Pending" || order.trang_thai === "Processed") && (
                            <div
                              className="px-4 py-3 text-[14px] text-gray-800 font-semibold cursor-pointer 
                   border-b border-gray-200 hover:bg-gray-100"
                              onClick={() => {
                                setOpenMenuId(null);

                                if (window.confirm("Bạn có chắc muốn hủy đơn này không?")) {
                                  handleCancelOrder(order.dh_id); // bạn xử lý hàm này
                                }
                              }}
                            >
                              Hủy đơn
                            </div>
                          )}

                          {/* Liên hệ khách hàng */}
                          <div
                          className="px-4 py-3 text-[14px] text-gray-800 font-semibold cursor-pointer hover:bg-gray-100"
                          onClick={() => {
                            setOpenMenuId(null);
                            handleDetail(order.dh_id);
                          }}
                        >
                          Chi tiết đơn hàng
                        </div>
                          <div
                            className="px-4 py-3 text-[14px] text-gray-800 font-semibold cursor-pointer 
                 hover:bg-gray-100"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleContact(order.nguoi_dung); // truyền thông tin khách
                            }}
                          >
                            Liên hệ khách hàng
                          </div>

                        </div>
                      )}



                    </div>
                  </div>

                </div>

                {/* --- DANH SÁCH SẢN PHẨM --- */}
                {order.sanpham.map((sp, i) => (

                  <div
                    key={i}
                    className={`grid grid-cols-12 items-center px-4 py-3 text-gray-700 text-sm border-t border-gray-100 first:border-t-0 ${i % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                  >
                    {/* Cột 1: Sản phẩm (6/12) */}
                      <div className="col-span-6 flex items-center space-x-3 pr-4">
                        <img
                          src={`http://localhost:8080/img/${sp.anhbia}`}
                          alt={sp.ten}
                          className="w-12 h-12 object-cover rounded flex-shrink-0"
                        />
                        <div className="truncate">
                          <span className="text-gray-800 font-medium line-clamp-2">
                            {sp.ten} <span className="text-gray-600 font-normal ml-1">x {sp.so_luong}</span>
                          </span>
                        </div>
                      </div>

                      {/* Cột 2: Giá (2/12) */}
                      <span className="col-span-2 text-right text-gray-800">
                        {sp.don_gia.toLocaleString("vi-VN")}₫
                      </span>

                    {/* Cột 3: Trạng thái đơn hàng (2/12) - chỉ dòng đầu */}
                    <span className="col-span-2 text-center font-medium">
                      {i === 0
                        ? order.trang_thai === "Refunded"
                          ? "Hoàn tiền"
                          : order.trang_thai
                        : ""}
                    </span>

                    <span className="col-span-2 text-center font-medium">
                      {i === 0 &&
                        order.trang_thai_vc &&
                        order.trang_thai_vc.trim() !== "" &&
                        ["Waiting Pickup", "In Transit", "Delivered", "Delivery Failed"].includes(order.trang_thai_vc.trim())
                        ? (vcStatusMap[order.trang_thai_vc.trim()] || order.trang_thai_vc.trim())
                        : ""}
                    </span>

                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
