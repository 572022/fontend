import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const DonHangReturnDetail = () => {
  const { id } = useParams(); // lấy return_id
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/admin/donhang/trahang/${id}`);
      console.log("trả tiền",res.data);
      setData(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Lỗi khi tải chi tiết trả hàng:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  if (loading) return <div className="p-4">Đang tải dữ liệu...</div>;
  if (!data) return <div className="p-4 text-red-600">Không tìm thấy dữ liệu!</div>;

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <button
        onClick={() => navigate(-1)}
        className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 mb-4"
      >
        ← Quay lại
      </button>

      <h1 className="text-2xl font-semibold mb-4">Chi tiết đơn trả hàng #{data.return_id}</h1>

      {/* Thông tin khách hàng */}
      <div className="bg-white p-4 shadow rounded mb-4">
        <h2 className="text-xl font-semibold mb-2">Thông tin khách hàng</h2>
        <p><strong>Tên:</strong> {data.user.ho_ten}</p>
        <p><strong>SĐT:</strong> {data.user.so_dien_thoai}</p>
        <p><strong>Địa chỉ:</strong> {data.user.dia_chi}</p>
      </div>

      {/* Thông tin đơn trả */}
      <div className="bg-white p-4 shadow rounded mb-4">
        <h2 className="text-xl font-semibold mb-2">Thông tin trả hàng</h2>
        <p><strong>ID trả hàng:</strong> {data.return_id}</p>
        <p><strong>Đơn hàng ID:</strong> {data.dh_id}</p>
        <p><strong>Trạng thái:</strong> {data.trangthai}</p>
        <p><strong>Ngày tạo:</strong> {new Date(data.created_at).toLocaleString("vi-VN")}</p>
        {data.processed_at && (
          <p><strong>Ngày xác nhận:</strong> {new Date(data.processed_at).toLocaleString("vi-VN")}</p>
        )}
        <p className="mt-2"><strong>Lý do:</strong> {data.lydo}</p>
        {data.mota && <p><strong>Mô tả:</strong> {data.mota}</p>}

        {data.minhchung && (
          <div className="mt-3">
            <strong>Hình minh chứng:</strong>
            <img
              src={`http://localhost:8080/${data.minhchung.replace("{", "").replace("}", "")}`}
              alt="Minh chứng"
              className="w-40 h-40 object-cover mt-2 rounded border"
            />
          </div>
        )}
      </div>

      {/* Danh sách sản phẩm trả */}
      <div className="bg-white p-4 shadow rounded">
        <h2 className="text-xl font-semibold mb-3">Sản phẩm trả</h2>

        {data.sanpham.map((sp: any, index: number) => (
          <div key={index} className="flex items-center justify-between border-b border-gray-200 p-2">
            <div className="flex items-center space-x-3">
              <img
                src={`http://localhost:8080/img/${sp.anh_chitiet}`}
                alt={sp.sp_ten}
                className="w-24 h-24 object-cover rounded border"
              />
              <div>
                <p className="font-medium text-gray-800">{sp.sp_ten}</p>
                <p>SKU: {sp.sku}</p>
                <p>Số lượng trả: {sp.soluongtra}</p>
              </div>
            </div>
            <div className="text-right">
              <p>Giá: {sp.gia.toLocaleString("vi-VN")}₫</p>
              <p>Tiền hoàn: {sp.tienhoan.toLocaleString("vi-VN")}₫</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DonHangReturnDetail;
