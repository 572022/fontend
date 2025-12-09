import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import AddToCartButtons from "@/components/AddToCartButtons";
import ProductReviews from "@/components/ProductReviews";
import ProductStats from "@/components/ProductStats";
import SoldCount from "@/components/SoldCount";
import SoldCountHome from "@/components/SoldCountHome";
import TopSoldProducts from "@/components/TopProduct";
interface ChiTiet { id_chitietsp: number; gia: number;giagiam:number; sku: string; anh_chitiet: string; so_luong_ton: number; }
interface Mau { id_mau: number; ten_mau: string; anh_mau: string; }
interface Sizeproduct { id_size: number; ten_size: string; }
interface DanhGia { ten_nguoi_dung: string; noi_dung: string; sao: number; }

interface SanphamChitiet {
  sp_id: number;
  dm_id: number;
  sp_ten: string;
  sp_mota: string;
  sp_anhbia: string;
  trang_thai: boolean;
  img_slide: string[];
  chiTietList: ChiTiet[];
  mauList: Mau[];
  sizeList: Sizeproduct[];
  gia_min: number;
  gia_max: number;
  giagiam: number;
  danh_gia?: DanhGia[];
  da_ban?: number;
}

const DetailProduct: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<SanphamChitiet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  // 🔹 Quan trọng: state cho màu sắc và size
  const [selectedMau, setSelectedMau] = useState<string | undefined>(undefined);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!id) return;
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await axios.get<SanphamChitiet>(`http://localhost:8080/api/sanphams/${id}`);
        console.log("resdata",res.data);
        setProduct(res.data);
      } catch (err: any) {
        console.error(err);
        setError(err.response?.data || "Không tìm thấy sản phẩm");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);
const minGiaGiam = product
  ? Math.min(...product.chiTietList.map(ct => ct.giagiam > 0 ? ct.giagiam : ct.gia))
  : 0;

  if (loading) return <div>Đang tải sản phẩm...</div>;
  if (error) return <div>{error}</div>;
  if (!product) return <div>Không tìm thấy sản phẩm</div>;

  return (
    <div className="p-3 w-[95%] m-auto">
      <div className="flex flex-col md:flex-row p-6 bg-white shadow">
        {/* Bên trái: ảnh */}
        <div className="flex flex-col gap-4 md:w-1/2 m-auto p-5 ">
          <img
            src={`http://localhost:8080/img/${product.sp_anhbia}`}
            alt={product.sp_ten}
            className="w-[350px] h-[350px] object-cover rounded p-5 m-auto"
          />
          <div className="flex gap-2 overflow-x-auto">
            {product.img_slide.map((img, idx) => (
              <img
                key={idx}
                src={`http://localhost:8080/img/${img}`}
                alt={`slide ${idx}`}
                className="w-20 h-20 object-cover rounded cursor-pointer hover:ring-2 hover:ring-blue-500"
              />
            ))}
          </div>
        </div>

        {/* Bên phải: thông tin sản phẩm*/}
        <div className="flex-1 flex flex-col gap-4 md:w-1/2 text-left">
          <h1 className="text-2xl md:text-3xl ">{product.sp_ten}</h1>
          <ProductStats sp_id={product.sp_id} />

        {/* Giá */}
<div className="text-xl font-semibold text-red-600 relative">
  {product && minGiaGiam < product.gia_max ? (
    <div className="flex  gap-1">
        {/* Giá giảm */}
      <span className="text-2xl font-bold text-[#ee4d2d]">
        {minGiaGiam.toLocaleString("vi-VN")}₫
      </span>

        <span className="text-sm text-gray-400 line-through">
        {product.gia_max.toLocaleString("vi-VN")}₫
      </span>
    </div>
  ) : product && product.gia_min === product.gia_max ? (
    // Không giảm, giá cố định
    <span>{product.gia_min.toLocaleString("vi-VN")}₫</span>
  ) : (
    // Không giảm, khoảng giá min-max
    <span>
      {product.gia_min.toLocaleString("vi-VN")}₫ - {product.gia_max.toLocaleString("vi-VN")}₫
    </span>
  )}
</div>



          {!product.trang_thai && <span className="text-red-600 font-bold">Hết hàng</span>}

          {/* Màu sắc */}
          <div className="flex items-center gap-2">
            <span className="font-semibold w-20">Màu sắc:</span>
            {product.mauList.map((m) => (
              <div
                key={m.id_mau}
                onClick={() => setSelectedMau(m.ten_mau)}
                className={`flex items-center gap-2 border border-gray-300  px-3 py-1 cursor-pointer ${
                  selectedMau === m.ten_mau ? "bg-gray-100" : "border-gray-300"
                }`}
              >
                <img src={`http://localhost:8080/img/${m.anh_mau}`} alt={m.ten_mau} className="w-10 h-10 object-cover" />
                <span className="text-sm">{m.ten_mau}</span>
              </div>
            ))}
          </div>

          {/* Kích thước */}
          <div className="flex items-center gap-2">
            <span className="font-semibold w-20">Size:</span>
            {product.sizeList.map((sz) => (
              <span
                key={sz.id_size}
                onClick={() => setSelectedSize(sz.ten_size)}
                className={`px-4 py-1 border border-gray-300  rounded cursor-pointer ${
                  selectedSize === sz.ten_size ? "bg-gray-100" : ""
                }`}
              >
                {sz.ten_size}
              </span>
            ))}
          </div>

          {/* Chọn số lượng */}
          <div className="flex items-center gap-2 mt-4">
           <span className="font-semibold w-20">Số lượng:</span>
            <button className="px-3 py-1 border border-gray-300  rounded" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>-</button>
            <span className="px-4">{quantity}</span>
            <button className="px-3 py-1 border border-gray-300 rounded" onClick={() => setQuantity((q) => q + 1)}>+</button>
          </div> 

          {/* Thêm vào giỏ hàng / Mua ngay */}
        <AddToCartButtons
          sanpham={product}
          quantity={quantity}
          selectedMau={selectedMau}
          selectedSize={selectedSize}
          gia={minGiaGiam > 0 ? minGiaGiam : undefined}
        />
        </div>
      </div>
      <div className="flex bg-white shadow mt-4 p-4">
        <div className="flex-1 w-[75%] ">
         {/* Chi tiết sản phẩm */}
      <div className="text-left mt-6">
        <h2 className="text-xl font-bold mb-2 bg-[#fffbf8] p-3">Chi tiết sản phẩm</h2>
        <p>{product.sp_mota || "Chưa có mô tả"}</p>
      </div>

      {/* đánh giá bình luận */}
      <ProductReviews sp_id={product.sp_id} />
      </div>
      <div className=" w-[25%]">
        <div className="p-1 m-4 ">
        <h2 className=" font-bold mb-2 bg-[#fffbf8] p-3">Sản phẩm bán chạy</h2>
            <div className="w-[100%]"><TopSoldProducts  />     </div>  
        </div>
      </div>
      </div>
      {/* sản phẩm cùng danh mục */}
      <div className="text-left bg-white shadow mt-4 p-4">
        <h2 className="text-xl font-bold mb-2 bg-amber-100 p-3">Các sản phẩm khác</h2>
      </div>
    </div>
  );
};

export default DetailProduct;
