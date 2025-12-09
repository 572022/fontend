import React, { useEffect, useState } from "react";
import type { SanPhamList } from "@/services/sanpham";
import { sanphamService } from "@/services/sanpham";
import ProductCart from "@/components/ProductCart";
import DanhMucList from "@/components/DanhMucList";
import TopSoldProducts from "@/components/TopProduct";
import HomeBanner from "@/components/HomeBanner";

const Home: React.FC = () => {
  const [products, setProducts] = useState<SanPhamList[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await sanphamService.getAll();
        setProducts(data);
      } catch (err) {
        console.error("Lỗi khi lấy sản phẩm:", err);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="p-4  w-[95%] m-auto">
      <HomeBanner />
      {/* danh mục */}
      <div className="bg-white shadow-sm ">
        <DanhMucList />
      </div>
      <div className="bg-white shadow-sm ">
        <div className="flex">
          <div className="  ">
        {/* <div className="p-1 m-4 ">
        <h2 className=" font-bold mb-2 bg-[#fffbf8] p-3">Sản phẩm bán chạy</h2>
            <TopSoldProducts  />       
        </div> */}
      </div>
        </div>
      
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {products.map((product) => (
          <ProductCart key={product.sp_id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Home;
