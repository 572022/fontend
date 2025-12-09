import { useEffect, useState } from "react";
import axios from "axios";

interface SoldCountProps {
  sp_id: number;
}

export default function SoldCount({ sp_id }: SoldCountProps) {
  const [sold, setSold] = useState<number>(0);

  useEffect(() => {
    const fetchSold = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/sanpham/sold/${sp_id}`);
        console.log(res);
        setSold(res.data.sold || 0);
      } catch (err) {
        console.error("Lỗi khi fetch sold:", err);
        setSold(0);
      }
    };

    fetchSold();
  }, [sp_id]);

  return (
    <div className=" text-gray-500">
            Đã bán: <span className="text-sm">{sold}</span>
    </div>
  );
}
