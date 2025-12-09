import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Register: React.FC = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    ho_ten: "",
    email: "",
    mat_khau: "",
    so_dien_thoai: "",
    dia_chi: "",
    ngay_sinh: "",
  });

  // 🟢 Thêm kiểu dữ liệu cho e (React.ChangeEvent<HTMLInputElement>)
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // 🟢 Thêm kiểu dữ liệu cho e (React.FormEvent<HTMLFormElement>)
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const data = {
        ...form,
        vai_tro: "customer", // Mặc định vai trò
      };

      const res = await axios.post("http://localhost:8080/api/register", data);
      toast.success("Đăng ký thành công!");
      navigate("/login");
    } catch (err) {
      toast.error("Đăng ký thất bại!");
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-center text-[#0b1b63] mb-6">
          Đăng ký tài khoản
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="ho_ten"
            placeholder="Họ tên"
            value={form.ho_ten}
            onChange={handleChange}
            className="w-full border p-2 rounded-md"
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="w-full border p-2 rounded-md"
            required
          />

          <input
            type="password"
            name="mat_khau"
            placeholder="Mật khẩu"
            value={form.mat_khau}
            onChange={handleChange}
            className="w-full border p-2 rounded-md"
            required
          />

          <input
            type="text"
            name="so_dien_thoai"
            placeholder="Số điện thoại"
            value={form.so_dien_thoai}
            onChange={handleChange}
            className="w-full border p-2 rounded-md"
          />

          <input
            type="text"
            name="dia_chi"
            placeholder="Địa chỉ"
            value={form.dia_chi}
            onChange={handleChange}
            className="w-full border p-2 rounded-md"
          />

          <input
            type="date"
            name="ngay_sinh"
            value={form.ngay_sinh}
            onChange={handleChange}
            className="w-full border p-2 rounded-md"
          />

          <button
            type="submit"
            className="w-full bg-[#0b1b63] text-white py-2 rounded-md hover:bg-[#14238c]"
          >
            Đăng ký
          </button>
        </form>

        <p className="text-sm text-center text-gray-600 mt-4">
          Đã có tài khoản?{" "}
          <a
            href="/"
            className="text-[#0b1b63] font-semibold hover:underline"
          >
            Đăng nhập
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;
