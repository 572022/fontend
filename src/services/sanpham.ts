import axios from "axios";

// Interface sản phẩm theo DB
export interface Sanpham {
  sp_id: number;
  sp_ten: string;
  sp_mota: string;
  sp_gia: string;
  dm_id: number;
  sp_anhbia?: string;
  sp_soluongton: number;
}

export interface SanphamJoin {
  sp_id: number;
  dm_id: number;
  sp_ten: string;
  sp_mota: string;
  sp_anhbia?: string;
  trang_thai: boolean;
  dm_ten: string;
  dm_mota?: string;
  tong_so_luong: number;
  gia_min: number;
  gia_max: number;
   giagiam?: number;
}


export interface SanphamChitiet {
  sp_id: number;
  dm_id: number;
  id_chitietsp: number;
  sp_ten: string;
  sp_mota: string;
  sp_anhbia: string;
  gia: number;
  giagiam?: number;
  so_luong_ton: number;
  trang_thai: boolean;
  sku: string;
  id_mau: number;
  kich_co: string;
  anh_chitiet:string;
  img_slide?: string[];

  ten_mau?: string;
  anh_mau?: string;
  id_size?: number;
  ten_size?: string;

  
}

// user

export interface SanPhamList {
  sp_id: number;
  sp_ten: string;
  sp_mota: string;
  sp_anhbia: string;
  gia_min: number;
  gia_max: number;
  trang_thai: boolean;
 giagiam?: number;
  ten_mau?: string;
  anh_mau?: string;
  id_size?: number;
  ten_size?: string;
}
const API_BASE = "http://localhost:8080/api/sanphams";
// const API_BASE = "/api/sanphams";

// Lấy danh sách sản phẩm
export const getSanphams = async (): Promise<Sanpham[]> => {
  const response = await axios.get(API_BASE);
  return response.data;
};
export const getSanphamWithDetail = async (): Promise<SanphamJoin[]> => {
  const response = await axios.get(`${API_BASE}/join`);
  return response.data;
};

export const GetSanphamChitietByID = async (id: string): Promise<SanphamChitiet[]> => {
  const res = await axios.get<SanphamChitiet[]>(`${API_BASE}/${id}`);
  return res.data; 
};

// cập nhật sản phẩm
export const updateSanpham = async (id: string, data: Partial<SanphamChitiet>, token?: string) => {
  const res = await axios.put(`${API_BASE}/admin/sanpham/${id}`, data, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
  return res.data;
};

// Tạo sản phẩm
export const createSanpham = async (data: {
  sp_ten: string;
  sp_mota: string;
  sp_gia: string;
  dm_id: number;
  sp_anhbia?: File | string | null;
  sp_soluongton: number;
}): Promise<Sanpham> => {
  const formData = new FormData();
  formData.append("sp_ten", data.sp_ten);
  formData.append("sp_mota", data.sp_mota);
  formData.append("sp_gia", data.sp_gia);
  formData.append("dm_id", data.dm_id.toString());
  formData.append("sp_soluongton", data.sp_soluongton.toString());

  if (data.sp_anhbia instanceof File) {
    formData.append("sp_anhbia", data.sp_anhbia);
  } else if (typeof data.sp_anhbia === "string") {
    formData.append("sp_anhbia", data.sp_anhbia);
  }

  const response = await axios.post(API_BASE, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};


// Xóa sản phẩm
export const deleteSanpham = async (sp_id: number): Promise<void> => {
  await axios.delete(`${API_BASE}/${sp_id}`);
};

// ==========phần user

export const sanphamService = {
  getAll: async (): Promise<SanPhamList[]> => {
    const res = await axios.get<SanPhamList[]>(API_BASE);
    return res.data;
  }
};

export const sanphamServiceHome = {
  getTopSold: async (): Promise<SanPhamList[]> => {
    const res = await axios.get(`${API_BASE}/top-sold`);
    return res.data;
  },
};
