import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import axios from "axios";

export interface MauSac {
  id_mau?: number;
  sp_id?: number;
  ten_mau: string;
  ma_mau?: string;
  anh_mau?: string;
}

export interface NewMau {
  sp_id?: number;
  ten_mau: string;
  ma_mau?: string;
  anh_mau?: File;
}

interface MauSacProps {
  sp_id?: number;
  danhSachMau?: MauSac[];
}

export default function MauSacManager({ sp_id }: MauSacProps) {
  const [mauList, setMauList] = useState<MauSac[]>([]);
  const [newMau, setNewMau] = useState<NewMau>({ ten_mau: "", sp_id });

  // Load danh sách màu
const fetchMauSac = async () => {
  try {
    const res = await axios.get("http://localhost:8080/api/mau-sac/detail", {
      params: { sp_id },
    });

    // ✅ Nếu dữ liệu null thì gán thành []
    const data = res.data || [];
    setMauList(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error("Lỗi tải danh sách màu:", error);
    setMauList([]); // fallback khi lỗi
  }
};


useEffect(() => {
  if (sp_id) fetchMauSac();
}, [sp_id]);


  // 🟢 Thêm màu mới
  const handleAdd = async () => {
    if (!newMau.ten_mau.trim()) return;

    try {
      const formData = new FormData();
      formData.append("ten_mau", newMau.ten_mau);
      if (newMau.sp_id) formData.append("sp_id", newMau.sp_id.toString());
      if (newMau.anh_mau) formData.append("anh_mau", newMau.anh_mau);

      const res = await axios.post("http://localhost:8080/api/mau-sac", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMauList((prev) => [...prev, res.data]);
      setNewMau({ ten_mau: "", sp_id });
    } catch (error) {
      console.error("❌ Lỗi thêm màu:", error);
    }
  };

  //  Xóa màu
  const handleDelete = async (id_mau?: number) => {
    if (!id_mau) return;
    try {
      await axios.delete("http://localhost:8080/api/mau-sac", {
        params: { id: id_mau },
      });
      setMauList((prev) => prev.filter((m) => m.id_mau !== id_mau));
    } catch (error) {
      console.error("❌ Lỗi xóa màu:", error);
    }
  };

  return (
    <div className="space-y-4 mt-4">
      <h3 className="text-lg font-semibold text-gray-700">Danh sách màu sắc</h3>

      {mauList.length > 0 ? (
        mauList.map((item) => {
          const anhMau = item.anh_mau
            ? `http://localhost:8080/img/${item.anh_mau}`
            : null;

          return (
            <div
              key={item.id_mau || `new-${item.ten_mau}-${Date.now()}`}
              className="flex items-center justify-between border p-3 rounded-lg shadow-sm bg-white hover:shadow-md transition"
            >
              <div className="flex flex-col w-[40%]">
                <p className="text-gray-600">Màu: {item.ten_mau}</p>
              </div>

              <div className="w-[120px] h-[120px] flex items-center justify-center">
                {anhMau ? (
                  <img
                    src={anhMau}
                    alt={item.ten_mau}
                    className="w-full h-full object-cover rounded-lg border"
                  />
                ) : (
                  <div className="text-gray-400 text-sm italic">Chưa có ảnh</div>
                )}
              </div>

              <button
                onClick={() => handleDelete(item.id_mau)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          );
        })
      ) : (
        <p className="text-gray-500 italic">Chưa có màu nào</p>
      )}

      {/* Form thêm mới */}
      <div className="border-t pt-4">
        <h4 className="font-medium mb-2 text-gray-700">Thêm mới</h4>
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="Tên màu"
            value={newMau.ten_mau}
            onChange={(e) =>
              setNewMau((prev) => ({ ...prev, ten_mau: e.target.value }))
            }
            className="border rounded px-3 py-2 w-40"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setNewMau((prev) => ({ ...prev, anh_mau: e.target.files?.[0] }))
            }
            className="border rounded px-3 py-2 w-52"
          />
          {newMau.anh_mau && (
            <img
              src={URL.createObjectURL(newMau.anh_mau)}
              alt="preview"
              className="w-16 h-16 object-cover rounded border"
            />
          )}
          <button
            onClick={handleAdd}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Thêm
          </button>
        </div>
      </div>
    </div>
  );
}
