// UserInf.tsx
import { NavLink, Outlet } from "react-router-dom";

export default function UserInf() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar menu */}
      <div className="w-64 bg-white shadow-md">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Tài khoản của tôi</h3>
              <p className="text-xs text-gray-500">Quản lý thông tin cá nhân</p>
            </div>
          </div>
        </div>
        
        <nav className="p-4 space-y-1">
          <NavLink
            to="/pages/user/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? "bg-blue-50 text-blue-700 font-semibold shadow-sm" 
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>Thông tin cá nhân</span>
          </NavLink>
          
          <NavLink
            to="/pages/user/Management_order"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? "bg-blue-50 text-blue-700 font-semibold shadow-sm" 
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span>Đơn hàng của tôi</span>
          </NavLink>
        </nav>
      </div>

      {/* Main content */}
      <main className="flex-1 p-6">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}