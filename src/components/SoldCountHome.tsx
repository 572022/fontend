import { useEffect, useState } from "react";
import axios from "axios";

interface SoldCountProps {
  sp_id: number;
}

export default function SoldCountHome({ sp_id }: SoldCountProps) {
  const [sold, setSold] = useState(0);

  useEffect(() => {
    const fetchSold = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/sanpham/soldhome/${sp_id}`);
        setSold(res.data.sold || 0);
      } catch (err) {
        console.error("Lỗi khi fetch sold:", err);
        setSold(0);
      }
    };
    fetchSold();
  }, [sp_id]);

  return <p>Đã bán: {sold}</p>;
}
