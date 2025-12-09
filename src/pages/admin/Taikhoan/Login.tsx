import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import GoogleLoginButton from "./GoogleLoginButton";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    const res = await axios.post("http://localhost:8080/api/login", {
      email,
      mat_khau: password,
      
    });

    console.log("Login API:", res.data);
    const user = res.data.user;

    if (!user) {
      toast.error("Không nhận được thông tin người dùng!");
      return;
    }
console.log("user.trangThai|", user.trangThai, "|");
 if (user.trangThai === "Blocked") {
      toast.error("Tài khoản của bạn đã bị khóa. Liên hệ admin để mở lại.");
      return; // không lưu token, không redirect
    }

    // Lưu token, user, role
    if (res.data.token) localStorage.setItem("token", res.data.token);
    if (res.data.user) localStorage.setItem("user", JSON.stringify(res.data.user));
    if (res.data.role) localStorage.setItem("role", res.data.role);

    // Kiểm tra có trang cần redirect không
    const redirectPath = localStorage.getItem("redirectAfterLogin");
    const role = res.data.role?.toLowerCase();

    toast.success("Đăng nhập thành công!");

    if (redirectPath) {
      //  Nếu có redirect tạm, xóa nó sau khi dùng
      localStorage.removeItem("redirectAfterLogin");
      window.location.href = redirectPath;
      return;
    }

    //  Nếu không có redirect tạm, chuyển theo role
    if (role === "store_owner") {
  toast.success("Đăng nhập Admin thành công!");
  window.location.href = "/pages/admin/Dashboard"; // store_owner được toàn quyền
} else if (role === "staff") {
  toast.success("Đăng nhập Nhân viên thành công!");
  window.location.href = "/pages/admin/Donhang/DonHangManager"; // staff chỉ được quyền xem sản phẩm + đơn hàng
} 
else {
      window.location.href = "/pages/user/Home";
    }
  } catch (err) {
    console.error(err);
    toast.error("Sai email hoặc mật khẩu!");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="flex h-screen">
      {/* LEFT SIDE */}
      <div
        className="w-[50%] relative text-white flex flex-col justify-center items-center bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://i.pinimg.com/1200x/89/31/f9/8931f94c4e70b73c374424fb7fa81c04.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-[#0b1b63]/80" />
        <div className="relative z-10 flex flex-col items-center text-center px-8">
          <div className="bg-yellow-400 w-14 h-14 rounded-full flex items-center justify-center mb-6 shadow-lg">
            <span className="text-[#0b1b63] text-3xl font-bold"></span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-wide mb-1">
            Chào mừng đến với
          </h2>
          <h3 className="text-4xl font-bold text-yellow-300 mb-4">E-FASHION</h3>
          <p className="text-2xl font-semibold">Have a</p>
          <p className="text-4xl font-extrabold text-yellow-400 mt-1">GOOD DAY</p>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div
        className="w-[50%] flex justify-center items-center bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://i.pinimg.com/1200x/bd/06/57/bd0657f593c54b392a2e48db4e105e8b.jpg')",
        }}
      >
        <form
          onSubmit={handleLogin}
          className="bg-white w-100 p-6 shadow-md rounded-md"
        >
          <h2 className="text-2xl font-semibold text-center text-[#0b1b63] mb-6">
            Đăng nhập
          </h2>

          <div className="mb-4">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#0b1b63]"
              required
            />
          </div>

          <div className="relative w-full mb-4">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#0b1b63]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <div className="text-left mb-4">
            <a href="#" className="text-sm text-[#0b1b63] hover:underline">
              Quên mật khẩu?
            </a>
          </div>

          <button
            type="submit"
            className="w-full bg-[#0b1b63] text-white py-2 rounded-md font-semibold hover:bg-[#162488] transition"
            disabled={loading}
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>   
        <GoogleLoginButton
  onSuccess={async (id_token) => {
    try {
      const res = await fetch("http://localhost:8080/api/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_token }),
      });

      const data = await res.json();
      console.log("User logged in:", data);

      if (!data.token) {
        toast.error("Google Login thất bại!");
        return;
      }

      // ===== Lưu localStorage =====
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user || {}));
      localStorage.setItem("role", data.user?.vai_tro || "customer");

      toast.success("Đăng nhập Google thành công!");

      // ===== Điều hướng =====
      const role = (data.user?.vai_tro || "customer").toLowerCase();

      if (role === "admin" || role === "store_owner") {
        window.location.href = "/pages/admin/Dashboard";
      } else {
        window.location.href = "/pages/user/Home";
      }

    } catch (err) {
      console.error(err);
      toast.error("Không thể đăng nhập bằng Google!");
    }
  }}
/>


          <p className="text-center text-sm text-gray-600 mt-4">
            Bạn chưa có tài khoản?{" "}
            <a
              href="/Register"
              className="text-[#0b1b63] font-semibold hover:underline"
            >
              Đăng kí
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
