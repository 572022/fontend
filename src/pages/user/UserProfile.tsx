import React, { useEffect, useState } from "react";
import axios from "axios";

interface User {
  user_id: number;
  ho_ten: string;
  email: string;
  so_dien_thoai: string;
  dia_chi: string;
  ngay_sinh: string;
  vai_tro: string;
}

const UserProfile = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    ho_ten: "",
    email: "",
    so_dien_thoai: "",
    dia_chi: "",
    ngay_sinh: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const token = localStorage.getItem("token");

  // Fetch profile khi component mount
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        console.error("No token found");
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get("http://localhost:8080/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
        setForm({
          ho_ten: res.data.ho_ten,
          email: res.data.email,
          so_dien_thoai: res.data.so_dien_thoai,
          dia_chi: res.data.dia_chi,
          ngay_sinh: res.data.ngay_sinh?.split("T")[0] || "",
        });
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!token) return alert("Token missing. Please login again.");
    try {
      await axios.put("http://localhost:8080/api/users/profile", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Cập nhật thông tin thành công!");
      setEditMode(false);
      setUser({ ...user!, ...form });
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Cập nhật thất bại!");
    }
  };

  const handlePasswordChange = async () => {
    if (!token) return alert("Token missing. Please login again.");
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("Mật khẩu mới không khớp!");
      return;
    }
    try {
      await axios.put(
        "http://localhost:8080/api/users/change-password",
        {
          old_password: passwordForm.oldPassword,
          new_password: passwordForm.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Đổi mật khẩu thành công!");
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      console.error("Error changing password:", err);
      alert("Đổi mật khẩu thất bại!");
    }
  };

  if (loading) return <p>Đang tải...</p>;
  if (!user) return <p>Không tìm thấy thông tin người dùng.</p>;

  return (
    <div className="max-w-md mx-auto p-4 bg-white shadow rounded">
      <h2 className="text-xl font-semibold mb-4">Thông tin người dùng</h2>

      {["ho_ten", "email", "so_dien_thoai", "dia_chi", "ngay_sinh"].map((field) => (
        <div className="mb-4" key={field}>
          <label className="block font-medium">
            {field === "ho_ten"
              ? "Họ tên"
              : field === "so_dien_thoai"
              ? "Số điện thoại"
              : field === "dia_chi"
              ? "Địa chỉ"
              : field === "ngay_sinh"
              ? "Ngày sinh"
              : "Email"}
          </label>
          <input
            type={field === "ngay_sinh" ? "date" : field === "email" ? "email" : "text"}
            name={field}
            value={(form as any)[field]}
            onChange={handleChange}
            disabled={!editMode}
            className="border w-full p-2 rounded"
          />
        </div>
      ))}

      {editMode ? (
        <div className="flex gap-2">
          <button onClick={handleSave} className="bg-blue-500 text-white px-4 py-2 rounded">
            Lưu
          </button>
          <button onClick={() => setEditMode(false)} className="bg-gray-300 px-4 py-2 rounded">
            Hủy
          </button>
        </div>
      ) : (
        <button onClick={() => setEditMode(true)} className="bg-green-500 text-white px-4 py-2 rounded">
          Chỉnh sửa thông tin
        </button>
      )}

      <hr className="my-4" />

      <h3 className="text-lg font-semibold mb-2">Đổi mật khẩu</h3>
      <div className="mb-2">
        <input
          type="password"
          placeholder="Mật khẩu cũ"
          value={passwordForm.oldPassword}
          onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
          className="border w-full p-2 rounded mb-2"
        />
        <input
          type="password"
          placeholder="Mật khẩu mới"
          value={passwordForm.newPassword}
          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
          className="border w-full p-2 rounded mb-2"
        />
        <input
          type="password"
          placeholder="Xác nhận mật khẩu mới"
          value={passwordForm.confirmPassword}
          onChange={(e) =>
            setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
          }
          className="border w-full p-2 rounded"
        />
      </div>
      <button onClick={handlePasswordChange} className="bg-red-500 text-white px-4 py-2 rounded">
        Đổi mật khẩu
      </button>
    </div>
  );
};

export default UserProfile;
