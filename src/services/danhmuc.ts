import axios from "axios";

const API_URL = "http://localhost:8080/api/danhmuc";

export interface DanhMuc {
  id: number;
  ten: string;
  mota: string;
  anh?: string;        
  trang_thai: boolean;
}
export const getDanhMucs = async (): Promise<DanhMuc[]> => {
  const res = await axios.get(API_URL);
   console.log("DM DATA:", JSON.stringify(res.data, null, 2));

  return res.data;
};

/* ============================
    LẤY 1 DANH MỤC THEO ID
============================ */
export const getDanhMucById = async (id: number): Promise<DanhMuc> => {
  const res = await axios.get(`${API_URL}/${id}`);
 
  return res.data;
};
export const createDanhMuc = async (data: {
  ten: string;
  mota: string;
  trang_thai: boolean;
  anh?: File | string | null;
}): Promise<DanhMuc> => {
  const formData = new FormData();
  formData.append("ten", data.ten);
  formData.append("mota", data.mota);
  formData.append("trang_thai", data.trang_thai ? "true" : "false");

  if (data.anh instanceof File) {
    formData.append("anh", data.anh);
  } else if (typeof data.anh === "string") {
    formData.append("anh", data.anh);
  }

  const response = await axios.post(API_URL, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};


export const updateDanhMuc = async (
  id: number,
  data: {
    ten: string;
    mota: string;
    trang_thai: boolean;
    anh?: File | string | null;
  }
): Promise<DanhMuc> => {
  const formData = new FormData();
  formData.append("ten", data.ten);
  formData.append("mota", data.mota);
  formData.append("trang_thai", data.trang_thai ? "true" : "false");

  if (data.anh instanceof File) {
    formData.append("anh", data.anh);
  } else if (typeof data.anh === "string") {
    formData.append("anh", data.anh);
  }

  const response = await axios.put(`${API_URL}/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};


export const deleteDanhMuc = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
