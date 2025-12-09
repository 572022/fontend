import React, { useState, useEffect } from "react";
import { Outlet, NavLink } from "react-router-dom";
import { FaSearch, FaChevronDown, FaBell, FaGlobe, FaComment, FaShoppingCart, FaUser, FaBox } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import CartIcon from "@/components/CartIcon";

export default function UserLayout() {
  const [user, setUser] = useState<{ name?: string; role?: string } | null>(null);
  const [openMenu, setOpenMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Lấy thông tin user từ localStorage
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const parsedUser = JSON.parse(userStr);
        setUser(parsedUser);
        console.log("User từ localStorage:", parsedUser);
      } catch (err) {
        console.error("Không thể parse user từ localStorage:", err);
        setUser(null);
      }
    } else {
      setUser(null);
      console.log("Chưa có user trong localStorage");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setUser(null);
    navigate("/pages/user/Home", { replace: true });
  };

  return (
    <div className="w-full text-black font-sans min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Header */}
      <header className="w-full bg-gradient-to-b from-gray-900 to-gray-800 text-white shadow-lg">
        {/* Top Bar */}
        <div className="bg-gray-900 border-b border-gray-700 py-2 px-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            {/* Left - Welcome text */}
            <div className="text-sm text-gray-300">

          </div>

            {/* Right - Top menu */}
            <ul className="flex gap-4 items-center text-sm">
              <li className="relative group">
                <button className="flex items-center gap-1 hover:text-blue-400 transition-colors">
                  <FaBell className="w-4 h-4" />
                  <span className="hidden md:inline">Thông báo</span>
                </button>
                <div className="absolute top-full right-0 mt-1 w-64 bg-white text-black p-4 shadow-xl rounded-lg hidden group-hover:block z-50 border border-gray-200">
                  <div className="flex flex-col items-center mb-3">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mb-3">
                      <FaBell className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-gray-600 text-center">Đăng nhập để xem thông báo</p>
                  </div>
                  <div className="flex gap-2 justify-center">
                    <NavLink to="/Register">
                      <button className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-md hover:from-blue-700 hover:to-blue-800 transition-all text-sm">
                        Đăng ký
                      </button>
                    </NavLink>
                    <NavLink to="/Login">
                      <button className="px-3 py-1.5 bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-md hover:from-gray-800 hover:to-gray-900 transition-all text-sm">
                        Đăng nhập
                      </button>
                    </NavLink>
                  </div>
                </div>
              </li>
              
              <li>
                <a href="#" className="flex items-center gap-1 hover:text-blue-400 transition-colors">
                  <FaComment className="w-4 h-4" />
                  <span className="hidden md:inline">Hỗ trợ</span>
                </a>
              </li>
              
              <li className="relative group">
                <button className="flex items-center gap-1 hover:text-blue-400 transition-colors">
                  <FaGlobe className="w-4 h-4" />
                  <span className="hidden md:inline">Tiếng Việt</span>
                  <FaChevronDown className="w-3 h-3" />
                </button>
                <div className="absolute top-full right-0 mt-1 w-40 bg-white text-black p-3 shadow-xl rounded-lg hidden group-hover:block z-50 border border-gray-200">
                  <p className="px-3 py-2 hover:bg-blue-50 rounded cursor-pointer transition-colors">Tiếng Việt</p>
                  <p className="px-3 py-2 hover:bg-blue-50 rounded cursor-pointer transition-colors">English</p>
                </div>
              </li>

              {/* User Menu */}
              <li className="relative">
                {user ? (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                      <span className="font-medium">{user.name?.charAt(0).toUpperCase() || "U"}</span>
                    </div>
                    <button
                      onClick={() => setOpenMenu(!openMenu)}
                      className="flex items-center gap-1 hover:text-blue-400 transition-colors"
                    >
                      <span className="hidden md:inline">{user.name || "User"}</span>
                      <FaChevronDown className={`w-3 h-3 transition-transform ${openMenu ? "rotate-180" : ""}`} />
                    </button>

                    {openMenu && (
                      <div className="absolute top-full right-0 mt-2 w-56 bg-white text-gray-800 rounded-xl shadow-2xl z-50 border border-gray-200 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-gray-50">
                          <p className="font-semibold text-gray-900">{user.name || "Người dùng"}</p>
                          <p className="text-sm text-gray-500">{user.role || "Khách hàng"}</p>
                        </div>
                        <NavLink
                          to="/pages/user/profile"
                          className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors"
                          onClick={() => setOpenMenu(false)}
                        >
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FaUser className="w-4 h-4 text-blue-600" />
                          </div>
                          <span>Tài khoản</span>
                        </NavLink>
                        <NavLink
                          to="/pages/user/Management_order"
                          className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors"
                          onClick={() => setOpenMenu(false)}
                        >
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FaBox className="w-4 h-4 text-blue-600" />
                          </div>
                          <span>Đơn mua</span>
                        </NavLink>
                        <div className="border-t border-gray-100">
                          <button
                            onClick={handleLogout}
                            className="w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 transition-colors flex items-center gap-3"
                          >
                            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                              </svg>
                            </div>
                            <span>Đăng xuất</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <NavLink to="/Register">
                      <button className="px-3 py-1.5 bg-gradient-to-r from-blue-700 to-blue-800 text-white  hover:from-blue-700 hover:to-blue-800 transition-all text-sm whitespace-nowrap">
                        Đăng ký
                      </button>
                    </NavLink>
                    <NavLink to="/Login">
                      <button className="px-3 py-1.5 bg-gradient-to-r from-gray-700 to-gray-800 text-white  hover:from-gray-800 hover:to-gray-900 transition-all text-sm whitespace-nowrap">
                        Đăng nhập
                      </button>
                    </NavLink>
                  </div>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Main Header with Logo and Search */}
       <div className="py-4 px-4 bg-gray-900">
  <div className="max-w-7xl mx-auto flex items-center justify-center">

    {/* Logo */}
    <NavLink 
      to="/pages/user/home" 
      className="flex items-center gap-6 flex-shrink-0"
    >
      <h1 className="text-2xl font-bold mr-5 bg-gradient-to-r from-blue-300 to-blue-700 bg-clip-text text-transparent">
        E-Fashion
      </h1>
    </NavLink>

    {/* Search + Button + Cart */}

    <div className="flex items-center flex-1 max-w-4xl justify-end">
    
      {/* Search Input */}
      <input
        type="search"
        placeholder="Tìm kiếm sản phẩm, thương hiệu..."
        className="w-full px-5 py-2 border-2 border-gray-600 bg-gray-800 
                   text-white placeholder-gray-400
                   focus:outline-none focus:border-blue-500 transition-all"
      />

      {/* Button */}
      <button className="px-5 py-2 mr-4 bg-gradient-to-r from-blue-500 to-blue-600 border-2 border-blue-500
                         hover:from-blue-600 hover:to-blue-700 
                          text-white font-medium flex items-center gap-2">
        <FaSearch className="w-4 h-4" />
        <span>Tìm</span>
      </button>

      {/* Cart Icon */}
      <CartIcon />
    </div>

  </div>
</div>

      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-200px)]">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-b from-gray-900 to-gray-800 text-white py-8 mt-8 border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">

                <h3 className="text-xl font-bold">E-Fashion</h3>
              </div>
              <p className="text-gray-400 text-sm">
                Thương hiệu thời trang cao cấp với chất lượng tốt nhất và giá cả hợp lý.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-blue-300">Liên kết</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Về chúng tôi</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Tuyển dụng</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Chính sách bảo mật</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Điều khoản sử dụng</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-blue-300">Hỗ trợ</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Trung tâm trợ giúp</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Hướng dẫn mua hàng</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Chính sách đổi trả</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Vận chuyển</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-blue-300">Liên hệ</h4>
              <ul className="space-y-2">
                <li className="text-gray-400">Email: support@efashion.com</li>
                <li className="text-gray-400">Hotline: 1900 1234</li>
                <li className="text-gray-400">Địa chỉ: 123 Nguyễn Văn Linh, Quận 7, TP.HCM</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-500 text-sm">
            <p>© 2024 E-Fashion. Tất cả các quyền được bảo lưu.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}