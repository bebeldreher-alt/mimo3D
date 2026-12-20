import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/components/storefront";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — Mimo 3D" },
      { name: "description", content: "Fale com Isabella sobre produtos personalizados." },
    ],
  }),
  component: () => <Storefront view="contact" />,
});
