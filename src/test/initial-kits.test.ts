import { describe, expect, it } from "vitest";
import { initialKits } from "@/lib/initial-kits";

describe("Kits iniciais da mimo3D", () => {
  it("mantém os dois kits PET e o kit escolar completo", () => {
    expect(initialKits).toHaveLength(3);
    expect(initialKits.filter((kit) => kit.collection === "PETS")).toHaveLength(2);
    expect(initialKits.filter((kit) => kit.collection === "VOLTA ÀS AULAS")).toHaveLength(1);
  });

  it("preserva preços, custos e imagens vinculadas", () => {
    expect(initialKits.find((kit) => kit.id === "kit-pet-passeio-completo")).toMatchObject({
      price: 69.9,
      costEstimate: { min: 24, max: 38 },
      imageUrl: "/produtos/kits/kit-essencial-pet.jpg",
    });
    expect(initialKits.find((kit) => kit.id === "kit-pet-casa-passeio")).toMatchObject({
      price: 109.9,
      costEstimate: { min: 42, max: 64 },
    });
    expect(initialKits.find((kit) => kit.id === "kit-volta-as-aulas")).toMatchObject({
      price: 124.9,
      costEstimate: { min: 50, max: 75 },
    });
  });
});
