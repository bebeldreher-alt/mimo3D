import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/components/storefront";

export const Route = createFileRoute("/pet")({
  head: () => ({
    meta: [
      { title: "Coleção PET — Mimo 3D" },
      { name: "description", content: "Kits e itens avulsos personalizados para pets." },
    ],
  }),
  component: () => <Storefront view="products" collection="pet" />,
});
