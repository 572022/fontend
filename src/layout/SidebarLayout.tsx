import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import {
  FiHome,
  FiLayers,
  FiBox,
 FiShoppingCart,
 FiUsers,
  FiFileText,
  FiChevronDown,
  FiChevronUp
}  
 from "react-icons/fi";
export default function SidebarLayout() {
    const user= JSON.parse(localStorage.getItem("user") ||"{}");
    const [openMenu, setOpenMenu] = useState<string | null>(null);
    const toggleMenu = (menu: string) => {
        setOpenMenu(openMenu === menu ? null : menu);
    };
    const handleLogout= ()=>{
        localStorage.removeItem("user");
        window.location.href="/";
    }
    const linkClass = ({ isActive }: { isActive: boolean }) =>` !text-gray-800 p-2 flex items-center gap-2 font-sans hover:bg-slate-300 ${
      isActive ? "bg-slate-200 font-semibold" : ""
    }`;
  return (  
    <div className=' text-black w-full text-[15px]'>
         <aside
            className={
                'sidebar  bg-[#fff] text-black p-2 w-[18%] md:w-[18%] fixed top-0 left-0 bottom-0 z-30 shadow overflow-y-auto scroll-smooth' 
                }
            >
                 <nav className="flex flex-col gap-4  text-black">

                 <NavLink to="/pages/admin/Dashboard" className={linkClass}>
                    <FiHome className="inline m-0" /> Dashboard
                </NavLink>
                <div className="w-[100%] h-[1px] bg-gray-300"></div>
                <div>
                    <div
                    onClick={() => toggleMenu("donhang")}
                    className={`${linkClass} w-full text-left flex justify-between`}
                    >
                    <span className="flex items-center gap-2">
                        <FiBox /> Đơn hàng
                    </span>
                        {openMenu === "donhang" ? <FiChevronUp /> : <FiChevronDown />}

                    </div>

                    {openMenu === "donhang" && (
                    <div className="ml-3 mt-1 flex flex-col gap-1 text-[14px]">
                        <NavLink to="/pages/admin/Donhang/DonHangManager" className={linkClass}>
                        Quản lý đơn hàng
                        </NavLink>
                        {/* <NavLink to="/pages/admin/Donhang/DonHangCancel" className={linkClass}>
                        Quản lý yêu cầu hủy đơn
                        </NavLink> */}
                       <NavLink to="/pages/admin/Donhang/DonHangReturn" className={linkClass}>
                        Quản lý trả hàng
                        </NavLink>
                    </div>
                    )}
                </div>
               <div className="w-[100%] h-[1px] bg-gray-300"></div>

                <div>
                    <div
                    onClick={() => toggleMenu("sanpham")}
                    className={`${linkClass} w-full text-left flex justify-between`}
                    >
                    <span className="flex items-center gap-2">
                        <FiBox /> Sản phẩm
                    </span>
                        {openMenu === "sanpham" ? <FiChevronUp /> : <FiChevronDown />}

                    </div>

                    {openMenu === "sanpham" && (
                    <div className="ml-4 mt-1 flex flex-col gap-1 ">
                        <NavLink to="/pages/admin/sanpham" className={linkClass}>
                        Danh sách sản phẩm
                        </NavLink>
                        <NavLink to="/pages/admin/Addsanpham" className={linkClass}>
                        Thêm sản phẩm
                        </NavLink>
                    </div>
                    )}
                </div>
                <div className="w-[100%] h-[1px] bg-gray-300"></div>

                <NavLink to="/pages/admin/QlDanhmuc" className={linkClass}>
                    <FiLayers className="inline m-0" /> Quản lý danh mục
                </NavLink>
                <div
                    onClick={() => toggleMenu("voucher")}
                    className={`${linkClass} w-full text-left flex justify-between`}
                    >
                    <span className="flex items-center gap-2">
                        <FiBox /> Voucher
                    </span>
                        {openMenu === "voucher" ? <FiChevronUp /> : <FiChevronDown />}

                </div>
                 {openMenu === "voucher" && (
                    <div className="ml-4 mt-1 flex flex-col gap-1 ">
                        <NavLink to="/pages/admin/QlVoucher" className={linkClass}>
                    <FiLayers className="inline m-0" /> Quản lý Voucher
                </NavLink>
                <NavLink to="/pages/admin/vouchers/ProductVoucherList" className={linkClass}>
                    <FiLayers className="inline m-0" /> Danh sách giảm giá
                </NavLink>
                    </div>
                    )}               
                 <NavLink to="/pages/admin/Banner" className={linkClass}>
                    <FiLayers className="inline m-0" /> Quản lý Banner
                </NavLink>
                 <NavLink to="/pages/admin/Qldanhgia" className={linkClass}>
                    <FiLayers className="inline m-0" /> Quản lý bài viết
                </NavLink>
                <NavLink to="/pages/admin/KhachHangManager" className={linkClass}>
                    <FiUsers className="inline m-0" /> Quản lý khách hàng
                </NavLink>
                <NavLink to="/pages/admin/TaiKhoanNVManager" className={linkClass}>
                    <FiUsers className="inline m-0" /> Quản lý tài khoản
                </NavLink>
                <div className="">
                    <span>
                        Xin chào: <strong>{user.ho_ten}</strong>
                    </span>
                    <button onClick={handleLogout} className="text-red-500">
                        Đăng xuất
                    </button>
                    </div>
                </nav>
        </aside>
            
        <main className="p-2 mt-1  ml-[17%] bg-[#f9f9f9]">
      <Outlet />
    </main>
    </div>
  )
}
