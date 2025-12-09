import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
interface Voucher {
  voucher_id: number;
  ma_voucher: string;
  ten_voucher: string;
  giatri: number;
  dontoithieu: number;
  dasudung: number;
  batdau: string;
  ketthuc: string;
  trangthai: string;
  capnhat: string;
  danhMucIDs: number[];
  sanPhamIDs: number[];
}

const VoucherManager: React.FC = () => {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const fetchVouchers = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/admin/vouchers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVouchers(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách voucher");
    }
  };

  useEffect(() => { fetchVouchers(); }, []);

  // Filter vouchers theo tìm kiếm và các input
  const filteredVouchers = vouchers.filter((v) => {
    const matchText =
      v.ten_voucher.toLowerCase().includes(searchText.toLowerCase()) ||
      v.ma_voucher.toLowerCase().includes(searchText.toLowerCase());

    const matchStatus = statusFilter ? v.trangthai === statusFilter : true;

    const matchStart =
      startDate ? new Date(v.batdau) >= new Date(startDate) : true;

    const matchEnd =
      endDate ? new Date(v.ketthuc) <= new Date(endDate) : true;

    return matchText && matchStatus && matchStart && matchEnd;
  });

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Quản lý Voucher</h1>

      {/* ----- Filter Section ----- */}
      <div className="flex flex-wrap gap-2 mb-5 items-center">
        <input
          type="text"
          placeholder="Tìm theo tên hoặc mã voucher"
          className="border border-gray-400 rounded-xl px-3 py-2 w-[250px] focus:ring-gray-700"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 w-[150px] focus:ring-2 focus:ring-blue-400"
        >
          <option value="">-- Trạng thái --</option>
          <option value="active">Hoạt động</option>
          <option value="inactive">Ngưng hoạt động</option>
          <option value="deleted">Xóa</option>
        </select>

        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 w-[150px] focus:ring-2 focus:ring-blue-400"
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 w-[150px] focus:ring-2 focus:ring-blue-400"
        />

        <button
          className="bg-[#0b7a78] text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={() => navigate("/pages/admin/vouchers/create")}
        >
          Tạo voucher
        </button>
      </div>

      {/* ----- Table ----- */}
      <table className="w-full border border-gray-300 border-collapse shadow-sm ">
        <thead>
          <tr className="bg-[#075c5a] text-white text-sm p-2">
            <th className="border px-2 py-1">Mã</th>
            <th className="border px-2 py-1">Tên</th>
            <th className="border px-2 py-1">Giá trị</th>
            <th className="border px-2 py-1">Đã dùng</th>
            <th className="border px-2 py-1">Thời gian</th>
            <th className="border px-2 py-1">Danh mục</th>
            <th className="border px-2 py-1">Sản phẩm</th>
            <th className="border px-2 py-1">Trạng thái</th>
            <th className="border px-2 py-1">Update lúc</th>

            <th className="border px-2 py-1">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredVouchers.map((v) => (
            <tr key={v.voucher_id} className="bg-white hover:bg-gray-50">
              <td className="border-b border-gray-300 px-2 py-1">{v.ma_voucher}</td>
              <td className="border-b border-gray-300 px-2 py-1">{v.ten_voucher}</td>
              <td className="border-b border-gray-300 px-2 py-1">{v.giatri}</td>
              <td className="border-b border-gray-300 px-2 py-1">{v.dasudung}</td>
              <td className="border-b border-gray-300 px-2 py-1">
                {new Date(v.batdau).toLocaleString("vi-VN", { 
                  day: "2-digit", month: "2-digit", year: "numeric",
                  hour: "2-digit", minute: "2-digit" 
                })}
             <br></br>-
                {new Date(v.ketthuc).toLocaleString("vi-VN", { 
                  day: "2-digit", month: "2-digit", year: "numeric",
                  hour: "2-digit", minute: "2-digit" 
                })}
            
              
              </td>

              <td className="border-b border-gray-300 px-2 py-1">{v.danhMucIDs.length}</td>
              <td className="border-b border-gray-300 px-2 py-1">{v.sanPhamIDs.length}</td>
              <td className={`border-b border-gray-300 px-2 py-1 ${
                v.trangthai === "inactive" || v.trangthai === "deleted" ? "text-red-600 font-bold" : "text-green-600"
              }`}>
                {v.trangthai}
              </td>
               <td className="border-b border-gray-300 px-2 py-1">
                              {new Date(v.capnhat).toLocaleString("vi-VN", { 
                  day: "2-digit", month: "2-digit", year: "numeric",
                  hour: "2-digit", minute: "2-digit" 
                })}
                </td>

              <td className="border-b border-gray-300 px-2 py-1">
                <button
                  className="bg-[#0b7a78] text-white px-2 py-1 rounded mr-1"
                  onClick={() =>
                    navigate(`/pages/admin/vouchers/create/${v.voucher_id}`)
                  }
                >
                  <FaEdit />
                </button>
              </td>
            </tr>
          ))}
          {filteredVouchers.length === 0 && (
            <tr>
              <td colSpan={11} className="text-center py-4 text-gray-500">
                Không có voucher nào
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default VoucherManager;
