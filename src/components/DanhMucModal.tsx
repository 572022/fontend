// src/components/DanhMucModal.tsx
import type { DanhMuc } from "@/services/danhmuc";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  danhMuc: DanhMuc | null;
  onSave: (data: { ten: string; mota: string }) => void;
  ten: string;
  mota: string;
  setTen: (val: string) => void;
  setMota: (val: string) => void;
}

export default function DanhMucModal({
  isOpen,
  onClose,
  danhMuc,
  onSave,
  ten,
  mota,
  setTen,
  setMota,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-[400px]">
        <h3 className="text-lg font-semibold mb-4">
          {danhMuc ? "Chỉnh sửa danh mục" : "Thêm danh mục"}
        </h3>

        <input
          type="text"
          value={ten}
          onChange={(e) => setTen(e.target.value)}
          placeholder="Tên danh mục"
          className="border px-3 py-2 rounded w-full mb-3 text-black"
        />
        <input
          type="text"
          value={mota}
          onChange={(e) => setMota(e.target.value)}
          placeholder="Mô tả"
          className="border px-3 py-2 rounded w-full mb-3 text-black"
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 rounded"
          >
            Đóng
          </button>
          <button
            onClick={() => onSave({ ten, mota })}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
