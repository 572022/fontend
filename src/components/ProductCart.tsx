import React from "react";
import { useNavigate } from "react-router-dom";
import type { SanPhamList } from "@/services/sanpham";
import SoldCount from "./SoldCount";
import ProductStats from "@/components/ProductStats";

interface ProductCardProps {
  product: SanPhamList;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/pages/user/DetailProduct/${product.sp_id}`);
  };

  const hasDiscount = product.giagiam && product.giagiam < product.gia_max;
console.log("giá giảm",product.giagiam);
  return (
    <div
      onClick={handleClick}
      className="bg-white border border-gray-300 overflow-hidden cursor-pointer
                 transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="w-full aspect-[1/1] overflow-hidden gap-2">
        <img
          src={`http://localhost:8080/img/${product.sp_anhbia}`}
          alt={product.sp_ten}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="text-sm text-gray-800 truncate p-1">
        {product.sp_ten}
      </div>

      <div className="p-2 w-full">
        <div className="flex ">
          {/* Nếu có giảm -> hiện giá gốc + giảm */}
          {hasDiscount ? (
            <>
            
              <span className="text-sm font-bold text-[#ee4d2d]">
                {product.giagiam?.toLocaleString()} đ
              </span>
              <span className="text-xs text-gray-400 line-through ml-1">
                {product.gia_max.toLocaleString()} đ
              </span>

            </>
          ) : (
            // Không giảm -> chỉ hiện giá thường
            <span className="text-sm font-bold text-[#ee4d2d]">
              {product.gia_max.toLocaleString()} đ
            </span>
          )}
        </div>
          <p className="text-left">
                    <SoldCount sp_id={product.sp_id} />

          </p>
      </div>
    </div>
  );
};

export default ProductCard;
