import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";   // ← thêm dòng này

interface User {
  ho_ten: string;
  so_dien_thoai: string;
  dia_chi: string;
}

interface SanPham {
  sp_id: number;
  sp_ten: string;
  anh_chitiet: string;
  sku: string;
  gia: number;
}

interface DonHangReturnItem {
  return_id: number;
  dh_id: number;
  user_id: number;
  lydo: string;
  mota?: string;
  minhchung?: string;
  trangthai: string;
  created_at: string;
  processed_at?: string;
  user: User;
  sanpham: SanPham[];
}

const DonHangReturn = () => {
  const [returns, setReturns] = useState<DonHangReturnItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReturns, setSelectedReturns] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
 const navigate = useNavigate();
  const fetchReturns = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/admin/donhang/trahang");

      // Gom nhóm theo return_id
      const grouped = res.data.reduce((acc: DonHangReturnItem[], curr: any) => {
        let existing = acc.find(r => r.return_id === curr.return_id);
        const sp: SanPham = {
          sp_id: curr.sp_id,
          sp_ten: curr.sp_ten,
          anh_chitiet: curr.anh_chitiet || curr.sp_anhbia,
          sku: curr.sku,
          gia: curr.gia
        };

        if (existing) {
          existing.sanpham.push(sp);
        } else {
          acc.push({
            return_id: curr.return_id,
            dh_id: curr.dh_id,
            user_id: curr.user_id,
            lydo: curr.lydo,
            mota: curr.mota,
            minhchung: curr.minhchung,
            trangthai: curr.trangthai,
            created_at: curr.created_at,
            processed_at: curr.processed_at,
            user: curr.user,
            sanpham: [sp]
          });
        }
        return acc;
      }, []);
      console.log(res.data);
      setReturns(grouped);
      setLoading(false);
    } catch (err) {
      console.error("Lỗi khi tải đơn hàng:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);
const handleConfirm = async (id: number) => {
  try {
    const res = await axios.put(
      `http://localhost:8080/api/admin/donhang/trahang/${id}/confirm`
    );

    alert("Đã xác nhận đơn trả hàng!");

    // load lại danh sách
    fetchReturns();
  } catch (err) {
    console.error(err);
    alert("Lỗi khi xác nhận đơn !");
  }
};

  const toggleSelectReturn = (id: number) => {
    setSelectedReturns(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedReturns([]);
    } else {
      setSelectedReturns(returns.map(r => r.return_id));
    }
    setSelectAll(!selectAll);
  };

  const filteredReturns = returns.filter(r => {
    const matchSearch =
      r.return_id.toString().includes(search) ||
      r.dh_id.toString().includes(search) ||
      r.lydo?.toLowerCase().includes(search.toLowerCase()) ||
      r.mota?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "" || r.trangthai === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <div className="container mt-5 w-[90%] m-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold mb-3 md:mb-0">
          Quản lý đơn trả hàng / Hoàn tiền
        </h1>
        <div className="flex flex-wrap gap-2 items-center">
          <input
            type="text"
            placeholder="Tìm kiếm theo ID, lý do..."
            className="border px-3 py-2 rounded focus:outline-none focus:ring md:w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            className="bg-[#009996] text-white px-4 py-2 rounded hover:bg-green-600"
            onClick={() => alert("Xuất file Excel")}
          >
            Xuất
          </button>
        </div>
      </div>

      {/* Tabs trạng thái */}
      <div className="flex flex-wrap gap-2 mb-4 border-b border-gray-200">
        {[
          { label: "Tất cả", value: "" },
          { label: "Chờ xác nhận", value: "Pending" },
          { label: "Đã xác nhận", value: "Processed" },
          { label: "Hoàn tiền", value: "Refunded" },
        ].map(tab => (
          <div
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 text-sm font-medium cursor-pointer border-b-2 rounded-t transition-all ${
              filter === tab.value
                ? "text-[#009996] border-[#009996]"
                : "text-gray-700 border-transparent hover:text-[#009996]"
            }`}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* Header chọn tất cả */}
      <div className="hidden md:flex items-center px-4 py-2 bg-gray-50 font-semibold text-gray-700">
        <input type="checkbox" className="mr-2" checked={selectAll} onChange={toggleSelectAll} />
        Chọn tất cả
        {selectedReturns.length > 0 && (
          <span className="ml-2 text-sm text-[#009996]">Đã chọn {selectedReturns.length}</span>
        )}
      </div>

      {/* Danh sách trả hàng */}
      <div className="flex flex-col">
        {filteredReturns.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-lg">
            Không có yêu cầu trả hàng phù hợp
          </div>
        ) : (
          filteredReturns.map(r => (
            <div key={r.return_id} className="border border-gray-200 rounded-lg bg-white shadow-sm mb-2">
              <div className="px-4 py-2 flex items-center justify-between bg-[#ffffffac] border-b border-gray-200">
                <div className="flex items-center space-x-4">
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-indigo-600 rounded cursor-pointer"
                    checked={selectedReturns.includes(r.return_id)}
                    onChange={() => toggleSelectReturn(r.return_id)}
                  />
                  <span className="font-semibold text-gray-800">ID trả: {r.return_id}</span>
                  <span className="text-gray-600">Đơn: {r.dh_id}</span>
                </div>
                <div className="">
                      <span className="font-semibold mr-3">{r.user?.ho_ten}</span>
                        <span className="mr-3">
                        {new Date(r.created_at).toLocaleString("vi-VN")}
                        </span>
                <span className="text-gray-600">{r.trangthai}</span>
                </div>
              
              </div>

              {/* Danh sách sản phẩm */}
              <div className="px-4 py-2">
                {r.sanpham.map(sp => (
                  <div
                    key={sp.sp_id + sp.sku} // thêm sku để tránh trùng id
                    className="flex items-center justify-between border-b border-gray-100 py-2"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={`http://localhost:8080/img/${sp.anh_chitiet}`}
                        alt={sp.sp_ten}
                        className="w-12 h-12 object-cover rounded flex-shrink-0"
                      />
                      <div className="truncate">
                        <span className="text-gray-800 font-medium line-clamp-2 w-[200px] text-left">
                          {sp.sp_ten} <span className="text-gray-600 font-normal ml-1">SKU: {sp.sku}</span>
                        </span>
                      </div>
                    </div>
                        <div>
                            <p className="text-gray-800 font-medium mt-2">
                                Lý do: <span className="font-normal">{r.lydo}</span>
                            </p>
                        </div>
                        <span className="text-gray-800">{sp.gia.toLocaleString("vi-VN")}₫</span>
                        <div>
                          {r.trangthai === "Pending" ? (
                            <button
                                className="bg-[#009996] text-white px-3 py-1 rounded-sm m-1"
                                onClick={() => handleConfirm(r.return_id)}
                            >
                                Xác nhận đơn hàng
                            </button>
                        ) : (
                            <span className="text-green-600 font-semibold m-1">
                                Đã xác nhận
                            </span>
                        )}

                            <button
                                className="bg-gray-200 px-3 py-1 rounded-sm m-1"
                                onClick={() => navigate(`/pages/admin/donhang/return/${r.return_id}`)}
                            >
                                Xem chi tiết
                            </button>
                        </div>
                    </div>
                ))}

                
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DonHangReturn;
