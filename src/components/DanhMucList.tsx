// src/components/DanhMucList.tsx
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

interface DanhMuc {
  id: number;
  ten: string;
  mota: string;
  anh: string;
  trangThai: string;
}

const DanhMucList: React.FC = () => {
  const [danhMucs, setDanhMucs] = useState<DanhMuc[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchDanhMuc = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/api/danhmuc");
      setDanhMucs(res.data);
    } catch (err) {
      toast.error("Không thể tải danh mục");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDanhMuc();
  }, []);

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 300, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin h-8 w-8 rounded-full border-2 border-gray-300 border-t-black"></div>
      </div>
    );
  }
return (
  <div className="py-10 px-4 md:px-6 relative max-w-7xl mx-auto">
    {/* Header */}
    <div className="text-center mb-10">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3 tracking-tight">
        Danh Mục Sản Phẩm
      </h1>
      <p className="text-gray-500 md:text-lg max-w-2xl mx-auto">
        Khám phá các danh mục sản phẩm đa dạng của chúng tôi
      </p>
    </div>

    {/* Container chính */}
    <div className="relative">
      {/* Nút mũi tên trái - nhỏ hơn */}
<div
  onClick={scrollLeft}
  className="absolute left-0 top-1/2 -translate-y-1/2 
             text-4xl md:text-4xl text-gray-400 
             cursor-pointer select-none z-20
             hover:text-gray-900 transition-colors"
>
  &lsaquo;
</div>


      {/* Slider */}
      <div
        ref={scrollRef}
        className="flex gap-6 md:gap-8 overflow-x-auto scroll-smooth px-4 py-2 scrollbar-hide"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {danhMucs.map((dm) => (
          <div
            key={dm.id}
            onClick={() => navigate(`/pages/user/danhmuc/${dm.id}`)}
            className="flex flex-col items-center cursor-pointer shrink-0 group transition-transform duration-300 hover:-translate-y-1"
          >
            {/* Container ảnh - xoá gradient background */}
            <div className="relative w-20 h-20 md:w-32 md:h-32  overflow-hidden p-3 shadow-md group-hover:shadow-lg transition-all duration-300">
              {/* Container ảnh bên trong */}
              <div className="relative w-full h-full rounded-xl overflow-hidden">
                <img
                  src={`http://localhost:8080/img/${dm.anh}`}
                  alt={dm.ten}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  onError={(e) =>
                    (e.currentTarget.src =
                      "https://images.unsplash.com/photo-1556228578-9c360e1d8d34?q=80&w=1287&auto=format&fit=crop")
                  }
                />
                {/* Overlay mờ khi hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
              </div>
              
              {/* Hiệu ứng ánh sáng góc - điều chỉnh lại */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500">
                <div className="absolute top-0 left-0 w-16 h-16 bg-white blur-xl -translate-x-1/3 -translate-y-1/3" />
              </div>
            </div>

            {/* Tên danh mục */}
            <p className="text-sm font-semibold text-gray-800 mt-4 text-center max-w-[120px] md:max-w-[140px] group-hover:text-blue-600 transition-colors duration-300 line-clamp-2">
              {dm.ten}
            </p>
            
            {/* Đường gạch dưới - tinh tế */}
            <div className="w-0 group-hover:w-6 h-0.5 bg-gradient-to-r from-blue-400 to-blue-500 mt-1.5 transition-all duration-300 rounded-full"></div>
                       
          </div>
        ))}
      </div>

      {/* Nút mũi tên phải - nhỏ hơn */}
    <div
  onClick={scrollRight}
  className="absolute right-0 top-1/2 -translate-y-1/2
             text-3xl md:text-4xl text-gray-400
             cursor-pointer select-none z-20
             hover:text-gray-900 transition-colors"
>
  &rsaquo;
</div>


      {/* Gradient overlay mỏng hơn */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-8 md:w-12 bg-gradient-to-r from-white to-transparent z-0" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 md:w-12 bg-gradient-to-l from-white to-transparent z-0" />
    </div>

  </div>
);
};

export default DanhMucList;
