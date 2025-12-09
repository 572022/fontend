import React, { useEffect, useState } from "react";
import type { DanhMuc } from "@/services/danhmuc";
import axios from "axios";
import "@/style_ctsp.css";
import { toast } from "react-toastify";

interface Mau {
  ten: string;
  file: File | null;
  preview: string;
}

export default function Addsanpham() {
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const [tenSP, setTenSP] = useState("");
  const [moTa, setMoTa] = useState("");
  const [anhChinh, setAnhChinh] = useState<File | null>(null);
  const [anhPhu, setAnhPhu] = useState<(File | null)[]>(Array(6).fill(null));

  // màu sắc
  const [mauMoi, setMauMoi] = useState("");
  const [fileMau, setFileMau] = useState<File | null>(null);
  const [listMau, setListMau] = useState<Mau[]>([]);

  // kích thước
  const [ktMoi, setKtMoi] = useState("");
  const [listKichThuoc, setListKichThuoc] = useState<string[]>([]);

  // biến thể
  const [bienThe, setBienThe] = useState<any[]>([]);
// thông số
const [chieuCao, setChieuCao] = useState("");
const [chieuDai, setChieuDai] = useState("");
const [chieuRong, setChieuRong] = useState("");
const [canNang, setCanNang] = useState("");
  // --- Lấy danh mục ---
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

  // --- Thêm màu ---
  const handleAddMau = () => {
    if (!mauMoi || !fileMau)
      return toast.warning("Vui lòng nhập tên màu và chọn ảnh!");

    const newMau: Mau = {
      ten: mauMoi,
      file: fileMau,
      preview: URL.createObjectURL(fileMau),
    };

    setListMau([...listMau, newMau]);
    setMauMoi("");
    setFileMau(null);
  };

  // --- Thêm kích thước ---
  const handleAddSize = () => {
    if (!ktMoi.trim()) return toast.warning("Vui lòng nhập kích thước");
    if (listKichThuoc.includes(ktMoi.trim()))
      return toast.info("Kích thước này đã tồn tại!");
    setListKichThuoc([...listKichThuoc, ktMoi]);
    setKtMoi("");
  };

  // --- Tạo biến thể ---
  const handleGenerateVariants = () => {
    const newVariants: any[] = [];
    listMau.forEach((m) => {
      listKichThuoc.forEach((k) => {
        newVariants.push({
          mau: m.ten,
          kichthuoc: k,
          gia: "",
          soluong: "",
          sku: `${m.ten} ${k}`,
        });
      });
    });
    setBienThe(newVariants);
  };


  const handleSaveProduct = async () => {
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("sp_ten", tenSP);
      formData.append("sp_mota", moTa);
      formData.append("dm_id", selectedCategory);
      formData.append("trang_thai", "true");

      formData.append("chieu_cao", chieuCao);
      formData.append("chieu_dai", chieuDai);
      formData.append("chieu_rong", chieuRong);
      formData.append("can_nang", canNang);

      // Ảnh chính
      if (anhChinh) formData.append("sp_anhbia", anhChinh);

      // Ảnh phụ
      anhPhu.forEach((file) => {
        if (file) formData.append("img_slide", file);
      });

      // CHUẨN HÓA DỮ LIỆU CHI TIẾT
      const chiTietFormatted = bienThe.map((v) => ({
        gia: Number(v.gia) || 0,
        so_luong_ton: Number(v.soluong) || 0,
        trang_thai: true,
        sku: v.sku,
        anh_chitiet: listMau.find((m) => m.ten === v.mau)?.file?.name || "",
      }));
      formData.append("chitiet", JSON.stringify(chiTietFormatted));

      //  Gửi danh sách màu (tên + file)
      const listMauFormatted = listMau.map((m) => ({
        ten_mau: m.ten,
        anh_mau: m.file ? m.file.name : "",
      }));
      formData.append("mau_sac", JSON.stringify(listMauFormatted));

      //  Gửi file ảnh màu thực tế
      listMau.forEach((m) => {
        if (m.file) {
          formData.append("anh_mau_files", m.file);
        }
      });
  console.log("listKichThuoc:", listKichThuoc);
  console.log("type:", Array.isArray(listKichThuoc) ? "Array" : typeof listKichThuoc);
      //  Gửi size
      formData.append("kich_thuoc", JSON.stringify(listKichThuoc));

      await axios.post("http://localhost:8080/api/sanphams", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Đã lưu sản phẩm thành công!");
    } catch (err) {
      console.error(err);
      toast.error("Lưu sản phẩm thất bại!");
    }
  };


  return (  
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-3">
        <button className="text-blue-600 hover:underline">
          ← Quay về trang chủ
        </button>
        <div className="flex gap-2">
          <button className="px-4 py-2 border rounded-lg hover:bg-gray-100">
            Lưu làm nháp
          </button>
          <button
            onClick={handleSaveProduct}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Lưu sản phẩm
          </button>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-800">Thêm sản phẩm mới</h2>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* --- FORM NHẬP --- */}
        <div className="flex-1 bg-white rounded-xl shadow p-6 space-y-6">
          {/* Thông tin cơ bản */}
          <section>
            <h3 className="text-lg font-semibold mb-3">Thông tin cơ bản</h3>
            <div className="mb-4">
              <label className="block font-medium mb-1">Tên sản phẩm</label>
              <input
                type="text"
                placeholder="Nhập tên sản phẩm..."
                value={tenSP}
                onChange={(e) => setTenSP(e.target.value)}
                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </section>

          {/* Ảnh chính & Ảnh phụ */}
  <section>
            <h3 className="text-lg font-semibold mb-3">Chọn hình ảnh</h3>

            <div className="flex flex-col md:flex-row gap-3 items-start">
              {/* Ảnh chính */}
              <div className="flex flex-col items-center">
                <div className="relative w-[200px] h-[200px] flex items-center justify-center bg-gray-50 border rounded-lg overflow-hidden">
                  {anhChinh ? (
                    <img
                      src={URL.createObjectURL(anhChinh)}
                      alt="Ảnh chính"
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <span className="text-sm text-gray-500">Ảnh chính</span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setAnhChinh(file);
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">Ảnh chính</p>
              </div>

              {/* Ảnh phụ (6 ô cố định) */}
              <div className="flex w-[400px] flex-wrap">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="relative w-[100px] h-[100px] flex items-center justify-center bg-gray-50 border rounded-lg m-1 overflow-hidden"
                  >
                    {anhPhu[i] ? (
                      <>
                        <img
                          src={URL.createObjectURL(anhPhu[i]!)}
                          alt={`Ảnh phụ ${i + 1}`}
                          className="object-cover w-full h-full"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newList = [...anhPhu];
                            newList[i] = null;
                            setAnhPhu(newList);
                          }}
                          className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs"
                        >
                          ×
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="text-xs text-gray-400">
                          Ảnh phụ {i + 1}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const newList = [...anhPhu];
                              newList[i] = file;
                              setAnhPhu(newList);
                            }
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>


          {/* Danh mục */}
          <section>
            <h3 className="text-lg font-semibold mb-3">Chọn danh mục</h3>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((dm) => (
                <option key={dm.id} value={dm.id}>
                  {dm.ten}
                </option>
              ))}
            </select>
          </section>

          {/* Biến thể */}
          <section>
            <h3 className="text-lg font-semibold mb-3">Thêm biến thể</h3>

            {/* Màu sắc */}
            <div className="flex items-center gap-3 mb-4">
              <input
                type="text"
                placeholder="Tên màu sắc"
                value={mauMoi}
                onChange={(e) => setMauMoi(e.target.value)}
                className="flex-1 border rounded-lg p-2"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFileMau(e.target.files?.[0] || null)}
                className="border rounded-lg p-2 bg-white"
              />
              <button
                onClick={handleAddMau}
                className="px-3 py-2 bg-blue-500 text-white rounded-lg"
              >
                Lưu màu
              </button>
            </div>

            <div className="flex flex-wrap gap-3 mb-4">
              {listMau.map((m, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center border rounded-lg p-2 bg-gray-50 w-[100px]"
                >
                  <img
                    src={m.preview}
                    alt={m.ten}
                    className="w-12 h-12 object-cover rounded mb-1"
                  />
                  <span className="text-xs">{m.ten}</span>
                </div>
              ))}
            </div>

            {/* Kích thước */}
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Nhập kích thước"
                value={ktMoi}
                onChange={(e) => setKtMoi(e.target.value)}
                className="w-full border rounded-lg p-2"
              />
              <button
                onClick={handleAddSize}
                className="px-3 py-2 bg-blue-500 text-white rounded-lg"
              >
                Lưu kích thước
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {listKichThuoc.map((k, i) => (
                <span
                  key={i}
                  className="px-2 py-1 border rounded-lg bg-gray-100 text-sm"
                >
                  {k}
                </span>
              ))}
            </div>

            {/* Tạo biến thể */}
            <button
              onClick={handleGenerateVariants}
              className="px-4 py-2 bg-green-500 text-white rounded-lg mb-3"
            >
              Tạo biến thể
            </button>

            {bienThe.length > 0 && (
              <table className="w-full border-collapse border text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="py-2 px-3 border">Màu sắc</th>
                    <th className="py-2 px-3 border">Kích thước</th>
                    <th className="py-2 px-3 border">SKU</th>
                    <th className="py-2 px-3 border">Giá bán</th>
                    <th className="py-2 px-3 border">Số lượng</th>
                  </tr>
                </thead>
                <tbody>
                  {bienThe.map((b, i) => (
                    <tr key={i}>
                      <td className="border p-2">{b.mau}</td>
                      <td className="border p-2">{b.kichthuoc}</td>
                      <td className="border p-2">{b.sku}</td>
                      <td className="border p-2">
                        <input
                          type="number"
                          value={b.gia}
                          onChange={(e) => {
                            const newList = [...bienThe];
                            newList[i].gia = e.target.value;
                            setBienThe(newList);
                          }}
                          className="border p-1 w-full"
                        />
                      </td>
                      <td className="border p-2">
                        <input
                          type="number"
                          value={b.soluong}
                          onChange={(e) => {
                            const newList = [...bienThe];
                            newList[i].soluong = e.target.value;
                            setBienThe(newList);
                          }}
                          className="border p-1 w-full"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {/* Mô tả */}
          <section>
            <h3 className="text-lg font-semibold mb-2">Mô tả sản phẩm</h3>
            <textarea
              rows={4}
              value={moTa}
              onChange={(e) => setMoTa(e.target.value)}
              placeholder="Nhập mô tả sản phẩm..."
              className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
            />
          </section>

          {/* Thuộc tính vật lý */}
          <section>
            <h3 className="text-lg font-semibold mb-3">Thông số sản phẩm</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Chiều cao */}
              <div>
                <label className="block font-medium mb-1">Chiều cao (cm)</label>
                <input
                  type="number"
                  value={chieuCao}
                  onChange={(e) => setChieuCao(e.target.value)}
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
                  onChange={(e) => setChieuDai(e.target.value)}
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
                  onChange={(e) => setChieuRong(e.target.value)}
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
                  onChange={(e) => setCanNang(e.target.value)}
                  placeholder="vd: 300"
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          </section>

        </div>

        {/* --- Xem trước --- */}
        <div className="lg:w-[25%] bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-3">Xem trước sản phẩm</h3>
          <div className="border rounded-lg overflow-hidden bg-gray-50 p-3">
            <div className="aspect-square bg-gray-200 mb-3 flex items-center justify-center">
              {anhChinh ? (
                <img
                  src={URL.createObjectURL(anhChinh)}
                  alt="Preview"
                  className="object-cover w-full h-full"
                />
              ) : (
                <span className="text-sm text-gray-400">Chưa chọn ảnh</span>
              )}
            </div>
            <h4 className="font-medium text-gray-800">
              {tenSP || "Tên sản phẩm demo"}
            </h4>
            <p className="text-gray-500 text-sm mt-1">
              Danh mục:{" "}
              {selectedCategory
                ? categories.find((c) => c.id === Number(selectedCategory))?.ten
                : "--"}
            </p>
            <p className="text-red-600 font-semibold mt-2">
              Giá:{" "}
              {bienThe.length > 0
                ? `${Math.min(...bienThe.map((b) => Number(b.gia) || 0))} - ${Math.max(
                    ...bienThe.map((b) => Number(b.gia) || 0)
                  )} VNĐ`
                : "--"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
