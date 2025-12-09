// src/components/ForecastM5.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface Forecast28 {
  item_id: string;
  store_id: string;
  forecast_28d: number[];
  revenue_28d: number[];
}

interface SKU {
  id?: string;
  item_id: string;
  store_id: string;
  [key: string]: any;
}

interface ForecastM5Props {
  apiUrl: string;
  sampleData: SKU[];
}

const ForecastM5: React.FC<ForecastM5Props> = ({ apiUrl, sampleData }) => {
  const [forecasts, setForecasts] = useState<Forecast28[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uniqueItems = React.useMemo(() => {
    const seen = new Map();
    return sampleData.filter(d => {
      const key = `${d.item_id}_${d.store_id}`;
      if (seen.has(key)) return false;
      seen.set(key, true);
      return true;
    });
  }, [sampleData]);

  const [selectedSKU, setSelectedSKU] = useState(uniqueItems[0]?.item_id || "");

  const fetchForecast = async (sku: SKU) => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.post(apiUrl, sku);
      // Check if API returns forecast_28d
      if (res.data && Array.isArray(res.data.forecast_28d)) {
        setForecasts([res.data]);
      } else {
        setForecasts([]);
        setError("Invalid API response: forecast_28d missing");
        console.error("Invalid API response:", res.data);
      }

    } catch (err: any) {
      setError(err?.message || "Error fetching forecast");
      setForecasts([]);
      console.error("Error fetching forecast:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const skuData = uniqueItems.find(d => d.item_id === selectedSKU);
    if (skuData) fetchForecast(skuData);
  }, [selectedSKU]);

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold">M5 Forecast - 28 Days</h2>

      <div className="flex items-center space-x-2">
        <label className="font-semibold">Select SKU:</label>
        <select
          className="border rounded p-1"
          value={selectedSKU}
          onChange={e => setSelectedSKU(e.target.value)}
        >
          {uniqueItems.map(d => (
            <option key={d.id || `${d.item_id}_${d.store_id}`} value={d.item_id}>
              {d.item_id} ({d.store_id})
            </option>
          ))}
        </select>
      </div>

      {loading && <p>Loading forecast...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}

      {forecasts.length > 0 && forecasts.map(f => (
        <div key={`${f.item_id}_${f.store_id}`} className="border rounded p-4 shadow-sm">
          <h3 className="font-semibold mb-2">{f.item_id} - {f.store_id}</h3>

          <table className="table-auto border-collapse border border-gray-300 w-full text-sm mb-4">
            <thead>
              <tr>
                <th className="border p-2">Day</th>
                <th className="border p-2">Forecast Qty</th>
                <th className="border p-2">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {f.forecast_28d?.map((qty, i) => (
                <tr key={i}>
                  <td className="border p-2">{i + 1}</td>
                  <td className="border p-2">{qty.toFixed(2)}</td>
                  <td className="border p-2">{f.revenue_28d[i]?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <LineChart
                data={f.forecast_28d?.map((qty, i) => ({
                  day: i + 1,
                  qty,
                  revenue: f.revenue_28d[i],
                }))}
                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="qty" stroke="#8884d8" name="Forecast Qty" />
                <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#82ca9d" name="Revenue" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ForecastM5;
