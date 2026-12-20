import { createFileRoute } from "@tanstack/react-router";
import { PanelShell } from "@/components/panel/shell";
import { SimulationsPage } from "@/components/panel/simulations";

export const Route = createFileRoute("/_authenticated/painel/simulacoes")({
  ssr: false,
  component: SimulationsRoute,
});

function SimulationsRoute() {
  return (
    <PanelShell>
      <SimulationsPage />
    </PanelShell>
  );
}
