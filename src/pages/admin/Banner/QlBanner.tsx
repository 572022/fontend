import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import HomeBanner from "@/components/HomeBanner";

interface Banner {
  id: number;
  col_span: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  order_index: number;
  title: string;
  image_url: string;
  type_banner: string;
  link_url: string;
}

export default function QlBanner() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/admin/banners", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setBanners(res.data))
      .catch((err) => {
        console.error(err);
        toast.error("Lỗi load banner");
      });
  }, [token]);

  const handleDelete = (id: number) => {
    if (!window.confirm("Bạn có chắc muốn xóa banner này?")) return;
    axios
      .delete(`http://localhost:8080/api/admin/banners/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(() => setBanners(banners.filter((b) => b.id !== id)))
      .catch((err) => {
        console.error(err);
        toast.error("Xóa banner thất bại");
      });
  };

  return (
  <div className="max-w-6xl mx-auto p-4">
    {/* Header */}
    <div className="flex justify-between items-center mb-4">
      <h1 className="text-2xl font-bold">Quản lý Banner</h1>
      <button
        onClick={() => navigate("/pages/admin/banner/create")}
        className="px-4 py-2 bg-[#127b79] hover:bg-[#084a49] text-white  shadow"
      >
        + Thêm Banner
      </button>
    </div>

    {/* Table */}
    <div className="overflow-x-auto bg-white shadow ">
      <table className="min-w-full ">
        <thead className="bg-gray-200 text-gray-700">
          <tr>
            <th className=" px-3 py-2">Tên Banner</th>
            <th className=" px-3 py-2">Ảnh</th>
            <th className=" px-3 py-2">Loại</th>
            <th className=" px-3 py-2">Link</th>
            <th className=" px-3 py-2">Vị trí</th>
            <th className=" px-3 py-2">Kích thước</th>
            <th className=" px-3 py-2">Trạng thái</th>
            <th className=" px-3 py-2">Hành động</th>
          </tr>
        </thead>

        <tbody>
          {banners.map((b) => (
            <tr
              key={b.id}
              className="hover:bg-gray-50 transition border-b"
            >
              <td className="px-3 py-2 font-medium">{b.title}</td>

              <td className="px-3 py-2">
                <img
                  src={b.image_url}
                  alt={b.title}
                  className="w-16 h-16 rounded object-cover border"
                />
              </td>

              <td className="px-3 py-2 text-center">{b.type_banner || ""}</td>

              <td className="px-3 py-2 text-blue-600 underline break-all">
                { b.link_url || ""}
              </td>

              <td className="px-3 py-2 text-center">
                { b.order_index ?? ""}
              </td>

              <td className="px-3 py-2 text-center">{b.col_span}</td>

              <td className="px-3 py-2 text-center">
                <span
                  className={`px-2 py-1 text-sm rounded ${
                    b.active
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {b.active ? "Hiển thị" : "Ẩn"}
                </span>
              </td>

              <td className="px-3 py-2 text-center space-x-2">
                <button
                  onClick={() =>
                    navigate(`/pages/admin/banner/create/${b.id}`)
                  }
                  className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg shadow"
                >
                  Sửa
                </button>

                <button
                  onClick={() => handleDelete(b.id)}
                  className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow"
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
   <div className="mt-6 text-left">
      {!showPreview && (
        <button
          onClick={() => setShowPreview(true)}
          className="px-4 py-2 bg-[#127b79] hover:bg-[#084a49] text-white rounded shadow"
        >
          Xem trước Home Banner
        </button>
      )}

      {showPreview && (
        <div className="mt-4">
          <HomeBanner />
          <button
            onClick={() => setShowPreview(false)}
            className="mt-2 px-4 py-2 bg-gray-500 hover:bg-gray-700 text-white rounded shadow"
          >
            Ẩn Banner
          </button>
        </div>
      )}
    </div>
 
    </div>
  );
}
