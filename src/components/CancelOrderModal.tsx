// CancelOrderModal.tsx
import React, { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

interface CancelOrderModalProps {
  orderId: number | null;
  token: string | null;
  show: boolean;
  onClose: () => void;
  onSuccess: (orderId: number, reason: string) => void;
}

const CancelReasons = [
  "Không cần nữa",
  "Thay đổi phương thức thanh toán",
  "Chi phí cao",
  "Có giá tốt hơn",
  "Cần thay đổi địa chỉ đơn hàng",
  "Người bán yêu cầu hủy đơn",
];

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  orderId,
  token,
  show,
  onClose,
  onSuccess,
}) => {
  const [selectedReason, setSelectedReason] = useState("");

  const handleConfirm = async () => {
    if (!selectedReason) {
      alert("Vui lòng chọn lý do hủy đơn");
      return;
    }
    if (!orderId || !token) return;

    try {
      await axios.post(
        `http://localhost:8080/api/checkout/${orderId}/cancel`,
        { reason: selectedReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Đơn hàng đã được hủy!");
      onSuccess(orderId, selectedReason); // Cập nhật parent
      setSelectedReason("");
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Không thể hủy đơn hàng!");
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-[400px] space-y-4 shadow-lg">
        <h3 className="text-lg font-semibold">Chọn lý do hủy đơn</h3>

        {CancelReasons.map((reason) => (
          <label key={reason} className="flex items-center gap-2 text-gray-700">
            <input
              type="radio"
              name="cancelReason"
              value={reason}
              checked={selectedReason === reason}
              onChange={(e) => setSelectedReason(e.target.value)}
            />
            {reason}
          </label>
        ))}

        <div className="flex justify-end gap-2 mt-4">
          <button
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
            onClick={onClose}
          >
            Đóng
          </button>
          <button
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            onClick={handleConfirm}
          >
            Xác nhận hủy
          </button>
        </div>
      </div>
    </div>
  );
};
