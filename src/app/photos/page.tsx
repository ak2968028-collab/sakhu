import fs from "fs";
import path from "path";
import { SHOP_PHOTOS, type ShopPhoto } from "@/data/shop";
import { ShopGallery } from "@/components/ShopGallery";

function formatPhotoCaption(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  if (
    /^IMG_\d+_\d+$/i.test(base) ||
    /^FB_IMG_/i.test(base) ||
    /^Screenshot_/i.test(base) ||
    /^[a-f0-9]{16,}$/i.test(base)
  ) {
    return "Desi Sakhu Wood & Door Work";
  }
  return base
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getAllShopPhotos(): ShopPhoto[] {
  const catalogueDir = path.join(process.cwd(), "public", "Wood catalogue");
  const extraPhotos: ShopPhoto[] = [];

  try {
    const files = fs
      .readdirSync(catalogueDir)
      .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
      .sort((a, b) => a.localeCompare(b));

    for (const file of files) {
      extraPhotos.push({
        src: `/Wood%20catalogue/${encodeURIComponent(file)}`,
        caption: formatPhotoCaption(file),
        category: "Timber",
      });
    }
  } catch {
    // Directory missing
  }

  return [...SHOP_PHOTOS, ...extraPhotos];
}

export default function PhotosPage() {
  const allPhotos = getAllShopPhotos();
  return <ShopGallery photos={allPhotos} />;
}
