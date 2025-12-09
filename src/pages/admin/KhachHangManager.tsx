// src/pages/admin/KhachHangManager.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { saveAs } from "file-saver";

interface User {
  userID: number;
  hoTen: string;
  email: string;
  soDienThoai: string;
  diaChi: string;
  ngaySinh: string;
  ngayTao: string;
  vaiTro: string;
  trangThai: string;
  purchaseCount?: number; // số lượt mua hàng
}

const KhachHangManager: React.FC = () => {
  const [customers, setCustomers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  // Lấy dữ liệu khách hàng từ BE và map snake_case → camelCase
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:8080/api/admin/customers", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const normalized: User[] = res.data.map((u: any) => ({
        userID: u.user_id,
        hoTen: u.ho_ten,
        email: u.email,
        soDienThoai: u.so_dien_thoai,
        diaChi: u.dia_chi,
        ngaySinh: u.ngay_sinh,
        ngayTao: u.ngay_tao,
        vaiTro: u.vai_tro,
        trangThai: u.trangthai,
        purchaseCount: u.purchase_count ?? 0,
      }));

      setCustomers(normalized);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Search filter
  const filtered = customers.filter(
    (c) =>
      (c.hoTen || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.soDienThoai || "").toLowerCase().includes(search.toLowerCase())
  );

  // Toggle status
  const toggleStatus = async (user: User) => {
    const token = localStorage.getItem("token");
    const newStatus = user.trangThai === "Active" ? "Blocked" : "Active";
    console.log("user trangthai=",user.trangThai, "user newStatus",newStatus);
    try {
      await axios.put(
        `http://localhost:8080/api/admin/customers/${user.userID}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Customer ${newStatus.toLowerCase()} successfully`);
      fetchCustomers();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    }
  };


  // Export CSV
  const exportExcel = () => {
    const csv = [
      ["UserID", "FullName", "Email", "Phone", "Status", "PurchaseCount"],
      ...customers.map((c) => [
        c.userID,
        c.hoTen,
        c.email,
        c.soDienThoai,
        c.trangThai,
        c.purchaseCount || 0,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "customers.csv");
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Khách Hàng</h1>

      <div className="flex justify-between mb-4">
        <input
          type="text"
          placeholder="Search by name, email, phone..."
          className="border p-2 rounded w-1/3"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          onClick={exportExcel}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Export Excel
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">UserID</th>
              <th className="border px-2 py-1">Full Name</th>
              <th className="border px-2 py-1">Email</th>
              <th className="border px-2 py-1">Phone</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Purchase Count</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.userID} className="hover:bg-gray-50">
                <td className="border px-2 py-1">{c.userID}</td>
                <td className="border px-2 py-1">{c.hoTen}</td>
                <td className="border px-2 py-1">{c.email}</td>
                <td className="border px-2 py-1">{c.soDienThoai}</td>
                <td className="border px-2 py-1">{c.trangThai}</td>
                <td className="border px-2 py-1">{c.purchaseCount || 0}</td>
                <td className="border px-2 py-1 space-x-2">
                  <button
                    onClick={() => setSelectedCustomer(c)}
                    className="bg-blue-500 text-white px-2 py-1 rounded"
                  >
                    View
                  </button>
                  <button
                    onClick={() => toggleStatus(c)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded"
                  >
                    {c.trangThai === "Active" ? "Block" : "Unblock"}
                  </button>                 
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal chi tiết */}
      {selectedCustomer && (
  <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-start overflow-y-auto">
    <div className="bg-white rounded-xl shadow-xl mt-20 w-[90%] max-w-lg p-6 relative">
      
      {/* Close button góc trên phải */}
      <button
        onClick={() => setSelectedCustomer(null)}
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
      >
        ✕
      </button>

      {/* Header */}
      <h2 className="text-2xl font-bold mb-4 border-b pb-2">Customer Details</h2>

      {/* Content */}
      <div className="space-y-2">
        <p><b>UserID:</b> {selectedCustomer.userID}</p>
        <p><b>Full Name:</b> {selectedCustomer.hoTen}</p>
        <p><b>Email:</b> {selectedCustomer.email}</p>
        <p><b>Phone:</b> {selectedCustomer.soDienThoai}</p>
        <p><b>Address:</b> {selectedCustomer.diaChi}</p>
        <p><b>Date of Birth:</b> {selectedCustomer.ngaySinh}</p>
        <p><b>Created At:</b> {selectedCustomer.ngayTao}</p>
        <p><b>Status:</b> {selectedCustomer.trangThai}</p>
      </div>

      {/* Footer button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={() => setSelectedCustomer(null)}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default KhachHangManager;
