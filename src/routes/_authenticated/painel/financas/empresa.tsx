import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FinancesPage } from "@/components/panel/finances";
import { PanelShell } from "@/components/panel/shell";

export const Route = createFileRoute("/_authenticated/painel/financas/empresa")({
  ssr: false,
  component: CompanyFinancesRoute,
});

function CompanyFinancesRoute() {
  const [period, setPeriod] = useState("30");
  const [category, setCategory] = useState("all");

  return (
    <PanelShell>
      <FinancesPage
        period={period}
        category={category}
        onFilters={(nextPeriod, nextCategory) => {
          setPeriod(nextPeriod);
          setCategory(nextCategory);
        }}
      />
    </PanelShell>
  );
}
