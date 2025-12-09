// Processed.tsx
import React, { useState } from "react";
import axios from "axios";

interface Order {
  dh_id: number;
  trang_thai: string;
  trang_thai_vc?: string;
}

interface ProcessedProps {
  selectedOrders: Order[];
  onConfirmed?: () => void; // callback sau khi xác nhận thành công
}

const Processed: React.FC<ProcessedProps> = ({ selectedOrders, onConfirmed }) => {
  const [loading, setLoading] = useState(false);

  // Lọc các đơn Pending
  const pendingOrders = selectedOrders.filter((o) => o.trang_thai === "Pending");

  // Không hiện nếu không có đơn Pending
  if (pendingOrders.length === 0) return null;

  const handleConfirmAll = async () => {
    if (pendingOrders.length === 0) return;

    const orderIds = pendingOrders.map((o) => o.dh_id);
    if (!window.confirm(`Bạn có chắc muốn xác nhận ${orderIds.length} đơn Pending?`)) return;

    setLoading(true);
    try {
      // 1️⃣ Xác nhận đơn Pending → Processed
      await axios.put("http://localhost:8080/api/admin/confirm_orders", {
        order_ids: orderIds,
      });
      alert(`Đã xác nhận ${orderIds.length} đơn Pending.`);

      // 2️⃣ Cập nhật trạng thái vận chuyển Waiting Pickup cho các đơn mới xác nhận
      const updatedOrders = orderIds.map((id) => ({
        dh_id: id,
        trang_thai_vc: "Waiting Pickup",
      }));

      await axios.put("http://localhost:8080/api/admin/donhang_vanchuyen", updatedOrders);
      console.log("Đã cập nhật trạng thái vận chuyển cho các đơn Processed.");

      // 3️⃣ Callback refresh dữ liệu
      if (onConfirmed) onConfirmed();
    } catch (err) {
      console.error("Xác nhận đơn hàng hoặc cập nhật vận chuyển thất bại:", err);
      alert("Có lỗi xảy ra khi xác nhận đơn hàng hoặc cập nhật vận chuyển.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ml-4 inline-block">
      <button
        className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
        onClick={handleConfirmAll}
        disabled={loading}
      >
        {loading ? "Đang xác nhận..." : `Xác nhận tất cả (${pendingOrders.length})`}
      </button>
    </div>
  );
};

export default Processed;
