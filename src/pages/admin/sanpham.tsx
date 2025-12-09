// File: QlSanpham.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Edit, Info, Trash } from "lucide-react";
import { toast } from "react-toastify";
import axios from "axios";
import { 
  getSanphams, 
  createSanpham, 
  updateSanpham, 
  deleteSanpham ,
  getSanphamWithDetail
} from "@/services/sanpham";
import type { Sanpham , SanphamJoin } from "@/services/sanpham";
import SanphamDetailModal from "@/components/SanphamDetailModal";

export default function QlSanpham() {
  const [sanphams, setSanphams] = useState<SanphamJoin[]>([]);
  const [filteredSP, setFilteredSP] = useState<SanphamJoin[]>([]);
  const [selected, setSelected] = useState<Sanpham | null>(null);
  const [selectedSP, setSelectedSP] = useState<Sanpham | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [sp_ten, setSpTen] = useState("");
  const [sp_mota, setSpMota] = useState("");
  const [sp_gia, setSpGia] = useState("");
  const [dm_id, setDmId] = useState<number | null>(null);
  const [sp_soluongton, setSpSoLuongTon] = useState(0);
  const [search, setSearch] = useState("");
const [sp_anhbia, setSpAnhbia] = useState<string | File | null>(null);
const navigate = useNavigate();
  const handleAdd=()=>{
    navigate("/pages/admin/Addsanpham");
  }
  useEffect(() => {
    fetchSanphams();
  }, []);

  useEffect(() => {
    if (!search) {
      setFilteredSP(sanphams);
    } else {
      const s = search.toLowerCase();
      setFilteredSP(
        sanphams.filter(sp =>
          sp.sp_ten.toLowerCase().includes(s) ||
          sp.sp_id.toString().includes(s) ||
          sp.dm_id.toString().includes(s)
        )
      );
    }
  }, [search, sanphams])

const fetchSanphams = async () => {
  
  try {
    const data = await getSanphamWithDetail();

    // Đảm bảo luôn là mảng
    const sanphamArray: SanphamJoin[] = Array.isArray(data) ? data : [];

    setSanphams(sanphamArray);
    setFilteredSP(sanphamArray);
  } catch (error: any) {
    console.error("Lỗi khi fetch sản phẩm:", error);
    setSanphams([]);
    setFilteredSP([]);
  }
};


  const resetForm = () => {
    setSelected(null);
    setSpTen("");
    setSpMota("");
    setSpGia("");
    setDmId(null);
    setSpAnhbia(null);
    setSpSoLuongTon(0);
  };

  const handleCreate = async () => {
    if (!sp_ten || !dm_id) return;
    try {
     await createSanpham({
  sp_ten,
  sp_mota,
  sp_gia,
  dm_id,
  sp_anhbia: typeof sp_anhbia === 'string' ? sp_anhbia : undefined,
  sp_soluongton,
});

      toast.success("Tạo sản phẩm thành công!");
      resetForm();
      fetchSanphams();
    } catch (error: any) {
      toast.error("Có lỗi xảy ra!");
      console.error(error);
    }
  };



  const handleDelete = async (sp_id: number) => {
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    try {
      await deleteSanpham(sp_id);
      toast.success("Xóa sản phẩm thành công!");
      fetchSanphams();
    } catch (error: any) {
      console.error(error);
      toast.error("Có lỗi xảy ra khi xóa!");
    }
  };


const handleEdit = (id: number) => {
    navigate(`/pages/admin/sanpham/edit/${id}`); 
  };

async function uploadFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post("/api/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data.url; // giả sử server trả về { url: "..." }
}

  return (
    <div className="p-6 min-h-screen text-black">
      {/* Tìm kiếm */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Danh sách sản phẩm</h2>
        <input
          type="text"
          placeholder="Tìm kiếm theo ID, tên hoặc mã loại..."
          className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-100 text-black w-96 bg-white"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={handleAdd}>Thêm sản phẩm</button>
      </div>
      {/* Bảng sản phẩm */}
<div className="overflow-hidden  shadow bg-white">
  <table className="w-full border-collapse text-sm bg-white">
    <thead className="bg-gray-200 text-black">
      <tr>
        <th className="border px-4 py-2 text-left">Sản phẩm</th>
        <th className="border px-4 py-2 text-left">Danh mục</th>
        <th className="border px-4 py-2 text-center">Tồn kho</th>
        <th className="border px-4 py-2 text-center">Giá (Min - Max)</th>
        <th className="border px-4 py-2 text-center">Trạng thái</th>
        <th className="border px-4 py-2 text-center">Hành động</th>
      </tr>
    </thead>

    <tbody className="bg-white">
      {Array.isArray(filteredSP) && filteredSP.map((sp) => (

     <tr key={sp.sp_id} className="hover:bg-gray-50 border-b border-gray-200">
  {/*  Cột sản phẩm */}
  <td className="px-3 py-2">
    <div className="flex items-center space-x-3">
      {sp.sp_anhbia && (
        <img
          src={`http://localhost:8080/img/${sp.sp_anhbia}`}
          alt={sp.sp_ten}
          className="w-10 h-10 object-cover rounded-md"
        />
      )}
      <div>
        <p className="font-medium text-gray-800">{sp.sp_ten}</p>
        <p className="text-xs text-gray-500">Mã SP: {sp.sp_id}</p>
      </div>
    </div>
  </td>

  {/* Cột danh mục */}
  <td className="px-3 py-2">
    <p className="text-gray-800">{sp.dm_ten || "Không rõ"}</p>
    <p className="text-xs text-gray-500">Mã DM: {sp.dm_id}</p>
  </td>

  {/* 🔵 Cột tồn kho */}
  <td className="px-3 py-2 text-center font-medium text-gray-700">
    {sp.tong_so_luong ?? 0}
  </td>

  {/* 🟣 Cột giá */}
  <td className="px-3 py-2 text-center text-gray-700">
    {sp.gia_min && sp.gia_max ? (
      <span>
        {sp.gia_min.toLocaleString()} - {sp.gia_max.toLocaleString()} ₫
      </span>
    ) : (
      <span>—</span>
    )}
  </td>

  <td className="px-3 py-1 text-center">
    {sp.trang_thai ? (
      <span className="text-green-600 font-medium text-sm">Đang hoạt động</span>
    ) : (
      <span className="text-red-600 font-medium text-sm">Vô hiệu hóa</span>
    )}
  </td>

  <td className="px-2 py-2 text-center flex">
    <div
      onClick={() => handleDelete(sp.sp_id)}
  className="p-2 hover:bg-blue-100 cursor-pointer transition"
    >
      <Trash className="w-4 h-4 inline" />
    </div>
   <div
  onClick={() => handleEdit(sp.sp_id)}
  className="p-2 hover:bg-blue-100 cursor-pointer transition"
  title="Chỉnh sửa"
>
  <Edit className="w-4 h-4 inline" />
</div>

    </td>
</tr>

      ))}
    </tbody>
  </table>
</div>
    </div>
  );
}
