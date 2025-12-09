// File: QlDanhmuc.tsx
import { useEffect, useState,useRef  } from "react";
import { FileText, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import axios from "axios";
import { FaUpload } from "react-icons/fa";

import type { DanhMuc } from "@/services/danhmuc";
import {
  getDanhMucs,
  createDanhMuc,
  updateDanhMuc,
  deleteDanhMuc,
} from "@/services/danhmuc";
import DanhMucDetailModal from "@/components/DanhMucDetailModal";

export default function QlDanhmuc() {
  const [danhmucs, setDanhMucs] = useState<DanhMuc[]>([]);
  const [filteredDM, setFilteredDM] = useState<DanhMuc[]>([]);
  const [selectedDM, setSelectedDM] = useState<DanhMuc | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
const fileInputRef = useRef<HTMLInputElement>(null);
  const [ten, setTen] = useState("");
  const [mota, setMota] = useState("");
const [anh, setAnh] = useState<File | string | null>(null);
  const [trangThai, setTrangThai] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchDanhMucs();
  }, []);

  useEffect(() => {
    if (!search) {
      setFilteredDM(danhmucs);
    } else {
      const s = search.toLowerCase();
      setFilteredDM(
        danhmucs.filter(
          (dm) => dm.ten.toLowerCase().includes(s) || dm.id.toString().includes(s)
        )
      );
    }
  }, [search, danhmucs]);

  const fetchDanhMucs = async () => {
    const data = await getDanhMucs();
    setDanhMucs(data);
    setFilteredDM(data);
  };

