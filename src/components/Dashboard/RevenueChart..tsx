import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

interface RevenueHourData {
  hour: number;
  revenue: number;
  orders: number;
}

interface WeeklyRevenueData {
  date: string;
  revenue: number;
  orders: number;
  delivering: number;
}

interface RevenueUpdate {
  today: RevenueHourData[];
  yesterday: RevenueHourData[];
}

const RevenueDashboard: React.FC = () => {
  // 24h data
  const [todayData, setTodayData] = useState<RevenueHourData[]>([]);
  const [yesterdayData, setYesterdayData] = useState<RevenueHourData[]>([]);
  // 7 days data
  const [weeklyData, setWeeklyData] = useState<WeeklyRevenueData[]>([]);

  // WS 24h
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080/ws/revenue");
    ws.onmessage = (event) => {
      const data: RevenueUpdate = JSON.parse(event.data);
      setTodayData(data.today ?? []);
      setYesterdayData(data.yesterday ?? []);
    };
    ws.onerror = (err) => console.error("WS 24h error:", err);
    ws.onclose = () => console.log("WS 24h closed");
    return () => ws.close();
  }, []);

  // WS 7 days
  useEffect(() => {
    const ws7 = new WebSocket("ws://localhost:8080/ws/revenue7days");
    ws7.onmessage = (event) => {
      setWeeklyData(JSON.parse(event.data) ?? []);
    };
    ws7.onerror = (err) => console.error("WS 7days error:", err);
    ws7.onclose = () => console.log("WS 7days closed");
    return () => ws7.close();
  }, []);

  // ======= Biểu đồ 24h =======
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const revenueTodaySeries = hours.map(
    (h) => todayData.find((d) => d.hour === h)?.revenue ?? 0
  );
  const ordersTodaySeries = hours.map(
    (h) => todayData.find((d) => d.hour === h)?.orders ?? 0
  );
  const revenueYesterdaySeries = hours.map(
    (h) => yesterdayData.find((d) => d.hour === h)?.revenue ?? 0
  );

  const series24h = [
    { name: "Doanh thu hôm nay", type: "column" as const, data: revenueTodaySeries },
    { name: "Đơn hàng hôm nay", type: "line" as const, data: ordersTodaySeries },
    { name: "Doanh thu hôm qua", type: "column" as const, data: revenueYesterdaySeries },
  ];

  const options24h: ApexOptions = {
    chart: { type: "line" as const, stacked: false, height: 300 },
    stroke: { width: [0, 3, 0], curve: "smooth" },
    plotOptions: { bar: { columnWidth: "50%" } },
    dataLabels: { enabled: false },
    xaxis: { categories: hours.map((h) => `${h}:00`) },
    yaxis: [
      { title: { text: "Doanh thu (VNĐ)" } },
      { opposite: true, title: { text: "Số đơn" } },
    ],
    tooltip: { shared: true, intersect: false },
  };

  // ======= Biểu đồ 7 ngày =======
  const dates = weeklyData.map((d) => d.date);
  const revenueSeries7 = weeklyData.map((d) => d.revenue);
  const ordersSeries7 = weeklyData.map((d) => d.orders);
  const deliveringSeries7 = weeklyData.map((d) => d.delivering);

  const series7days = [
    { name: "Doanh thu", type: "line" as const, data: revenueSeries7 },
    { name: "Số đơn", type: "column" as const, data: ordersSeries7 },
    { name: "Đang giao", type: "column" as const, data: deliveringSeries7 },
  ];

  const options7days: ApexOptions = {
    chart: { type: "line" as const, stacked: false, height: 300 },
    stroke: { width: [3, 0, 0], curve: "smooth" },
    plotOptions: { bar: { columnWidth: "40%" } },
    dataLabels: { enabled: false },
    xaxis: { categories: dates },
    yaxis: [
      { title: { text: "Doanh thu (VNĐ)" } },
      { opposite: true, title: { text: "Số đơn" } },
    ],
    tooltip: { shared: true, intersect: false },
  };

  return (
    <div className="space-y-8 ">
      <div className="bg-white p-4 shadow">
        <h3 className="font-semibold text-lg mb-3">Xu hướng bán hàng 24 giờ</h3>
        <ReactApexChart options={options24h} series={series24h} type="line" height={300} />
      </div>

      <div className="bg-white p-4 shadow">
        <h3 className="font-semibold text-lg mb-3">Xu hướng bán hàng 7 ngày</h3>
        <ReactApexChart options={options7days} series={series7days} type="line" height={300} />
      </div>
      <div>

         <div className="App">
    </div>
      </div>
    </div>
  );
};

export default RevenueDashboard;
