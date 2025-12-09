// UpdateVCAll.tsx
import React, { useState } from "react";
import axios from "axios";

interface Order {
  dh_id: number;
  trang_thai: string;       // Pending, Processed, Completed, etc.
  trang_thai_vc?: string;   // Waiting Pickup, In Transit, Delivered, Delivery Failed
}

interface UpdateVCAllProps {
  orders: Order[];
  selectedOrders: number[];
  onUpdated?: () => void; // callback refresh danh sách
}

const UpdateVCAll: React.FC<UpdateVCAllProps> = ({
  orders,
  selectedOrders,
  onUpdated,
}) => {
  const [loading, setLoading] = useState(false);

  // Lọc các đơn đã xác nhận (Processed) và được chọn
  const processedOrders = orders.filter(
    (o) => selectedOrders.includes(o.dh_id) && o.trang_thai === "Processed"
  );

  if (processedOrders.length === 0) return null;

  const handleUpdateVC = async (status: string) => {
    if (!status) return;

    const updatedOrders = processedOrders.map((o) => ({
      dh_id: o.dh_id,
      trang_thai_vc: status,
    }));

    setLoading(true);
    try {
      await axios.put("http://localhost:8080/api/admin/donhang_vanchuyen", updatedOrders);
      alert(`Cập nhật trạng thái vận chuyển thành công: ${status}`);
      if (onUpdated) onUpdated();
    } catch (err) {
      console.error("Cập nhật trạng thái vận chuyển thất bại:", err);
      alert("Cập nhật trạng thái vận chuyển thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ml-4 inline-block">
     <select
        className="px-2 py-1 border border-gray-300 rounded text-sm bg-white"
        disabled={loading}
        defaultValue=""
        onChange={(e) => handleUpdateVC(e.target.value)}
      >
        <option value="">Cập nhật trạng thái vận chuyển</option>
        <option value="Waiting Pickup">Chờ lấy hàng</option>
        <option value="In Transit">Đang giao</option>
        <option value="Delivered">Đã giao</option>
        <option value="Delivery Failed">Giao thất bại</option>
      </select>
    </div>
  );
};

export default UpdateVCAll;
