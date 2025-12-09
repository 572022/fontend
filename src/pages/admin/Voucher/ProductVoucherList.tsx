import React, { useEffect, useState } from "react";
import axios from "axios";

interface SanPham {
  sp_id: number;
  sp_ten: string;
  gia: number;
  giagiam: number | null;
  ten_voucher: string;
  loai: string;
  giatri: number;
  batdau: string;
  ketthuc: string;
  dm_id?: number;
  dm_ten?: string;
}

export default function ProductVoucherList() {
  const [spDirect, setSpDirect] = useState<SanPham[]>([]);
  const [spDanhMuc, setSpDanhMuc] = useState<SanPham[]>([]);

 useEffect(() => {
  // --- SP trực tiếp ---
  axios
    .get<SanPham[]>("http://localhost:8080/api/admin/products-voucher-direct")
    .then((res) => {
      console.log("Dữ liệu SP trực tiếp:", res.data);
      setSpDirect(res.data || []); // fallback nếu null
    })
    .catch((err) => console.error("Lỗi lấy SP trực tiếp:", err));

  // --- SP theo danh mục ---
  axios
    .get<SanPham[]>("http://localhost:8080/api/admin/products-voucher-category")
    .then((res) => {
      console.log("Dữ liệu SP theo danh mục:", res.data);
      setSpDanhMuc(res.data || []); // fallback nếu null
    })
    .catch((err) => console.error("Lỗi lấy SP theo danh mục:", err));
}, []);


  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Sản phẩm có Voucher trực tiếp</h2>
      <table className="w-full border border-gray-300 mb-6">
        <thead>
          <tr className="bg-gray-200">
            <th className="border px-2 py-1">ID</th>
            <th className="border px-2 py-1">Tên SP</th>
            <th className="border px-2 py-1">Giá</th>
            <th className="border px-2 py-1">Giá giảm</th>
            <th className="border px-2 py-1">Voucher</th>
            <th className="border px-2 py-1">Loại</th>
            <th className="border px-2 py-1">Giá trị</th>
            <th className="border px-2 py-1">Bắt đầu</th>
            <th className="border px-2 py-1">Kết thúc</th>
          </tr>
        </thead>
        <tbody>
          {spDirect.map((sp) => (
            <tr key={sp.sp_id}>
              <td className="border px-2 py-1">{sp.sp_id}</td>
              <td className="border px-2 py-1">{sp.sp_ten}</td>
              <td className="border px-2 py-1">{sp.gia}</td>
              <td className="border px-2 py-1">{sp.giagiam ?? "-"}</td>
              <td className="border px-2 py-1">{sp.ten_voucher}</td>
              <td className="border px-2 py-1">{sp.loai}</td>
              <td className="border px-2 py-1">{sp.giatri}</td>
              <td className="border px-2 py-1">{sp.batdau}</td>
              <td className="border px-2 py-1">{sp.ketthuc}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="text-xl font-bold mb-2">Sản phẩm trong danh mục có Voucher</h2>
      <table className="w-full border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border px-2 py-1">ID</th>
            <th className="border px-2 py-1">Tên SP</th>
            <th className="border px-2 py-1">Giá</th>
            <th className="border px-2 py-1">Giá giảm</th>
            <th className="border px-2 py-1">Voucher</th>
            <th className="border px-2 py-1">Loại</th>
            <th className="border px-2 py-1">Giá trị</th>
            <th className="border px-2 py-1">Bắt đầu</th>
            <th className="border px-2 py-1">Kết thúc</th>
            <th className="border px-2 py-1">DM ID</th>
            <th className="border px-2 py-1">Danh mục</th>
          </tr>
        </thead>
        <tbody>
          {spDanhMuc.map((sp) => (
            <tr key={sp.sp_id}>
              <td className="border px-2 py-1">{sp.sp_id}</td>
              <td className="border px-2 py-1">{sp.sp_ten}</td>
              <td className="border px-2 py-1">{sp.gia}</td>
              <td className="border px-2 py-1">{sp.giagiam ?? "-"}</td>
              <td className="border px-2 py-1">{sp.ten_voucher}</td>
              <td className="border px-2 py-1">{sp.loai}</td>
              <td className="border px-2 py-1">{sp.giatri}</td>
              <td className="border px-2 py-1">{sp.batdau}</td>
              <td className="border px-2 py-1">{sp.ketthuc}</td>
              <td className="border px-2 py-1">{sp.dm_id}</td>
              <td className="border px-2 py-1">{sp.dm_ten}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
