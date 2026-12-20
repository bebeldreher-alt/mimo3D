import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/components/storefront";

export const Route = createFileRoute("/volta-as-aulas")({
  head: () => ({
    meta: [
      { title: "Volta às Aulas — Mimo 3D" },
      { name: "description", content: "Personalizados escolares com primeiro nome por padrão." },
    ],
  }),
  component: () => <Storefront view="products" collection="school" />,
});
