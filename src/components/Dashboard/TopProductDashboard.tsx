import React, { useState, useEffect } from "react";
import axios from "axios";

interface TopItem {
  id: number;
  name: string;
  sku?: string;
  image?: string;
  orders: number;
  revenue: number;
}

interface TopData {
  sku: TopItem[];
  customer: TopItem[];
  category: TopItem[];
}

const TopProductDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"sku" | "customer" | "category">("sku");
  const [data, setData] = useState<TopData>({
    sku: [],
    customer: [],
    category: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTop() {
      try {
        const res = await axios.get("http://localhost:8080/api/dashboard/top-products");
        console.log(res.data.category)

        setData(res.data);
      } catch (err) {
        console.error("❌ Lỗi API:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTop();
  }, []);

  const tabs = [
    { key: "sku", label: "SKU" },
    { key: "customer", label: "Khách hàng" },
    { key: "category", label: "Danh mục" },
  ];

  const currentData = data[activeTab] || [];

  const formatName = (name: string, maxLength: number = 25) =>
    name.length > maxLength ? name.slice(0, maxLength) + "..." : name;

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <div className="col-span-5 bg-white p-4 shadow">
      <h3 className="font-semibold mb-4 text-lg">Top 20 {activeTab === "sku" ? "sản phẩm" : activeTab === "customer" ? "khách hàng" : "danh mục"} bán chạy</h3>

      {/* Tabs */}
      <div className="flex gap-3 mb-4">
        {tabs.map((tab) => (
          <div
            key={tab.key}
            className={`px-3 py-2 text-sm font-medium cursor-pointer transition ${
              activeTab === tab.key
                ? "text-[#009996] border-b-2 border-[#009996]"
                : "text-gray-700 hover:text-[#009996] border-b-2 border-transparent"
            }`}
            onClick={() => setActiveTab(tab.key as any)}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* List */}
   <div className="space-y-3 max-h-[300px] overflow-y-auto">
  {currentData.length === 0 && (
    <p className="text-gray-500 text-sm">Không có dữ liệu.</p>
  )}

  {currentData.slice(0, 20).map((item, index) => (
    <div
      key={`${item.id}-${item.sku || index}-${activeTab}`}
      className="flex items-center gap-3 border-b pb-3"
    >
      <span className="text-gray-500 w-6">{index + 1}</span>

      {/* Hình ảnh */}
      {item.image ? (
        <img
          src={`http://localhost:8080/img/${item.image}`}
          alt={item.name}
          className="w-12 h-12 rounded-lg object-cover"
        />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-xs">
          {activeTab === "customer" ? "No Avatar" : "No Image"}
        </div>
      )}

      <div className="flex flex-col">
        <p className="font-medium">{formatName(item.name)}</p>
        {item.sku && <p className="text-sm text-gray-500">{item.sku}</p>}
      </div>

      <span className="ml-auto text-[#009996] font-semibold">
        {item.orders}
      </span>

      <span className="w-20 text-right font-medium">
        {item.revenue ? `${Math.round(item.revenue / 1000)}k` : "0"}
      </span>
    </div>
  ))}
</div>


    </div>
  );
};

export default TopProductDashboard;
