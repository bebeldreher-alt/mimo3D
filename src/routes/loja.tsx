import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/components/storefront";

export const Route = createFileRoute("/loja")({
  head: () => ({
    meta: [
      { title: "Mimo 3D — Mimos úteis e afetivos" },
      { name: "description", content: "Produtos personalizados em impressão 3D para crianças e pets." },
    ],
  }),
  component: () => <Storefront view="home" />,
});
