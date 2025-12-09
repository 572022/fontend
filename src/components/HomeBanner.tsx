import { useEffect, useState } from "react";
import axios from "axios";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

interface Banner {
  id: number;
  title: string;
  image_url: string;
  link_url: string | null;
  type_banner: "slider" | "banner" | "flashsale";
  order_index: number;
  active: boolean;
}

const HomeBanner: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/admin/banners")
      .then((res) => setBanners(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">Đang tải banner...</div>;

  // Lọc banner theo type và active
  const sliders = banners
    .filter((b) => b.type_banner === "slider" && b.active)
    .sort((a, b) => a.order_index - b.order_index);

  const rightBanners = banners
    .filter((b) => b.type_banner === "banner" && b.active)
    .sort((a, b) => a.order_index - b.order_index)
    .slice(0, 2); // chỉ lấy tối đa 2 banner bên phải

  return (
    <div className="w-full flex gap-2 mt-4">
      {/* LEFT - SLIDER 70% */}
      <div className="w-[70%]">
        {sliders.length > 0 && (
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            autoplay={{ delay: 3000 }}
            loop
            navigation
            pagination={{ clickable: true }}
            className="rounded overflow-hidden shadow"
          >
            {sliders.map((s) => (
              <SwiperSlide key={s.id}>
                <a href={s.link_url || "#"} target="_blank" rel="noopener noreferrer">
                  <img
                    src={s.image_url}
                    alt={s.title}
                    className="w-full h-[300px] object-cover"
                  />
                </a>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>

      {/* RIGHT - 2 banner nhỏ 30% */}
      <div className="w-[30%] flex flex-col gap-4">
        {rightBanners.map((b) => (
          <a key={b.id} href={b.link_url || "#"} target="_blank" rel="noopener noreferrer">
            <img
              src={b.image_url}
              alt={b.title}
              className="w-full h-[140px] object-cover rounded shadow"
            />
          </a>
        ))}
      </div>
    </div>
  );
};

export default HomeBanner;
