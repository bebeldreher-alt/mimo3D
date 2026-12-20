import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PanelShell } from "@/components/panel/shell";
import { FinancesPage } from "@/components/panel/finances";
import { CatalogPage } from "@/components/panel/catalog";
import { InventoryPage } from "@/components/panel/inventory";
import { OrdersPage } from "@/components/panel/orders";
import { ClientsPage } from "@/components/panel/clients";
import { GoalsPage } from "@/components/panel/goals";
import { StorefrontPage } from "@/components/panel/storefront";
import { SettingsPage } from "@/components/panel/settings";
import { PersonalFinancesPage } from "@/components/panel/personal-finances";
import { MarketplacesPage } from "@/components/panel/marketplaces";

export const Route = createFileRoute("/_authenticated/painel/$section")({
  ssr: false,
  component: PanelSectionRoute,
});

function PanelSectionRoute() {
  const { section } = Route.useParams();
  const [period, setPeriod] = useState("30");
  const [category, setCategory] = useState("all");
  const [collection, setCollection] = useState("all");
  const [status, setStatus] = useState("all");
  const [tab, setTab] = useState("orders");

  let content;
  switch (section) {
    case "financas":
      content = (
        <FinancesPage
          period={period}
          category={category}
          onFilters={(nextPeriod, nextCategory) => {
            setPeriod(nextPeriod);
            setCategory(nextCategory);
          }}
        />
      );
      break;
    case "financas-pessoais":
      content = <PersonalFinancesPage />;
      break;
    case "produtos":
      content = (
        <CatalogPage
          collection={collection}
          status={status}
          onFilters={(nextCollection, nextStatus) => {
            setCollection(nextCollection);
            setStatus(nextStatus);
          }}
        />
      );
      break;
    case "estoque":
      content = <InventoryPage />;
      break;
    case "pedidos":
      content = <OrdersPage tab={tab} onTab={setTab} />;
      break;
    case "clientes":
      content = <ClientsPage />;
      break;
    case "metas":
      content = <GoalsPage />;
      break;
    case "site":
      content = <StorefrontPage />;
      break;
    case "marketplaces":
      content = <MarketplacesPage />;
      break;
    case "configuracoes":
      content = <SettingsPage />;
      break;
    default:
      content = (
        <div className="rounded-3xl border bg-card p-8">
          <h1 className="text-2xl font-bold">Seção não encontrada</h1>
          <p className="mt-2 text-muted-foreground">Escolha uma opção no menu do painel.</p>
        </div>
      );
  }

  return <PanelShell>{content}</PanelShell>;
}
