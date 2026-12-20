import { createFileRoute } from "@tanstack/react-router";
import { PersonalFinancesPage } from "@/components/panel/personal-finances";
import { PanelShell } from "@/components/panel/shell";

export const Route = createFileRoute("/_authenticated/painel/financas/pessoal")({
  ssr: false,
  component: PersonalFinancesRoute,
});

function PersonalFinancesRoute() {
  return (
    <PanelShell>
      <PersonalFinancesPage />
    </PanelShell>
  );
}
