import { describe, expect, it } from "vitest";
import { productInput } from "@/lib/panel.functions";

const validProduct = {
  name: "Identificador",
  description: "Produto 3D",
  collection: "PETS",
  category: "Memórias",
  kind: "product",
  status: "idea",
  productType: "printed_3d",
  variations: [],
  personalizationFields: [],
  kitContents: [],
};

describe("Validação do catálogo", () => {
  it("aceita somente produtos 3D nas coleções permitidas", () => {
    expect(productInput.safeParse(validProduct).success).toBe(true);
    expect(productInput.safeParse({ ...validProduct, collection: "OUTRA" }).success).toBe(false);
    expect(productInput.safeParse({ ...validProduct, productType: "purchased_component" }).success).toBe(false);
  });
});
