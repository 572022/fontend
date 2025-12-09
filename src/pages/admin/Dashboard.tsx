import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import TopProductDashboard from "@/components/Dashboard/TopProductDashboard";
import DashboardKpi from "@/components/Dashboard/DashboardKpi";
import type { ApexOptions } from "apexcharts";
import RevenueChart from "@/components/Dashboard/RevenueChart.";
import DashboardStock from "@/components/DashboardStock";
import ForecastM5 from "@/components/ForecastM5";
import sampleData from "@/components/m5_sample_small.json";
// ------------------- Dashboard -------------------
const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"tab1" | "tab2">("tab1");
console.log(sampleData);

  // ---------- ApexCharts Options ----------
  return (
    <div className="p-3 space-y-6">

      {/* ---------- HEADER FILTER ---------- */}
      <div className="flex flex-wrap items-center justify-between bg-white p-4 shadow gap-3">
        <div className="flex gap-3 flex-wrap">
          <div className="flex flex-col text-sm text-gray-600">
            <label>Từ ngày</label>
            <input type="date" className="border rounded px-2 py-1 text-sm" />
          </div>
          <div className="flex flex-col text-sm text-gray-600">
            <label>Đến ngày</label>
            <input type="date" className="border rounded px-2 py-1 text-sm" />
          </div>
        </div>
        <input type="text" placeholder="Tìm kiếm sản phẩm, đơn hàng..." className="border px-4 py-2 rounded-lg w-[280px] shadow-sm focus:ring focus:ring-blue-200" />
        <button className="bg-blue-600 text-white px-5 py-2 rounded-lg shadow-sm hover:bg-blue-700 transition">Xuất Excel</button>
      </div>

      {/* ---------- TAB CONTROL ---------- */}
      <div className="flex gap-3 border-b border-gray-200">
        <button
          className={`px-5 py-2 font-medium transition border-b-2 ${
            activeTab === "tab1" ? "border-b-[#009996] text-[#009996]" : "border-transparent text-gray-700 hover:text-[#009996]"
          }`}
          onClick={() => setActiveTab("tab1")}
        >
          Doanh thu
        </button>

        <button
          className={`px-5 py-2 font-medium transition border-b-2 ${
            activeTab === "tab2" ? "border-b-[#009996] text-[#009996]" : "border-transparent text-gray-700 hover:text-[#009996]"
          }`}
          onClick={() => setActiveTab("tab2")}
        >
          Tồn kho
        </button>
      </div>

      {/* ============== TAB 1 ============== */}
      {activeTab === "tab1" && (
        <div className="space-y-6">

          {/* KPI + Top sản phẩm */}
          <div className="flex gap-6">
            <div className="w-[55%]">
              <DashboardKpi />
              
            </div>
            <div className="w-[45%]">
              <TopProductDashboard />
            </div>
           
          </div>
          <div>
               <RevenueChart />
            </div>
        </div>
      )}

      {/* ============== TAB 2 ============== */}
      {activeTab === "tab2" && (
        <div className="bg-white p-6 rounded-xl shadow-sm border space-y-3">
          {/* <h3 className="font-semibold text-lg mb-2">Tồn kho & cảnh báo</h3>
          <ul className="ml-4 text-gray-700 leading-7 list-disc">
            <li>Sản phẩm hết hàng</li>
            <li>Sản phẩm gần hết</li>
            <li>Hàng tồn lâu</li>
            <li>Cảnh báo: đơn trả, vận chuyển delay, hoàn tiền…</li>
          </ul> */}
          <DashboardStock />
        </div>

      )}
      <ForecastM5 apiUrl="http://127.0.0.1:8000/forecast28" sampleData={sampleData} />

    </div>
  );
};

export default Dashboard;
