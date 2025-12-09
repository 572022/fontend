import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

interface Employee {
  userID: number;
  hoTen: string;
  email: string;
  soDienThoai: string;
  diaChi: string;
  ngaySinh: string;
  ngayTao: string;
  vaiTro: string;
  trangThai: string;
}

const TaiKhoanNVManager: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:8080/api/admin/employees", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmployees(res.data);
    } catch (err) {
      toast.error("Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const filtered = employees.filter(
    (e) =>
      e.hoTen.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      e.vaiTro.toLowerCase().includes(search.toLowerCase())
  );

  const toggleStatus = async (e: Employee) => {
    const token = localStorage.getItem("token");
    const newStatus = e.trangThai === "Active" ? "Blocked" : "Active";
    try {
      await axios.put(
        `http://localhost:8080/api/admin/employees/${e.userID}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Employee ${newStatus.toLowerCase()} successfully`);
      fetchEmployees();
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Quản lý Tài khoản Nhân viên</h1>

      <div className="flex justify-between mb-4">
        <input
          type="text"
          placeholder="Search name, email, role..."
          className="border p-2 rounded w-1/3"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {/* Nút tạo mới nhân viên */}
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={() => setSelected({} as Employee)}
        >
          Thêm Nhân viên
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
              <th className="border px-2 py-1">Role</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.userID} className="hover:bg-gray-50">
                <td className="border px-2 py-1">{e.userID}</td>
                <td className="border px-2 py-1">{e.hoTen}</td>
                <td className="border px-2 py-1">{e.email}</td>
                <td className="border px-2 py-1">{e.soDienThoai}</td>
                <td className="border px-2 py-1">{e.vaiTro}</td>
                <td className="border px-2 py-1">{e.trangThai}</td>
                <td className="border px-2 py-1 space-x-2">
                  <button
                    className="bg-blue-500 text-white px-2 py-1 rounded"
                    onClick={() => setSelected(e)}
                  >
                    View / Edit
                  </button>
                  <button
                    className="bg-yellow-500 text-white px-2 py-1 rounded"
                    onClick={() => toggleStatus(e)}
                  >
                    {e.trangThai === "Active" ? "Block" : "Unblock"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal chi tiết / tạo mới */}
      {selected && (
        <EmployeeModal
          employee={selected}
          onClose={() => setSelected(null)}
          onSaved={fetchEmployees}
        />
      )}
    </div>
  );
};

export default TaiKhoanNVManager;

// === EmployeeModal.tsx ===
interface ModalProps {
  employee: Employee;
  onClose: () => void;
  onSaved: () => void;
}

const EmployeeModal: React.FC<ModalProps> = ({ employee, onClose, onSaved }) => {
  const [hoTen, setHoTen] = useState(employee.hoTen || "");
  const [email, setEmail] = useState(employee.email || "");
  const [soDienThoai, setSoDienThoai] = useState(employee.soDienThoai || "");
  const [diaChi, setDiaChi] = useState(employee.diaChi || "");
  const [ngaySinh, setNgaySinh] = useState(employee.ngaySinh || "");
  const [vaiTro, setVaiTro] = useState(employee.vaiTro || "staff");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      if (employee.userID) {
        // update
        await axios.put(
          `http://localhost:8080/api/admin/employees/${employee.userID}`,
          { hoTen, email, soDienThoai, diaChi, ngaySinh, vaiTro },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Employee updated");
      } else {
        // create
        await axios.post(
          `http://localhost:8080/api/admin/employees`,
          { hoTen, email, soDienThoai, diaChi, ngaySinh, vaiTro },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Employee created");
      }
      onSaved();
      onClose();
    } catch {
      toast.error("Failed to save employee");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center">
      <div className="bg-white p-6 rounded w-1/3">
        <h2 className="text-xl font-bold mb-4">{employee.userID ? "Edit Employee" : "Create Employee"}</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="Full Name"
            className="border border-gray-300 px-3 py-2 rounded w-full"
            value={hoTen}
            onChange={(e) => setHoTen(e.target.value)}
          />
          <input
            type="email"
            placeholder="Email"
            className="border border-gray-300 px-3 py-2 rounded w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="text"
            placeholder="Phone"
            className="border border-gray-300 px-3 py-2 rounded w-full"
            value={soDienThoai}
            onChange={(e) => setSoDienThoai(e.target.value)}
          />
          <input
            type="text"
            placeholder="Address"
            className="border border-gray-300 px-3 py-2 rounded w-full"
            value={diaChi}
            onChange={(e) => setDiaChi(e.target.value)}
          />
          <input
            type="date"
            placeholder="Date of Birth"
            className="border border-gray-300 px-3 py-2 rounded w-full"
            value={ngaySinh}
            onChange={(e) => setNgaySinh(e.target.value)}
          />
          <select
            className="border border-gray-300 px-3 py-2 rounded w-full"
            value={vaiTro}
            onChange={(e) => setVaiTro(e.target.value)}
          >
            <option value="store_owner">store_owner</option>
            <option value="staff">Staff</option>
          </select>
          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-500 text-white rounded">
              Close
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
