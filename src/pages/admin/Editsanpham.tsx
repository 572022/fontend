import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import KichCoManager from "@/components/KichCoManager";
import MauSacSku from "@/components/MauSacSku";
import "@/style_ctsp.css";
import type { SanphamChitiet } from "@/services/sanpham";
import type { DanhMuc } from "@/services/danhmuc";

export default function Editsanpham() {
  const { id } = useParams();
  const [sanpham, setSanpham] = useState<any>(null);
  const [chiTietList, setChiTietList] = useState<SanphamChitiet[]>([]);
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [mauList, setMauList] = useState<any[]>([]);
  const [sizeList, setSizeList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [spTen, setSpTen] = useState("");
const [spMota, setSpMota] = useState("");

const [spAnhBia, setSpAnhBia] = useState("");
const [imgSlide, setImgSlide] = useState<string[]>([]);
const [trangThai, setTrangThai] = useState<number | null>(null);
  const [chieuCao, setChieuCao] = useState<number | "">("");
  const [chieuDai, setChieuDai] = useState<number | "">("");
  const [chieuRong, setChieuRong] = useState<number | "">("");
  const [canNang, setCanNang] = useState<number | "">("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("http://localhost:8080/api/danhmuc");
        setCategories(res.data);
      } catch (err) {
        console.error("Lỗi tải danh mục:", err);
      }
    };
    fetchCategories();
  }, []);

  // 🔹 Lấy dữ liệu sản phẩm
  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/sanphams/${id}`);
        const data = res.data;
        console.log(" API DATA:", data);
        setSanpham(data);
        setChiTietList(data.chiTietList || []);
        setMauList(data.mauList || []);
        setSizeList(data.sizeList || []);
        setSelectedCategory(data.dm_id?.toString() || "");
        setSpTen(data.sp_ten || "");
        setSpMota(data.sp_mota || "");
        setChieuCao(data.chieu_cao || "");
        setChieuDai(data.chieu_dai || "");
        setChieuRong(data.chieu_rong || "");
        setCanNang(data.can_nang || "");
        setSpAnhBia(data.sp_anhbia || "");
setImgSlide(data.img_slide || []);
setTrangThai(data.trang_thai ?? null);
      } catch (err) {
        console.error("Lỗi tải sản phẩm:", err);
        setError("Không thể tải thông tin sản phẩm.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // 🔹 Cập nhật chi tiết trong table
  const handleInputChange = (
    index: number,
    field: keyof SanphamChitiet,
    value: string | number
  ) => {
    const updated = [...chiTietList];
    (updated[index] as any)[field] = value;
    setChiTietList(updated);
  };

  // 🔹 Hàm cập nhật sản phẩm
const handleUpdate = async () => {
  if (!sanpham) return;

  try {
    const payload = {
      sp_id: sanpham.sp_id,
      sp_ten: spTen,
      sp_mota: spMota,
      dm_id: Number(selectedCategory) || sanpham.dm_id,

      sp_anhbia: spAnhBia,
      img_slide: imgSlide,

      trang_thai: trangThai,

      can_nang: canNang || sanpham.can_nang,
      chieu_dai: chieuDai || sanpham.chieu_dai,
      chieu_rong: chieuRong || sanpham.chieu_rong,
      chieu_cao: chieuCao || sanpham.chieu_cao,

      chiTietList,
      mauList,
      sizeList
    };

    const res = await axios.put(
      `http://localhost:8080/api/sanphams/${sanpham.sp_id}`,
      payload
    );

    if (res.status === 200) {
      alert("Cập nhật thành công!");
    }
  } catch (err) {
    console.error("Lỗi cập nhật:", err);
    alert("Lỗi cập nhật, xem console.");
  }
};


  if (loading) return <p className="text-center mt-10">Đang tải...</p>;
  if (error) return <p className="text-center text-red-600 mt-10">{error}</p>;
  if (!sanpham) return <p className="text-center mt-10">Không tìm thấy sản phẩm.</p>;

  return (
    <div className="max-w-[100%] mx-auto bg-amber-300 mt-0">
      {/* Thanh tiêu đề */}
      <div className="fixed w-5xl h-auto text-left p-2 flex bg-red-600 justify-around top-0 z-50">
        <span className="text-xl text-white font-semibold">
          {sanpham?.sp_ten || "Đang tải..."}
        </span>
        <div>
             <button
            className="m-0 p-1 bg-white text-red-600 rounded-md hover:bg-gray-100"
            onClick={handleUpdate} 
          >
            Cập nhật
          </button>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-gray-800 mb-6 mt-[4%]">
        Chi tiết sản phẩm
      </h2>

      {/* Hình ảnh chính */}
      <div className="flex flex-col md:flex-row gap-2 justify-center">
        <div className="relative w-[200px] h-[200px]">
          {sanpham?.sp_anhbia ? (
            <img
              src={`http://localhost:8080/img/${sanpham.sp_anhbia}`}
              alt={sanpham.sp_ten}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
              <span className="text-gray-400">Không có ảnh</span>
            </div>
          )}
          <div className="absolute bottom-0 left-0 w-full bg-[#77746cbd] text-white text-center text-sm py-1">
            Ảnh chính
          </div>
        </div>

        <div className="w-[40%] flex flex-wrap gap-2 ">
          {Array.isArray(sanpham?.img_slide) && sanpham.img_slide.length > 0 ? (
            sanpham.img_slide.map((img: string, index: number) => (
              <div key={img || index} className="chitiet_img">
                <img
                  src={`http://localhost:8080/img/${img}`}
                  alt={`${sanpham.sp_ten} - ${index + 1}`}
                  className="w-[100px] h-[100px] object-cover hover:scale-105 transition-transform"
                />
              </div>
            ))
          ) : (
            <p className="text-gray-500 italic">Không có ảnh slide</p>
          )}
        </div>
      </div>

      {/* Thông tin sản phẩm */}
      <div className="w-[95%] mx-auto p-6">
        <div className="space-y-6 mt-6 text-left">
          <div>
            <p className="block font-medium text-gray-700 mb-1">Tên sản phẩm</p>
           <input
            type="text"
            value={spTen}
            onChange={(e) => setSpTen(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />

            <p className="block font-medium text-gray-700 mb-1 mt-4">
              Mô tả sản phẩm
            </p>
            <input
              type="text"
              value={spMota}
              onChange={(e) => setSpMota(e.target.value)}
              className="w-full border border-gray-300 p-2 rounded-md"
            />

            {/* Danh mục */}
            <p className="block font-medium text-gray-700 mb-1 mt-4">Danh mục</p>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((dm) => (
                <option key={dm.id} value={dm.id}>
                  {dm.ten}
                </option>
              ))}
            </select>
          </div>

          {/* Quản lý màu và kích cỡ */}
          <MauSacSku key={sanpham?.sp_id} sp_id={sanpham?.sp_id} />
          <KichCoManager spId={sanpham?.sp_id} />

          {/* Bảng chi tiết */}
          <div className="overflow-x-auto mt-4">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Thông tin chi tiết
            </h3>

            <table className="min-w-full border border-gray-300 text-sm">
              <thead className="bg-gray-100">
                <tr className="text-gray-700 text-left">
                  <th className="py-2 px-3 border">Màu sắc</th>
                  <th className="py-2 px-3 border">Kích thước</th>
                  <th className="py-2 px-3 border">Giá bán (VNĐ)</th>
                  <th className="py-2 px-3 border">Số lượng</th>
                  <th className="py-2 px-3 border">SKU</th>
                </tr>
              </thead>

              <tbody>
                {chiTietList.length > 0 ? (
                  chiTietList.map((ct, index) => {
                    const mau =
                      mauList.find((m) => m.id_mau === ct.id_mau)?.ten_mau ||
                      ct.sku?.split(" ")[0] ||
                      "—";
                    const size =
                      sizeList.find((s) => s.id_size === ct.id_size)?.ten_size ||
                      ct.sku?.split(" ")[1] ||
                      "—";

                    return (
                      <tr
                        key={`${ct.id_chitietsp}-${index}`}
                        className="text-gray-800"
                      >
                        <td className="py-2 px-3 border">{mau}</td>
                        <td className="py-2 px-3 border">{size}</td>
                        <td className="py-2 px-3 border">
                          <input
                            type="number"
                            value={ct.gia || 0}
                            onChange={(e) =>
                              handleInputChange(index, "gia", e.target.value)
                            }
                            className="w-full border border-gray-300 rounded-md px-2 py-1 text-right focus:ring-1 focus:ring-blue-400"
                          />
                        </td>
                        <td className="py-2 px-3 border">
                          <input
                            type="number"
                            value={ct.so_luong_ton || 0}
                            onChange={(e) =>
                              handleInputChange(index, "so_luong_ton", e.target.value)
                            }
                            className="w-full border border-gray-300 rounded-md px-2 py-1 text-center focus:ring-1 focus:ring-blue-400"
                          />
                        </td>
                        <td className="py-2 px-3 border">
                          <input
                            type="text"
                            value={ct.sku || ""}
                            onChange={(e) =>
                              handleInputChange(index, "sku", e.target.value)
                            }
                            className="w-full border border-gray-300 rounded-md px-2 py-1 focus:ring-1 focus:ring-blue-400"
                          />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center py-3 text-gray-500 italic"
                    >
                      Không có dữ liệu chi tiết sản phẩm
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

       <section>
            <h3 className="text-lg font-semibold mb-3">Thông số sản phẩm</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Chiều cao */}
              <div>
                <label className="block font-medium mb-1">Chiều cao (cm)</label>
                <input
                  type="number"
                  value={chieuCao}
                  onChange={(e) => setChieuCao(Number(e.target.value))}
                  placeholder="vd: 20"
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Chiều dài */}
              <div>
                <label className="block font-medium mb-1">Chiều dài (cm)</label>
                <input
                  type="number"
                  value={chieuDai}
                  onChange={(e) => setChieuDai(Number(e.target.value))}
                  placeholder="vd: 30"
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Chiều rộng */}
              <div>
                <label className="block font-medium mb-1">Chiều rộng (cm)</label>
                <input
                  type="number"
                  value={chieuRong}
                  onChange={(e) => setChieuRong(Number(e.target.value))}
                  placeholder="vd: 15"
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Cân nặng */}
              <div>
                <label className="block font-medium mb-1">Cân nặng (gram)</label>
                <input
                  type="number"
                  value={canNang}
                  onChange={(e) => setCanNang(Number(e.target.value))}
                  placeholder="vd: 300"
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          </section>

    </div>
  );
}
