import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/components/storefront";

export const Route = createFileRoute("/kits")({
  head: () => ({
    meta: [
      { title: "Kits — Mimo 3D" },
      { name: "description", content: "Kits personalizados PET e Volta às Aulas." },
    ],
  }),
  component: () => <Storefront view="products" tag="kits" />,
});
