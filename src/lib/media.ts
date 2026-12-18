import heroAsset from "@/assets/atelie-hero.png.asset.json";
import schoolAsset from "@/assets/atelie-escolar.png.asset.json";
import kitPetAsset from "@/assets/atelie-kit-pet.png.asset.json";
import printingVideoAsset from "@/assets/atelie-impressao.mp4.asset.json";

export const media = {
  hero: heroAsset.url,
  escolar: schoolAsset.url,
  kit_pet: kitPetAsset.url,
  printingVideo: printingVideoAsset.url,
};

export function conceptImage(key: string) {
  if (key === "escolar") return media.escolar;
  if (key === "kit_pet") return media.kit_pet;
  return media.hero;
}
