import fs from "fs";
import path from "path";
import { SHOP_PHOTOS } from "@/data/shop";
import { HomeDashboard } from "@/components/HomeDashboard";

function countAllPhotos(): number {
  const catalogueDir = path.join(process.cwd(), "public", "Wood catalogue");
  try {
    const files = fs
      .readdirSync(catalogueDir)
      .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f));
    return SHOP_PHOTOS.length + files.length;
  } catch {
    return SHOP_PHOTOS.length;
  }
}

export default function HomePage() {
  const photoCount = countAllPhotos();
  return <HomeDashboard photoCount={photoCount} />;
}
