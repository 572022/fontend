import { useParams } from "react-router-dom";
import React, { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import axios from "axios";
import { FiUpload } from "react-icons/fi";

interface OrderItem {
  ctdh_id: number;
  sp_id: number;
  sp_ten: string;
  sp_anhbia: string;
  mausac: string;
  kichco: string;
  so_luong: number;
  don_gia: number;
}

interface Order {
  dh_id: number;
  user_id: number;
  ngay_dat: string;
  tong_tien: number;
  ngay_giao: string;
  phi_van_chuyen: number;
  phuong_thuc_tt: string;
  ghi_chu: string;
  trangthai: string;
  dia_chi_giao: string;
  lydo?: string;
  chitiet: OrderItem[];
}

export default function OrderReturn() {
  const { id } = useParams();

  const [order, setOrder] = useState<Order | null>(null);

  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState<boolean>(false);

  const [lyDo, setLyDo] = useState("");
  const [moTa, setMoTa] = useState("");

  // === Upload hình ảnh ===
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitText, setSubmitText] = useState("Gửi yêu cầu hoàn trả");

  // ==============================
  // LẤY CHI TIẾT ĐƠN HÀNG
  // ==============================
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/admin/donhang/${id}`);
        console.log("return:", res.data);
        setOrder(res.data);
      } catch (error) {
        console.error("Lỗi fetch đơn hàng:", error);
      }
    };

    fetchOrder();
  }, [id]);

  const handleSelectAll = () => {
    setSelectAll(!selectAll);

    if (!selectAll && order) {
      const allIds = order.chitiet.map((i) => i.ctdh_id);
      setSelectedItems(allIds);
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (ctdh_id: number) => {
    setSelectedItems((prev) =>
      prev.includes(ctdh_id)
        ? prev.filter((id) => id !== ctdh_id)
        : [...prev, ctdh_id]
    );
  };

  // Tổng tiền hoàn
  const totalRefund = selectedItems.reduce((total, ctdh_id) => {
    const item = order?.chitiet.find(i => i.ctdh_id === ctdh_id);
    return total + (item ? item.don_gia * item.so_luong : 0);
  }, 0);

  // ==============================
  // UPLOAD HÌNH
  // ==============================
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files);
    setImages(files);

    const previewURLs = files.map((file) => URL.createObjectURL(file));
    setPreviews(previewURLs);
  };

  // ==============================
  // SUBMIT YÊU CẦU HOÀN TRẢ
  // ==============================
  const handleSubmit = async () => {
    if (!order) return;

    if (selectedItems.length === 0) return alert("Bạn phải chọn ít nhất 1 sản phẩm.");
    if (!lyDo) return alert("Vui lòng chọn lý do trả hàng.");

    try {
      const formData = new FormData();
      formData.append("lydo", lyDo);
      formData.append("mota", moTa);
      formData.append("ngay_cap_nhat", new Date().toISOString());

      // Payload sản phẩm trả
      const sanphamPayload = selectedItems.map(ctdh_id => {
        const item = order.chitiet.find(i => i.ctdh_id === ctdh_id)!;
        return {
          ctdh_id: item.ctdh_id,
          soluong: item.so_luong
        };
      });

      formData.append("sanpham", JSON.stringify(sanphamPayload));

      // Thêm ảnh
      images.forEach(img => formData.append("images", img));

      // Thêm user_id từ order
      formData.append("user_id", order.user_id.toString());

      await axios.put(`http://localhost:8080/api/donhang/return/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      // Đổi text button khi hoàn tất
      setSubmitText("Yêu cầu hoàn tiền hoàn tất!");
      alert("Gửi yêu cầu hoàn trả thành công!");
    } catch (error) {
      console.error("Lỗi gửi yêu cầu:", error);
      alert("Gửi yêu cầu thất bại!");
    }
  };

  // ==============================
  // RENDER
  // ==============================
  if (!order) return <p>Đang tải...</p>;

  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-4 text-left">{submitText}</h1>

      {/* DANH SÁCH SẢN PHẨM */}
      <div className="bg-white p-6 m-3 border-0 shadow  border-gray-700">
        <h2 className="font-medium mb-2 text-left">Chọn sản phẩm cần trả</h2>

        <label className="flex gap-2 items-center mb-2">
          <input type="checkbox" checked={selectAll} onChange={handleSelectAll} />
          Chọn tất cả
        </label>

        <div className="p-2">
          {order?.chitiet.map(item => (
            <div key={item.ctdh_id} className="flex flex-col sm:flex-row  border-b border-gray-700 py-2 gap-4 sm:items-center">
              <input
                type="checkbox"
                checked={selectedItems.includes(item.ctdh_id)}
                onChange={() => handleSelectItem(item.ctdh_id)}
                className="mb-2 sm:mb-0"
              />
              <div className="flex gap-4 items-center text-left">
                <img src={`http://localhost:8080/img/${item.sp_anhbia}`} alt={item.sp_ten} className="w-15 h-15 object-cover rounded" />
                <div>
                  <p className="font-semibold">{item.sp_ten}</p>
                  <p className="text-sm text-gray-500">Màu: {item.mausac} , Size: {item.kichco} , SL: {item.so_luong}</p>
                </div>
              </div>
              <div className="text-left sm:text-right mt-2 sm:mt-0 ml-8">
                <p className="font-semibold text-red-600 text-lg">Thành tiền: {(item.don_gia * item.so_luong).toLocaleString()}đ</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tổng tiền hoàn */}
        <p className="mt-2 text-right font-semibold text-blue-600">
          Tổng tiền hoàn: {totalRefund.toLocaleString()}đ
        </p>
      </div>

      {/* LÝ DO */}
      <div className="bg-white p-6 m-3 border-0 shadow border-gray-700">
        <label className="font-medium text-left block">Chọn lý do trả hàng</label>
        <select className="block w-full border border-gray-300 p-2 mt-2" value={lyDo} onChange={e => setLyDo(e.target.value)}>
          <option value="">-- Chọn lý do --</option>
          <option value="Không nhận được kiện hàng">Không nhận được kiện hàng</option>
          <option value="Sản phẩm lỗi">Sản phẩm lỗi</option>
          <option value="Thiếu phụ kiện">Thiếu phụ kiện</option>
          <option value="Không giống mô tả">Không giống mô tả</option>
          <option value="Không còn nhu cầu">Không còn nhu cầu</option>
          <option value="Gửi sai sản phẩm">Gửi sai sản phẩm</option>
          <option value="Nghi ngờ hàng giả">Nghi ngờ hàng giả</option>
        </select>
      </div>

      {/* MÔ TẢ & UPLOAD */}
      <div className="bg-white p-6 m-3 border-0 shadow border-gray-700 text-left">
        <label className="font-medium text-left block mb-1">Mô tả</label>
        <input type="text" placeholder="Ghi chú thêm" className="w-full border border-gray-300 p-2 mb-2" value={moTa} onChange={e => setMoTa(e.target.value)} />

        <div className="mb-3">
  <label 
    htmlFor="fileUpload" 
    className="flex items-center gap-2 cursor-pointer border-0 p-2 rounded hover:bg-gray-100"
  >
    <FiUpload className="text-[#009996] w-5 h-5" />
    <span>Thêm hình ảnh</span>
  </label>
  <input
    id="fileUpload"
    type="file"
    multiple
    accept="image/*"
    onChange={e => {
      if (!e.target.files) return;
      const files = Array.from(e.target.files);
      setImages(files);
      setPreviews(files.map(f => URL.createObjectURL(f)));
    }}
    className="hidden"
  />

  <div className="flex gap-2 flex-wrap mt-2">
    {previews.map((src, i) => (
      <img key={i} src={src} alt="preview" className="w-24 h-24 object-cover border border-gray-700 rounded" />
    ))}
  </div>
</div>
      </div>

      <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded ml-3">{submitText}</button>
    </div>
  );
}
