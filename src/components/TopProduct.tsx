import { sanphamServiceHome } from "@/services/sanpham"; // value import
import type { SanPhamList } from "@/services/sanpham";   // type-only import
import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCart";

const TopProducts: React.FC = () => {
  const [products, setProducts] = useState<SanPhamList[]>([]);

  useEffect(() => {
    const fetchTopProducts = async () => {
      try {
        const data = await sanphamServiceHome.getTopSold();
        setProducts(data);
      } catch (err) {
        console.error("Lỗi khi fetch top sold products:", err);
      }
    };

    fetchTopProducts();
  }, []);

  return (
    <div className=" flex flex-row flex-wrap bg-amber-500">
      {products.map((product) => (
          <ProductCard key={product.sp_id} product={product} />

      ))}
    </div>
  );
};

export default TopProducts;
