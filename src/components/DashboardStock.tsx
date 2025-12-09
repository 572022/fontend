import React, { useEffect, useState } from "react";
import axios from "axios";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

interface StockAlert {
  product_name: string;
  sku: string;
  stock_qty: number;
  alert_type: "out_of_stock" | "low_stock" | "slow_moving";
}

interface DashboardStockResponse {
  alerts: StockAlert[];
  returned_count: number;
  delay_count: number;
  refund_count: number;
}

const DashboardStock: React.FC = () => {
  const [data, setData] = useState<DashboardStockResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get<DashboardStockResponse>("http://localhost:8080/api/dashboard/stock-alerts")
      .then((res) => { setData(res.data); setLoading(false); })
      .catch((err) => { console.error(err); setLoading(false); });
  }, []);

  if (loading) return <div>Đang tải...</div>;
  if (!data) return <div>Lỗi tải dữ liệu</div>;

  const outOfStock = data.alerts.filter(a => a.alert_type === "out_of_stock");
  const lowStock = data.alerts.filter(a => a.alert_type === "low_stock");

  const chartOptions: ApexOptions = {
    chart: { type: "bar", height: 300 },
    plotOptions: { bar: { horizontal: false, columnWidth: "50%" } },
    dataLabels: { enabled: false },
    xaxis: { categories: ["Hết hàng", "Gần hết"] },
    colors: ["#EF4444", "#FBBF24"],
  };

  const chartSeries = [{ name: "Sản phẩm", data: [outOfStock.length, lowStock.length] }];

  return (
    <div className="p-4">
      {/* Cards cảnh báo */}
      <div className="flex gap-4 mb-6">
        <div className="bg-red-100 p-4 rounded flex-1 text-center">
          <h3 className="font-semibold">Sản phẩm hết hàng</h3>
          <p className="text-2xl font-bold">{outOfStock.length}</p>
        </div>
        <div className="bg-yellow-100 p-4 rounded flex-1 text-center">
          <h3 className="font-semibold">Sản phẩm gần hết</h3>
          <p className="text-2xl font-bold">{lowStock.length}</p>
        </div>
        <div className="bg-blue-100 p-4 rounded flex-1 text-center">
          <h3 className="font-semibold">Đơn trả</h3>
          <p className="text-2xl font-bold">{data.returned_count}</p>
        </div>
        <div className="bg-purple-100 p-4 rounded flex-1 text-center">
          <h3 className="font-semibold">Vận chuyển delay</h3>
          <p className="text-2xl font-bold">{data.delay_count}</p>
        </div>
        <div className="bg-green-100 p-4 rounded flex-1 text-center">
          <h3 className="font-semibold">Hoàn tiền</h3>
          <p className="text-2xl font-bold">{data.refund_count}</p>
        </div>
      </div>

      {/* Biểu đồ cột */}
      {/* <div className="bg-white p-4 border rounded shadow">
        <h3 className="font-semibold text-lg mb-3">Tình trạng tồn kho</h3>
        <ReactApexChart options={chartOptions} series={chartSeries} type="bar" height={300} />
      </div> */}
    </div>
  );
};

export default DashboardStock;
