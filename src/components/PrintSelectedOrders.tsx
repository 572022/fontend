import React from "react";
import axios from "axios";
interface SanPham {
  ten: string;
  so_luong: number;
  don_gia: number;
}

interface Donhang {
  dh_id: number;
  trang_thai: string;
  sanpham: SanPham[];
  phuong_thuc: string;
  ten_nguoi_nhan?: string;
  sdt_nguoi_nhan?: string;
  dia_chi_nhan?: string;
  trang_thai_vc?: string;
}

interface PrintButtonProps {
  orders: Donhang[];
  selectedOrders: number[];
}

const PrintSelectedOrders: React.FC<PrintButtonProps> = ({
  orders,
  selectedOrders,
}) => {
  const handlePrintOrders = async () => {
    if (selectedOrders.length === 0) {
      alert("Vui lòng chọn ít nhất 1 đơn để in.");
      return;
    }

  // Kiểm tra trạng thái
    const selectedData = orders.filter((o) =>
      selectedOrders.includes(o.dh_id)
    );
 const hasInvalid = selectedData.some(
    (o) => o.trang_thai === "Canceled" || o.trang_thai === "Refunded"
  );

  if (hasInvalid) {
    alert("Không thể in đơn đã hủy hoặc đã hoàn tiền.");
    return;
  }
const updatedOrders = selectedData.map((o) => ({
  dh_id: o.dh_id,
  trang_thai_vc:
    o.trang_thai_vc && o.trang_thai_vc.trim() !== ""
      ? o.trang_thai_vc
      : "Waiting Pickup",
}));

console.log(updatedOrders);

// 🔍 KIỂM TRA dh_id HỢP LỆ
const invalid = updatedOrders.some(
  (u) => !u.dh_id || isNaN(Number(u.dh_id))
);
if (invalid) {
  alert("Đơn hàng không hợp lệ (dh_id rỗng hoặc sai kiểu). Không thể cập nhật.");
  console.error("Dữ liệu gửi lên:", updatedOrders);
  return;
}

// try {
//   await axios.put(
//     "http://localhost:8080/api/admin/donhang_vanchuyen",
//     updatedOrders
//   );
// } catch (err) {
//   console.error("Lỗi cập nhật trạng thái vận chuyển:", err);
//   alert("Cập nhật trạng thái vận chuyển thất bại.");
//   return;
// }



    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
      <head>
        <title>Phiếu vận đơn - A6</title>
        <style>
 @page {
  margin: 0;
}

body {
  font-family: Arial, sans-serif;
  padding: 0;
  margin: 0;
  text-align: center;  /* chỉ căn giữa ngang, không ảnh hưởng dọc */
  background: #f2f2f2; /* chỉ để xem ở about:blank */
}

/* Hiển thị trên màn hình (about:blank) */
.label {
  width: 105mm;          /* chuẩn A6 ngang */
  min-height: 148mm;     /* chuẩn A6 dọc */
  border: 2px solid #000;
  padding: 8px;
  margin: 20px auto;     /* căn giữa ngang */
  background: white;
  box-sizing: border-box;
}
@media print {
  @page {
    size: 105mm 148mm;
    margin: 0;        
  }

  body {
    margin: 0;
    padding: 10px;
    background: white;
  }

  .label {
    width: 105mm;       
    height: 148mm;     
    box-sizing: border-box;
    padding: 5px;      
    display: flex;
    flex-direction: column;
    justify-content: space-between; 
    page-break-after: always;
    background: white;
  }
}


.title-row {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.section {
  border: 1px solid #000;
  padding: 6px;
  margin-top: 6px;
  text-align: left;
}

.barcode {
  font-size: 18px;
  font-weight: bold;
  letter-spacing: 3px;
  margin-top: 5px;
}

table {
  width: 100%;
  margin-top: 5px;
  font-size: 13px;
}

td {
  padding: 2px 0;
}


        </style>
      </head>

      <body>
        ${selectedData
          .map(
            (order) => `
        <div class="label">

          <div class="title-row">
            <h3 style="margin:0;">E-Fashion</h3>
            <strong>Vận đơn</strong>
          </div>

          <!-- Barcode (fake) -->
          <div class="barcode">|| | || || | | ||</div>
          <div style="font-size: 20px; font-weight: bold;">ID đơn hàng: ${order.dh_id}</div>

          <!-- Người gửi -->
          <div class="section">
            <strong>Người gửi:</strong><br/>
            E-Fashion Shop<br/>
            123 Nguyễn Văn Cừ, Quận 5, TP.HCM<br/>
            SĐT: 0909009009
          </div>

          <!-- Người nhận -->
          <div class="section">
            <strong>Người nhận:</strong><br/>
            ${order.ten_nguoi_nhan || "Người nhận"}<br/>
            ${order.dia_chi_nhan || "Địa chỉ nhận"}<br/>
            SĐT: ${order.sdt_nguoi_nhan || "xxxxxxx"}
          </div>

          <!-- Chi tiết -->
          <div class="section">
            <strong>Hàng hóa:</strong>
            <table>
              ${order.sanpham
                .map(
                  (sp) => `
                  <tr>
                    <td>${sp.ten} (${sp.so_luong}x)</td>
                    <td style="text-align:right">${sp.don_gia.toLocaleString(
                      "vi-VN"
                    )}₫</td>
                  </tr>
                `
                )
                .join("")}
            </table>

            <div style="margin-top:5px; display:flex; justify-content:space-between;">
              <strong>Tổng:</strong>
              <strong>
                ${order.sanpham
                  .reduce((t, s) => t + s.so_luong * s.don_gia, 0)
                  .toLocaleString("vi-VN")}₫
              </strong>
            </div>

            <div style="display:flex; justify-content:space-between;">
              <span>Phương thức:</span>
              <strong>${order.phuong_thuc}</strong>
            </div>
          </div>

          <!-- Ký nhận -->
          <div class="section">
            <strong>Ký nhận:</strong><br/>
            <div style="height: 35px; border-bottom: 1px solid #000;"></div>
          </div>

        </div>
        `
          )
          .join("")}
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <button
      className="bg-[#009996] text-white px-4 py-2 rounded hover:bg-gray-700 m-2"
      onClick={handlePrintOrders}
    >
      In phiếu đã chọn
    </button>
  );
};

export default PrintSelectedOrders;
