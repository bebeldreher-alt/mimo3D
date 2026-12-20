import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PanelShell } from "@/components/panel/shell";
import { DashboardPage } from "@/components/panel/dashboard";

export const Route = createFileRoute("/_authenticated/painel/")({
  head: () => ({
    meta: [
      { title: "Visão geral — mimo3D" },
      { name: "description", content: "Visão geral privada do negócio de impressão 3D." },
      { property: "og:title", content: "Visão geral — mimo3D" },
      { property: "og:description", content: "Visão geral privada do negócio de impressão 3D." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PanelOverview,
});

function PanelOverview() {
  const [period, setPeriod] = useState("30");

  return (
    <PanelShell>
      <DashboardPage period={period} onPeriodChange={setPeriod} />
    </PanelShell>
  );
}
