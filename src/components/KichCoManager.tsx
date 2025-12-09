  import { useEffect, useState } from "react";
  import axios from "axios";
  import { toast } from "react-toastify";
  import { Trash2 } from "lucide-react";

  interface ISize {
    id_size: number;
    ten_size: string;
    sp_id: number;
  }

  interface KichCoManagerProps {
    spId: number;
  }

  export default function KichCoManager({ spId }: KichCoManagerProps) {
    const [list, setList] = useState<ISize[]>([]);
    const [newKichCo, setNewKichCo] = useState("");

    useEffect(() => {
      if (spId) fetchKichCo();
    }, [spId]);

    // 🟢 Lấy danh sách kích cỡ của sản phẩm
    const fetchKichCo = async () => {
      try {
        const res = await axios.get<ISize[]>(`http://localhost:8080/api/sanpham/${spId}/size`);
        console.log("API size response:", res.data);
console.log("spId type:", typeof spId, "value:", spId);
        setList(res.data || []);
      } catch (err) {
        console.error("Lỗi fetch kích cỡ:", err);
        toast.error("Không thể tải danh sách kích cỡ");
      }
    };

    // 🟡 Thêm kích cỡ mới cho sản phẩm
    const handleAdd = async () => {
      if (!newKichCo.trim()) {
        toast.warn("Vui lòng nhập kích cỡ!");
        return;
      }

      try {
        const body = {
          ten_size: newKichCo, // ✅ khớp với backend struct
          sp_id: spId,
        };

        await axios.post(`http://localhost:8080/api/sanpham/${spId}/size`, body, {
          headers: { "Content-Type": "application/json" },
        });

        toast.success("Đã thêm kích cỡ!");
        setNewKichCo("");
        fetchKichCo();
      } catch (err) {
        console.error("Lỗi khi thêm kích cỡ:", err);
        toast.error("Lỗi khi thêm kích cỡ");
      }
    };

    // 🔴 Xóa kích cỡ
    const handleDelete = async (id: number) => {
      if (!window.confirm("Bạn có chắc muốn xóa kích cỡ này?")) return;
      try {
        await axios.delete(`http://localhost:8080/api/sanpham/size/${id}`);
        toast.success("Đã xóa kích cỡ");
        fetchKichCo();
      } catch (err) {
        console.error("Lỗi khi xóa kích cỡ:", err);
        toast.error("Lỗi khi xóa kích cỡ");
      }
    };

    return (
      <div className="p-3 bg-white rounded shadow">
        <h3 className="font-semibold mb-2">Quản lý kích cỡ sản phẩm</h3>

        {/* Thêm kích cỡ mới */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newKichCo}
            onChange={(e) => setNewKichCo(e.target.value)}
            placeholder="Nhập kích cỡ (VD: S, M, L, XL)"
            className="border px-2 py-1 rounded w-full"
          />
          <button
            onClick={handleAdd}
            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
          >
            Thêm
          </button>
        </div>

        {/* Danh sách kích cỡ */}
        <div className="space-y-2">
          {list.length > 0 ? (
            list.map((kc) => (
              <div key={kc.id_size} className="flex items-center gap-2">
                <input
                  type="text"
                  value={kc.ten_size}
                  disabled
                  className="border rounded px-2 py-1 bg-gray-100 text-gray-600 cursor-not-allowed w-full"
                />
                <button
                  onClick={() => handleDelete(kc.id_size)}
                  className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 flex items-center justify-center"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))
          ) : (
            <p className="text-gray-500 italic">Chưa có kích cỡ nào cho sản phẩm này.</p>
          )}
        </div>
      </div>
    );
  }
