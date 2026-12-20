import { describe, expect, it } from "vitest";
import { initialProducts } from "@/lib/initial-products";

describe("Produtos avulsos iniciais", () => {
  it("cadastro os itens PET e escolar com preços e faixas de custo", () => {
    expect(initialProducts).toHaveLength(9);
    expect(initialProducts.filter((product) => product.collection === "PETS")).toHaveLength(5);
    expect(
      initialProducts.filter((product) => product.collection === "VOLTA ÀS AULAS"),
    ).toHaveLength(4);
    expect(initialProducts.find((product) => product.id === "ossinho-cata-caca")).toMatchObject({
      price: 24.9,
      costEstimate: { min: 7, max: 12 },
    });
    expect(initialProducts.find((product) => product.id === "porta-lapis")).toMatchObject({
      price: 44.9,
      costEstimate: { min: 20, max: 30 },
    });
  });

  it("não reutiliza imagens e marca a foto própria pendente", () => {
    const validImages = initialProducts
      .filter((product) => product.imageUrl !== null)
      .map((product) => product.imageUrl);
    expect(new Set(validImages).size).toBe(validImages.length);
    expect(
      initialProducts.find((product) => product.id === "identificador-pet-osso"),
    ).toMatchObject({
      imageUrl: null,
      status: "draft",
      pending: expect.stringContaining("Foto própria"),
    });
  });

  it("mantém opções de 10, 20 e orçamento para 30+", () => {
    const lapis = initialProducts.find((product) => product.id === "lapis-identificados");
    expect(lapis?.packageOptions?.map((option) => option.quantity)).toEqual([10, 20, 30]);
    expect(lapis?.packageOptions?.[2]?.budgetOnly).toBe(true);
  });

  it("separa personalização por item", () => {
    expect(
      initialProducts.find((product) => product.id === "ossinho-cata-caca")?.personalization,
    ).toBeUndefined();
    expect(
      initialProducts.find((product) => product.id === "identificador-pet-osso"),
    ).toMatchObject({ personalization: "petName" });
    expect(initialProducts.find((product) => product.id === "placa-escolar")).toMatchObject({
      personalization: "firstName",
    });
  });
});
