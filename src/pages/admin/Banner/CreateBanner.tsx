import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const BannerFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // State form
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [link, setLink] = useState("");
const [type, setType] = useState<"slider" | "flashsale" | "banner">("slider");
  const [orderIndex, setOrderIndex] = useState(0);
  const [colSpan, setColSpan] = useState(100);
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);
        console.log("resss",id);

  // Load dữ liệu nếu edit
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    axios
      .get(`http://localhost:8080/api/admin/banners/${id}`)
      .then((res) => {
        const b = res.data;
        console.log("resss",res.data);
        setTitle(b.title);
        setImageUrl(b.image_url);
        setLink(b.link_url?.String || b.link_url || "");
        setType(b.type_banner);
        setOrderIndex(b.order_index?.Int64 ?? b.order_index ?? 0);
        setColSpan(b.col_span);
        setActive(b.active);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Không tải được dữ liệu banner");
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      image_url: imageUrl,
      link_url: link || null,
      type_banner: type,
      order_index: orderIndex,
      col_span: colSpan,
      active,
    };
    try {
      if (id) {
        await axios.put(`http://localhost:8080/api/admin/banners/${id}`, payload);
        toast.success("Cập nhật banner thành công!");
      } else {
        await axios.post("http://localhost:8080/api/admin/banners", payload);
        toast.success("Tạo banner thành công!");
      }
      navigate("/pages/admin/banner");
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data || "Có lỗi xảy ra!");
    }
  };

  if (loading) return <div className="text-center py-10">Đang tải dữ liệu...</div>;

  return (
   <form
  onSubmit={handleSubmit}
  className="w-[95%] max-w-3xl mx-auto p-6 space-y-6 bg-white shadow rounded-lg"
>
  {/* Header: Quay về + Title */}
  <div className="flex items-center justify-between">
    <div>
          <div
     
      className="text-gray-400 hover:text-gray-800 cursor-pointer"
      onClick={() => navigate(-1)}
    >
      &larr; Quay về
    </div>

    <h1 className="text-2xl font-bold text-left">
      {id ? "Cập nhật Banner" : "Tạo Banner"}
    </h1>

    </div>
      {/* Submit */}
  <button
    type="submit"
    className="bg-[#009996] hover:bg-[#06716f] text-white px-4 py-2 rounded shadow"
  >
    {id ? "Cập nhật Banner" : "Tạo Banner"}
  </button>
  </div>

  <div className="space-y-4 ">
    {/* Tên Banner */}
    <div className="flex items-center gap-4">
      <label className="w-40 text-left font-medium ">Tên Banner</label>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nhập tên banner"
        className="flex-1 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        required
      />
    </div>

    {/* URL Ảnh Banner */}
    <div className="flex items-center gap-4">
      <label className="w-40 text-left font-medium">URL Ảnh Banner</label>
      <input
        type="text"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        placeholder="https://example.com/banner.jpg"
        className="flex-1 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        required
      />
    </div>

    {/* Preview ảnh */}
    {imageUrl && (
      <div>
        <img
          src={imageUrl}
          alt="Banner Preview"
          className="w-full max-h-40 object-contain "
        />
      </div>
    )}

    {/* Link */}
    <div className="flex items-center gap-4">
      <label className="w-40 text-left font-medium">Liên kết (không bắt buộc)</label>
      <input
        type="text"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        placeholder="https://example.com"
        className="flex-1 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
    </div>

    {/* Loại Banner */}
    <div className="flex items-center gap-4">
      <label className="w-40 text-left font-medium">Loại Banner</label>
     <select
      value={type}
      onChange={(e) => setType(e.target.value as "slider" | "banner" | "flashsale")}
      className="flex-1 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
    >
      <option value="slider">Slider</option>
      <option value="banner">Banner đầu trang</option>
      <option value="flashsale">Flash Sale</option>
    </select>

    </div>

    {/* Thứ tự + Chiều rộng (giữ nguyên 2 cột) */}
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block font-medium mb-1">Thứ tự hiển thị</label>
        <input
          type="number"
          value={orderIndex}
          onChange={(e) => setOrderIndex(Number(e.target.value))}
          className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>
      <div>
        <label className="block font-medium mb-1">Chiều rộng (%)</label>
        <input
          type="number"
          value={colSpan}
          onChange={(e) => setColSpan(Number(e.target.value))}
          className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>
    </div>

    {/* Trạng thái */}
    <div className="flex items-center gap-4">
      <label className="w-40 text-left font-medium">Trạng thái</label>
      <select
        value={active ? "active" : "inactive"}
        onChange={(e) => setActive(e.target.value === "active")}
        className="flex-1 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        <option value="active">Hoạt động</option>
        <option value="inactive">Ngưng hoạt động</option>
      </select>
    </div>
  </div>


</form>

  );
};

export default BannerFormPage;