const handleCreate = async () => {
  if (!ten) return;
  try {
    const formData = new FormData();
    formData.append("ten", ten);
    formData.append("mota", mota);
    formData.append("trang_thai", trangThai ? "true" : "false");

    // Chỉ append file nếu có
    if (anh instanceof File) {
      formData.append("anh", anh);
    }

    await axios.post("http://localhost:8080/api/danhmuc", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    toast.success("Tạo danh mục thành công!");
    setTen("");
    setMota("");
    setAnh(null); // reset về null
    setTrangThai(true);
    fetchDanhMucs();
  } catch (error: any) {
    toast.error("Có lỗi xảy ra!");
    console.error(error);
  }
};


  const handleUpdate = async () => {
    if (!selectedDM) return;
    try {
      await updateDanhMuc(selectedDM.id, { ten, mota, anh, trang_thai: trangThai });
      toast.success("Cập nhật thành công!");
      setSelectedDM(null); setTen(""); setMota(""); setAnh(""); setTrangThai(true);
      fetchDanhMucs();
    } catch (error: any) {
      toast.error("Có lỗi xảy ra!");
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa?")) return;
    try {
      await deleteDanhMuc(id);
      toast.success("Xóa danh mục thành công!");
      fetchDanhMucs();
    } catch (error: any) {
      console.error("Delete error:", error);
      toast.error("Không thể xóa danh mục!");
    }
  };

  const handleDetail = (dm: DanhMuc) => {
    setSelectedDM(dm);
    setIsModalOpen(true);
    setTen(dm.ten);
    setMota(dm.mota);
    setAnh(dm.anh || "");
    setTrangThai(dm.trang_thai ?? true);
  };

  return (
    <div className="min-h-screen">
      {/* Tìm kiếm */}
      <div className="flex items-center justify-between mb-6 m-6">
        <h2 className="text-2xl font-bold text-gray-800">Danh sách danh mục</h2>
        <input
          type="text"
          placeholder="Tìm kiếm theo ID hoặc tên..."
          className="px-4 py-2 border rounded-lg shadow-sm w-96"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className=" flex gap-1 items-center  px-6 w-[90%] m-auto bg-white shadow">

      {/* Tạo/Sửa danh mục */}
     <div className="mt-4 w-full gap-4 m-4  p-4 rounded">
  {/* Tên danh mục */}
  <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
    <label className="w-32 font-semibold">Tên danh mục:</label>
    <input
      type="text"
      placeholder="Tên danh mục"
      className="px-4 py-2 border rounded flex-1 w-full"
      value={ten}
      onChange={(e) => setTen(e.target.value)}
    />
  </div>

  {/* Mô tả */}
  <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
    <label className="w-32 font-semibold">Mô tả:</label>
    <input
      type="text"
      placeholder="Mô tả"
      className="px-4 py-2 border rounded flex-1 w-full"
      value={mota}
      onChange={(e) => setMota(e.target.value)}
    />
  </div>
<div className="flex items-center gap-2">
  {/* Nút tải lên kèm icon */}
  <label className="w-32 font-semibold">Ảnh danh mục:</label>

  <div
    className="flex items-center gap-2 px-3 py-1 border rounded cursor-pointer bg-white hover:bg-gray-100 text-sm"
    onClick={() => fileInputRef.current?.click()}
  >

    <FaUpload />
    <span>{anh ? (typeof anh === "string" ? "Ảnh hiện tại" : anh.name) : "Tải lên"}</span>
  </div>

  {/* Input file ẩn */}
  <input
    type="file"
    accept="image/*"
    className="hidden"
    ref={fileInputRef}
    onChange={(e) => {
      if (e.target.files && e.target.files[0]) setAnh(e.target.files[0]);
    }}
  />

  {/* Preview ảnh nếu có */}
  {anh && (
    <img
      src={typeof anh === "string" ? anh : URL.createObjectURL(anh)}
      alt="preview"
      className="w-12 h-12 object-cover rounded"
    />
  )}
</div>
    </div>

        {/* Upload ảnh */}
      <label className="flex items-center gap-2 ">
          <input
            type="checkbox"
            checked={trangThai}
            onChange={(e) => setTrangThai(e.target.checked)}
          />
          Hiển thị 
        </label>

        <button
          onClick={selectedDM ? handleUpdate : handleCreate}
          className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Lưu
        </button>

            </div>

      {/* Bảng danh mục */}
      <div className="overflow-hidden shadow m-6">
        <table className="w-full border-collapse bg-white">
          <thead>
            <tr className="bg-[#009996] text-white ">
              <th className="border p-3 text-left">ID</th>
              <th className="border p-3 text-left">Tên danh mục</th>
              <th className="border p-3 text-left">Mô tả</th>
              <th className="border p-3 text-left">Ảnh</th>
              <th className="border p-3 text-center">Trạng thái</th>
              <th className="border p-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredDM.map((dm, index) => (
              <tr
  key={dm.id}
  className={`${index % 2 === 0 ? "bg-white" : "bg-white"} hover:bg-gray-100`}
>
  <td className="p-2 border-b">{dm.id}</td>
  <td className="p-2 border-b">{dm.ten}</td>
  <td className="p-2 border-b">{dm.mota}</td>
  <td className="p-2 border-b text-center">
    {dm.anh ? (
      <img
        src={`http://localhost:8080/img/${dm.anh}`}
        alt={dm.ten}
        className="w-16 h-16 object-cover rounded"
      />
    ) : "-"}
  </td>
  <td className="p-2 border-b text-center">{dm.trang_thai ? "Hiển thị" : "Ẩn"}</td>
  <td className="p-2 border-b text-center">
    <div className="flex justify-center gap-1">
      <button
        onClick={() => handleDetail(dm)}
        className="bg-white border text-gray-500 rounded hover:text-yellow-600 hover:border-yellow-600"
        title="Chi tiết"
      >
        <FileText size={20} />
      </button>
      <button
        onClick={() => handleDelete(dm.id)}
        className="bg-white border text-gray-500 rounded hover:text-red-600 hover:border-red-600"
        title="Xóa"
      >
        <Trash2 size={20} />
      </button>
    </div>
  </td>
</tr>

            ))}
          </tbody>
        </table>
      </div>

      {/* Modal chi tiết */}
      {isModalOpen && selectedDM && (
        <DanhMucDetailModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          danhMuc={selectedDM}
          onSave={async (data) => {
            try {
              await updateDanhMuc(data.id, {
                ten: data.ten,
                mota: data.mota,
                anh: data.anh,
                trang_thai: data.trang_thai,
              });
              toast.success("Cập nhật thành công!");
              setIsModalOpen(false);
              fetchDanhMucs();
            } catch (error: any) {
              toast.error("Có lỗi xảy ra khi cập nhật!");
              console.error(error);
            }
          }}
        />
      )}
    </div>
  );
}
