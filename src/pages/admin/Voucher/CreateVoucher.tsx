import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

export default function CreateVoucher() {
  const { id } = useParams(); // ★ UPDATE MODE
  const [maVoucher, setMaVoucher] = useState("");
  const [tenVoucher, setTenVoucher] = useState("");
  const [loai, setLoai] = useState("phan_tram");
  const [giatri, setGiaTri] = useState(0);
  const [dontoithieu, setDonToiThieu] = useState(0);
  const [giamtoida, setGiamtoida] = useState(0);

  const [batdau, setBatDau] = useState(new Date().toISOString().slice(0, 16));
  const [ketthuc, setKetThuc] = useState(new Date().toISOString().slice(0, 16));
  const [trangthai, setTrangThai] = useState("active");
  const [mota, setMoTa] = useState("");

  const [danhmucList, setDanhMucList] = useState<
    { id: number; ten: string }[]
  >([]);
  const [sanphamList, setSanPhamList] = useState<
    { id: number; ten: string }[]
  >([]);
  const [selectedDM, setSelectedDM] = useState<number | "">("");
  const [selectedSP, setSelectedSP] = useState<number | "">("");

  const navigate = useNavigate();
  const toRFC = (value: string | number | Date) =>
    new Date(value).toISOString();

  // =============================
  // LOAD DANH MỤC + SẢN PHẨM
  // =============================
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/danhmuc")
      .then((res) =>
        setDanhMucList(
          res.data.map((dm: any) => ({ id: dm.id, ten: dm.ten }))
        )
      )
      .catch((err) => console.error("Lỗi lấy danh mục:", err));

    axios
      .get("http://localhost:8080/api/sanphams/join")
      .then((res) =>
        setSanPhamList(
          res.data.map((sp: any) => ({ id: sp.sp_id, ten: sp.sp_ten }))
        )
      )
      .catch((err) => console.error("Lỗi lấy sản phẩm:", err));
  }, []);

  // =============================
  // ★★★ LOAD DATA UPDATE
  // =============================
  useEffect(() => {
    if (!id) return;

    axios
      .get(`http://localhost:8080/api/admin/vouchers/${id}`)
      .then((res) => {
        const v = res.data;

        setMaVoucher(v.ma_voucher);
        setTenVoucher(v.ten_voucher);
        setMoTa(v.mota || "");
        setLoai(v.loai);
        setGiaTri(v.giatri);
        setDonToiThieu(v.dontoithieu || 0);
        setGiamtoida(v.giamtoida || 0);

        if (v.batdau) setBatDau(v.batdau.slice(0, 16));
        if (v.ketthuc) setKetThuc(v.ketthuc.slice(0, 16));

        setTrangThai(v.trangthai);

        if (v.danhMucIDs?.length) setSelectedDM(v.danhMucIDs[0]);
        if (v.sanPhamIDs?.length) setSelectedSP(v.sanPhamIDs[0]);
      })
      .catch((err) => console.error("Lỗi load voucher:", err));
  }, [id]);

  // =============================
  // SUBMIT
  // =============================
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!maVoucher.trim()) {
    toast.error("Vui lòng nhập Mã Voucher!");
    return;
  }

  if (!tenVoucher.trim()) {
    toast.error("Vui lòng nhập Tên Voucher!");
    return;
  }

  if (giatri <= 0) {
    toast.error("Giá trị giảm phải > 0!");
    return;
  }

  const body = {
    ma_voucher: maVoucher,
    ten_voucher: tenVoucher,
    mota,
    loai,
    giatri,
    dontoithieu,
    giamtoida,
    batdau: toRFC(batdau),
    ketthuc: toRFC(ketthuc),
    trangthai,
    danhMucIDs: selectedDM ? [selectedDM] : [],
    sanPhamIDs: selectedSP ? [selectedSP] : []
  };

  try {
    if (id) {
      await axios.put(`http://localhost:8080/api/admin/vouchers/${id}`, body);
      toast.success("Cập nhật voucher thành công!");
    } else {
      await axios.post("http://localhost:8080/api/admin/vouchers", body);
      toast.success("Tạo voucher thành công!");
    }

    navigate("/pages/admin/QlVoucher");
  } catch (err: any) {
    console.error(err);
    // Nếu BE trả message lỗi trùng voucher thì hiển thị
    if (err.response && err.response.data) {
      toast.error(err.response.data);
    } else {
      toast.error("Có lỗi xảy ra khi lưu voucher!");
    }
  }
};

  return (
    <form onSubmit={handleSubmit} className="w-[95%] p-6 font-sans space-y-4 mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          <span
            className="text-3xl text-[#ee4d2d] hover:text-gray-900 cursor-pointer"
            onClick={() => navigate("/pages/admin/QlVoucher")}
          >
            &larr;
          </span>{" "}
          Tạo Voucher
        </h1>
        <button type="submit" className="bg-[#009996] text-white px-4 py-2 rounded hover:bg-[#087674]">
          Tạo Voucher
        </button>
      </div>

      {/* Mã & Tên Voucher */}
      <div className="bg-white shadow p-4 rounded space-y-4">
        <div className="flex items-center">
          <label className="w-[20%] font-medium"><span className="text-red-600">*</span>Mã Voucher</label>
          <input
            value={maVoucher}
            onChange={e => setMaVoucher(e.target.value)}
            className="border border-gray-300 px-3 py-2 rounded w-[75%] focus:ring-gray-400"
          />
        </div>
        <div className="flex items-center">
          <label className="w-[20%] font-medium"><span className="text-red-600">*</span>Tên Voucher</label>
          <input
            value={tenVoucher}
            onChange={e => setTenVoucher(e.target.value)}
            className="border border-gray-300 px-3 py-2 rounded w-[75%] focus:ring-gray-400"
          />
        </div>
        <div className="flex items-center">
        <label className="w-[20%] font-medium">Mô tả</label>
        <input
          value={mota}
          onChange={e => setMoTa(e.target.value)}
          className="border border-gray-300 px-3 py-2 rounded w-[75%] focus:ring-gray-400"
          
        />
      </div>
      </div>

      {/* Loại, Giá trị, Số lượng tối thiểu */}
      <div className="bg-white shadow p-4 rounded">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block font-medium mb-1"><span className="text-red-600">*</span>Loại</label>
            <select
              value={loai}
              onChange={e => setLoai(e.target.value)}
              className="border border-gray-400 px-3 py-2 rounded w-full focus:ring-2 focus:ring-blue-400"
            >
              <option value="phan_tram">Phần trăm</option>
              <option value="tien">Tiền</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1"><span className="text-red-600">*</span>Số tiền giảm</label>
            <input
              type="number"
              value={giatri}
              onChange={e => setGiaTri(Number(e.target.value))}
              className="border border-gray-400 px-3 py-2 rounded w-full focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Số lượng tối thiểu</label>
            <input
              type="number"
              value={dontoithieu}
              onChange={e => setDonToiThieu(Number(e.target.value))}
              className="border border-gray-400 px-3 py-2 rounded w-full focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Giá tối thiểu</label>
            <input
              type="number"
              value={giamtoida}
              onChange={e => setGiamtoida(Number(e.target.value))}
              className="border border-gray-400 px-3 py-2 rounded w-full focus:ring-blue-400"
            />
          </div>
        </div>

        {/* Thời gian bắt đầu & kết thúc */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block font-medium mb-1">Thời gian bắt đầu</label>
            <input
              type="datetime-local"
              value={batdau}
              onChange={e => setBatDau(e.target.value)}
              className="border border-gray-400 px-3 py-2 rounded w-full focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Thời gian kết thúc</label>
            <input
              type="datetime-local"
              value={ketthuc}
              onChange={e => setKetThuc(e.target.value)}
              className="border border-gray-400 px-3 py-2 rounded w-full focus:ring-blue-400"
            />
          </div>
        </div>

        {/* Trạng thái */}
        <div className="mb-4">
          <label className="block font-medium mb-2">Trạng thái</label>
          <div className="flex gap-6">
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="trangthai"
                value="active"
                checked={trangthai === "active"}
                onChange={e => setTrangThai(e.target.value)}
                className="accent-blue-500 w-5 h-5"
              />
              Hoạt động
            </label>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="trangthai"
                value="inactive"
                checked={trangthai === "inactive"}
                onChange={e => setTrangThai(e.target.value)}
                className="accent-yellow-500 w-5 h-5"
              />
              Ngưng hoạt động
            </label>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="trangthai"
                value="deleted"
                checked={trangthai === "deleted"}
                onChange={e => setTrangThai(e.target.value)}
                className="accent-red-500 w-5 h-5"
              />
              Xóa
            </label>
          </div>
        </div>

        {/* Loại áp dụng */}
        <div>
          <h3 className="text-lg font-semibold mb-2"><span className="text-red-600">*</span>Chọn loại áp dụng</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <select
                value={selectedDM}
                onChange={e => setSelectedDM(Number(e.target.value))}
                className="border px-3 py-2 rounded w-full border-gray-400 focus:ring-blue-400"
              >
                <option value="">-- Chọn danh mục --</option>
                {danhmucList.map(dm => (
                  <option key={dm.id} value={dm.id}>{dm.ten}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={selectedSP}
                onChange={e => setSelectedSP(Number(e.target.value))}
                className="border px-3 py-2 rounded w-full border-gray-400 focus:ring-blue-400"
              >
                <option value="">-- Chọn sản phẩm --</option>
                {sanphamList.map(sp => (
                  <option key={sp.id} value={sp.id}>{sp.ten}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
