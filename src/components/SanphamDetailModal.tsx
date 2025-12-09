// File: SanphamDetailModal.tsx
import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Sanpham } from "@/services/sanpham";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  sanpham: Sanpham;
  onSave: (data: Sanpham) => Promise<void>;
}

export default function SanphamDetailModal({ isOpen, onClose, sanpham, onSave }: Props) {
  const [sp_ten, setSpTen] = useState(sanpham.sp_ten);
  const [sp_mota, setSpMota] = useState(sanpham.sp_mota);
  const [sp_gia, setSpGia] = useState(sanpham.sp_gia);
  const [dm_id, setDmId] = useState(sanpham.dm_id);
const [sp_anhbia, setSpAnhbia] = useState<File | string | null>(sanpham.sp_anhbia ?? null);
  const [sp_soluongton, setSpSoLuongTon] = useState(sanpham.sp_soluongton);

  useEffect(() => {
    setSpTen(sanpham.sp_ten);
    setSpMota(sanpham.sp_mota);
    setSpGia(sanpham.sp_gia);
    setDmId(sanpham.dm_id);
    setSpAnhbia(sanpham.sp_anhbia??null);
    setSpSoLuongTon(sanpham.sp_soluongton);
  }, [sanpham]);

const handleSave = async () => {
  await onSave({
    ...sanpham,
    sp_ten,
    sp_mota,
    sp_gia,
    dm_id,
    // chỉ gửi string hoặc undefined, loại bỏ File/null
    sp_anhbia: typeof sp_anhbia === "string" ? sp_anhbia : undefined,
    sp_soluongton,
  });
};


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white w-full max-w-2xl p-6 rounded-lg relative shadow-lg">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>
        <h2 className="text-xl font-bold mb-4">Chi tiết sản phẩm</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Tên SP</label>
            <input
              type="text"
              value={sp_ten}
              onChange={(e) => setSpTen(e.target.value)}
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Mã loại SP</label>
            <input
              type="number"
              value={dm_id}
              onChange={(e) => setDmId(Number(e.target.value))}
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Đơn giá</label>
            <input
              type="text"
              value={sp_gia}
              onChange={(e) => setSpGia(e.target.value)}
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Số lượng tồn</label>
            <input
              type="number"
              value={sp_soluongton}
              onChange={(e) => setSpSoLuongTon(Number(e.target.value))}
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div className="col-span-2">
            <label className="block mb-1 font-medium">Mô tả</label>
            <textarea
              value={sp_mota}
              onChange={(e) => setSpMota(e.target.value)}
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div className="col-span-2">
            <label className="block mb-1 font-medium">Hình ảnh</label>
            <input
              type="file"
              onChange={(e) => setSpAnhbia(e.target.files?.[0] || null)}
              className="w-full"
            />
            {typeof sp_anhbia === "string" && sp_anhbia && (
              <img src={sp_anhbia} alt={sp_ten} className="mt-2 w-24 h-24 object-cover rounded" />
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button onClick={onClose} className="bg-gray-400 hover:bg-gray-500">
            Hủy
          </Button>
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
            Lưu
          </Button>
        </div>
      </div>
    </div>
  );
}
