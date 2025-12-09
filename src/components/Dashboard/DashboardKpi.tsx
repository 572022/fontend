import React, { useEffect, useState } from "react";
import axios from "axios";
import { AiOutlineArrowUp, AiOutlineArrowDown } from "react-icons/ai";

interface KpiData {
  totalRevenue: number;
  totalRevenueChange: number;
  todayRevenue: number;
  yesterdayRevenue: number;

  totalOrders: number;
  totalOrdersChange: number;
  todayOrders: number;
  yesterdayOrders: number;

  totalSold: number;
  totalSoldChange: number;
  todaySold: number;
  yesterdaySold: number;

  canceledRate: number;
}

const DashboardKpi: React.FC = () => {
  const [kpi, setKpi] = useState<KpiData | null>(null);

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/dashboard/kpi")
      .then((res) => setKpi(res.data))
      .catch((err) => console.error("Error fetching KPI:", err));
  }, []);

  if (!kpi) return <div>Đang tải...</div>;

  const formatNumber = (value?: number) => {
    if (value === undefined || value === null) return "-";
    return value.toLocaleString();
  };

  const renderChange = (value?: number) => {
    if (value === undefined || value === null || value === 0) return null;
    const Icon = value > 0 ? AiOutlineArrowUp : AiOutlineArrowDown;
    const color = value > 0 ? "text-green-600" : "text-red-600";
    return (
      <span className={`${color} font-medium flex items-center gap-1 `}>
        <Icon />
        {Math.abs(value).toFixed(1)}%
      </span>
    );
  };

  return (
    <div className="flex gap-4 mt-[15%]">
      {/* Cột trái */}
      <div className="flex flex-col gap-4 w-1/2">
        <div className="bg-amber-200 p-4 rounded  shadow">
          <h3 className="text-sm font-medium">Tổng doanh thu hiệu quả</h3>
          <h1 className="text-3xl font-bold my-2">{formatNumber(kpi.totalRevenue)}₫</h1>
          <p className="text-sm text-gray-600">
            Hôm nay: {formatNumber(kpi.todayRevenue)}đ
            
          </p>
          <p className="text-sm text-gray-600 flex items-center gap-1 mt-2 justify-between">
  Hôm qua: {formatNumber(kpi.yesterdayRevenue)}
  {renderChange(kpi.totalRevenueChange)}
</p>

        </div>

        <div className="bg-amber-500 p-4 rounded flex-1 flex flex-col justify-center shadow">
          <h3 className="text-sm font-medium">Tỉ lệ Hủy/Trả hàng</h3>
          <h1 className="text-2xl font-bold">{kpi.canceledRate.toFixed(1)}%</h1>
        </div>
      </div>

      {/* Cột phải */}
      <div className="flex flex-col gap-4 w-1/2">
        <div className="bg-amber-400 p-4 rounded flex-1 flex flex-col justify-between shadow">
          <h3 className="text-sm font-medium">Tổng đơn hàng hiệu quả</h3>
          <h1 className="text-2xl font-bold">{kpi.totalOrders}</h1>
          <p className="text-xs text-gray-600">
            Hôm nay: {kpi.todayOrders}
          
          </p>

          <p className="text-sm text-gray-600 flex items-center gap-1 mt-2 justify-between">
  Hôm qua: {formatNumber(kpi.yesterdayOrders)}
  {renderChange(kpi.totalOrdersChange)}
</p>
        </div>

        <div className="bg-amber-300 p-4 rounded flex-1 flex flex-col justify-between shadow">
          <h3 className="text-sm font-medium">Số lượng bán ra</h3>
          <h1 className="text-2xl font-bold">{kpi.totalSold}</h1>
          <p className="text-xs text-gray-600">
            Hôm nay: {kpi.todaySold}
           
          </p>
                    <p className="text-sm text-gray-600 flex items-center gap-1 mt-2 justify-between">
  Hôm qua: {formatNumber(kpi.yesterdaySold)}
  {renderChange(kpi.totalSoldChange)}
</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardKpi;
