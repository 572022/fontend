import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from "react-toastify";

import Dashboard from './pages/admin/Dashboard';
import SidebarLayout from './layout/SidebarLayout';
import Sanpham from './pages/admin/sanpham';
import Addsanpham from './pages/admin/Addsanpham';
import QlDanhmuc from './pages/admin/QlDanhmuc';
import Editsanpham from './pages/admin/Editsanpham';
import DonHangManager from './pages/admin/Donhang/DonHangManager';
import DonHangCancel from './pages/admin/Donhang/DonHangCancel';
import DonHangReturn from './pages/admin/Donhang/DonHangReturn.tsx';
import Login from './pages/admin/Taikhoan/Login';
import Register from './pages/admin/Taikhoan/Register';
import DetailOrder from './pages/admin/Donhang/DetailOrder';
import DonHangReturnDetail from './pages/admin/Donhang/DonHangReturnDetail';

// user
import UserLayout from './layout/UserLayout';
import Home from './pages/user/Home';
import DetailProduct from './pages/user/DetailProduct';
import Cart from '@/pages/user/Cart';
import Checkout from '@/pages/user/Checkout';
import UserInf from '@/layout/UserInf';
import DanhMucLayout from '@/layout/DanhMucLayout';

import Management_order from '@/pages/user/Management_order';
import UserProfile from './pages/user/UserProfile';
import OrderDetail from '@/pages/user/OrderDetail';
import OrderReturn from '@/pages/user/OrderReturn';
import PayPalSuccess from '@/pages/user/PayPalSuccess.tsx';
import PayPalCancel from '@/pages/user/PayPalCancel.tsx';
import type { JSX } from 'react';
import KhachHangManager from '@/pages/admin/KhachHangManager.tsx';
import VoucherManager from '@/pages/admin/Voucher/VoucherManager.tsx';
import { ImportIcon } from 'lucide-react';
import CreateVoucher from '@/pages/admin/Voucher/CreateVoucher.tsx';
import QlBanner from '@/pages/admin/Banner/QlBanner.tsx';
import CreateBanner from '@/pages/admin/Banner/CreateBanner.tsx';
import TaiKhoanNVManager from '@/pages/admin/TKNV/TaiKhoanNVManager.tsx';
import DanhMucProducts from '@/pages/user/DanhMucProducts.tsx';
import ProductVoucherList from '@/pages/admin/Voucher/ProductVoucherList.tsx';
import Qldanhgia from '@/pages/admin/Qldanhgia.tsx';
function App() {
  interface ProtectedRouteProps {
    allowedRoles: string[];
    children: JSX.Element;
  }

  const ProtectedRoute = ({ allowedRoles, children }: ProtectedRouteProps) => {
    const userRole = localStorage.getItem("role")?.toLowerCase();

    if (!userRole) {
      return <Navigate to="/Login" replace />;
    }

    if (!allowedRoles.map(r => r.toLowerCase()).includes(userRole)) {
      return (
        <div className="flex items-center justify-center h-screen">
          <h1 className="text-xl font-bold text-red-600">
             Bạn không có quyền truy cập!
          </h1>
        </div>
      );
    }

    return children;
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Navigate to="/pages/user/Home" replace />} />
        <Route path="/Login" element={<Login />} />
        <Route path="/Register" element={<Register />} />

        {/* Admin routes */}
        <Route path="/pages/admin" element={
          <ProtectedRoute allowedRoles={['staff','store_owner']}>
            <SidebarLayout />
          </ProtectedRoute>
        }>
          {/* Dashboard chỉ store_owner */}
          <Route path="Dashboard" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <Dashboard />
            </ProtectedRoute>
          } />
           <Route path="Qldanhgia" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <Qldanhgia />
            </ProtectedRoute>
            
          } />   
            <Route path="QlVoucher" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <VoucherManager />
            </ProtectedRoute>
            
          } />   
            <Route path="vouchers/ProductVoucherList" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <ProductVoucherList />
            </ProtectedRoute>
            
          } />   
          <Route path="vouchers/create" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <CreateVoucher />
            </ProtectedRoute>
            
          } />
           <Route path="vouchers/create/:id" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <CreateVoucher />
            </ProtectedRoute>
            
          } />
          <Route path="Banner" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <QlBanner />
            </ProtectedRoute>
            
          } />
          <Route path="banner/create" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <CreateBanner />
            </ProtectedRoute>
            
          } />
          <Route path="banner/create/:id" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <CreateBanner />
            </ProtectedRoute>
            
          } />
          {/* Nhân viên và store_owner xem sản phẩm */}
          <Route path="sanpham" element={
            <ProtectedRoute allowedRoles={['staff','store_owner']}>
              <Sanpham />
            </ProtectedRoute>
          } />

          {/* Chỉ store_owner thêm/sửa sản phẩm */}
          <Route path="Addsanpham" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <Addsanpham />
            </ProtectedRoute>
          } />
          <Route path="sanpham/edit/:id" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <Editsanpham />
            </ProtectedRoute>
          } />
           <Route path="QlDanhmuc" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <QlDanhmuc />
            </ProtectedRoute>
          } />
          <Route path="TaiKhoanNVManager" element={
            <ProtectedRoute allowedRoles={['store_owner']}>
              <TaiKhoanNVManager />
            </ProtectedRoute>
          } />
          {/* Quản lý đơn hàng */}
          <Route path="Donhang/DonHangManager" element={
            <ProtectedRoute allowedRoles={['staff','store_owner']}>
              <DonHangManager />
            </ProtectedRoute>
          } />
          <Route path="Donhang/DonHangCancel" element={
            <ProtectedRoute allowedRoles={['staff','store_owner']}>
              <DonHangCancel />
            </ProtectedRoute>
          } />
          <Route path="Donhang/:dh_id" element={
            <ProtectedRoute allowedRoles={['staff','store_owner']}>
              <DetailOrder />
            </ProtectedRoute>
          } />

          {/* Quản lý đơn trả hàng */}
          <Route path="Donhang/DonHangReturn" element={
            <ProtectedRoute allowedRoles={['staff','store_owner']}>
              <DonHangReturn />
            </ProtectedRoute>
          } />
          <Route path="donhang/return/:id" element={
            <ProtectedRoute allowedRoles={['staff','store_owner']}>
              <DonHangReturnDetail />
            </ProtectedRoute>
          } />
            <Route path="KhachHangManager" element={
            <ProtectedRoute allowedRoles={['staff','store_owner']}>
              <KhachHangManager />
            </ProtectedRoute>
          } />
        </Route>

        {/* User routes - giữ nguyên */}
        <Route path="/pages/user" element={<UserLayout />}>
          <Route path="Home" element={<Home />} />
            <Route path="DetailProduct/:id" element={<DetailProduct />} />

          <Route path="Cart" element={<Cart />} />
          <Route path='Checkout' element={<Checkout />} />
          <Route path="paypal-success" element={<PayPalSuccess />} />
          <Route path="paypal-cancel" element={<PayPalCancel />} />
          <Route element={<UserInf />}>
            <Route path="Management_order" element={<Management_order />} />
            <Route path="profile" element={<UserProfile />} />
            <Route path="orderreturn/:id" element={<OrderReturn />} />
            <Route path="order-detail/:id" element={<OrderDetail />} />
          </Route>
                    <Route path="danhmuc/:id" element={<DanhMucProducts />} />

           <Route element={<DanhMucLayout />}>
          <Route path="danhmuc/:id/all" element={<DanhMucProducts />} />
          <Route path="danhmuc/:id/sale" element={<DanhMucProducts />} />
          <Route path="danhmuc/:id/sort/:type" element={<DanhMucProducts />} />
        </Route>
        </Route>

        {/* Redirect nếu không khớp route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  )
}

export default App;
