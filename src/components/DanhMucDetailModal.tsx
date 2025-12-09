import { useState, useEffect } from "react";
import type { DanhMuc } from "@/services/danhmuc";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  danhMuc: DanhMuc | null;
  onSave: (data: { id: number; ten: string; mota: string; anh?: string; trang_thai: boolean }) => void;
}

export default function DanhMucDetailModal({ isOpen, onClose, danhMuc, onSave }: Props) {
  const [ten, setTen] = useState("");
  const [mota, setMota] = useState("");
  const [anh, setAnh] = useState("");
  const [trangThai, setTrangThai] = useState(true);

  useEffect(() => {
    if (danhMuc) {
      setTen(danhMuc.ten);
      setMota(danhMuc.mota);
      setAnh(danhMuc.anh || "");
      setTrangThai(danhMuc.trang_thai ?? true);
    }
  }, [danhMuc]);

  if (!isOpen || !danhMuc) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4 text-left">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-800">Chi tiết danh mục</h2>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-3 text-gray-800">
          <p><span className="font-semibold">ID:</span> {danhMuc.id}</p>

          <div>
            <label className="font-semibold">Tên:</label>
            <input
              type="text"
              className="mt-1 w-full px-3 py-2 border rounded-md"
              value={ten}
              onChange={(e) => setTen(e.target.value)}
            />
          </div>

          <div>
            <label className="font-semibold">Mô tả:</label>
            <textarea
              className="mt-1 w-full px-3 py-2 border rounded-md"
              value={mota}
              onChange={(e) => setMota(e.target.value)}
            />
          </div>

          <div>
            <label className="font-semibold">Link ảnh:</label>
            <input
              type="text"
              className="mt-1 w-full px-3 py-2 border rounded-md"
              value={anh}
              onChange={(e) => setAnh(e.target.value)}
            />
            {anh && <img src={anh} alt={ten} className="mt-2 w-32 h-32 object-cover rounded" />}
          </div>

          <div className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              checked={trangThai}
              onChange={(e) => setTrangThai(e.target.checked)}
            />
            <span className="font-semibold">Hiển thị</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
          >
            Đóng
          </button>

          <button
            onClick={() => onSave({ id: danhMuc.id, ten, mota, anh, trang_thai: trangThai })}
            className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
