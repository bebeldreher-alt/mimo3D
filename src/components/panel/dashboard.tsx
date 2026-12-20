import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Banknote,
  Boxes,
  ClipboardList,
  PackageOpen,
  Plus,
  Printer,
  Store,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { KitReturnsCostsTable, KitReviewPanel } from "@/components/kit-catalog";
import {
  calculateBalance,
  formatDate,
  formatMoney,
  goalProgress,
  sumEntries,
  toLocalDateInput,
} from "@/lib/business";
import { readMarketplaceEntries } from "@/lib/marketplaces";
import { PageHeader, PanelSection, StatCard, StatusBadge, usePanelData } from "./common";
import { CostReferences } from "./simulations";
import { FinancialQuickActions } from "./financial-actions";
import { PrinterPlanCard } from "./asset-plans";

export function DashboardPage({
  period,
  onPeriodChange,
}: {
  period: string;
  onPeriodChange: (period: string) => void;
}) {
  const data = usePanelData();
  const today = new Date();
  const filtered = data.finances.filter((entry) => {
    if (period === "all") return true;
    const days = period === "30" ? 30 : 90;
    const start = new Date(today);
    start.setDate(start.getDate() - days);
    return new Date(`${entry.entry_date}T12:00:00`) >= start;
  });
  const currentMonthEntries = data.finances.filter((entry) => {
    const date = new Date(`${entry.entry_date}T12:00:00`);
    return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
  });
  const openingBalance = data.settings?.opening_balance ?? 0;
  const balance = calculateBalance(openingBalance, data.finances);
  const income = sumEntries(currentMonthEntries, "income");
  const expenses = sumEntries(currentMonthEntries, "expense");
  const openOrders = data.orders.filter(
    (order) => !["completed", "cancelled"].includes(order.status),
  ).length;
  const lowStock = data.inventory.filter(
    (item) => item.minimum_quantity !== null && item.quantity_remaining <= item.minimum_quantity,
  );
  const filament = data.inventory
    .filter((item) => item.category === "filament")
    .reduce((sum, item) => sum + item.quantity_remaining, 0);
  const components = data.inventory
    .filter((item) => item.category === "component")
    .reduce((sum, item) => sum + item.quantity_remaining, 0);
  const goal = data.goals[0];
  const progress = goal ? goalProgress(goal) : null;
  const firstName = data.profile?.display_name?.split(" ")[0] || "Olá";
  const marketplaceEntries = readMarketplaceEntries();
  const ownRevenue = filtered
    .filter(
      (entry) =>
        entry.entry_type === "income" &&
        entry.channel !== "Mercado Livre" &&
        entry.channel !== "Shopee" &&
        entry.channel !== "TikTok Shop",
    )
    .reduce((sum, entry) => sum + entry.amount, 0);
  const mlRevenue = marketplaceEntries
    .filter((entry) => entry.channel === "Mercado Livre")
    .reduce((sum, entry) => sum + entry.gross_revenue, 0);
  const tiktokRevenue = marketplaceEntries
    .filter((entry) => entry.channel === "TikTok Shop")
    .reduce((sum, entry) => sum + entry.gross_revenue, 0);
  const shopeeRevenue = marketplaceEntries
    .filter((entry) => entry.channel === "Shopee")
    .reduce((sum, entry) => sum + entry.gross_revenue, 0);
  const marketplaceFees = marketplaceEntries.reduce((sum, entry) => {
    if (entry.fee_percentage === null) return sum;
    return sum + entry.gross_revenue * (entry.fee_percentage / 100) + (entry.fixed_fee ?? 0);
  }, 0);
  const productionCosts = marketplaceEntries.reduce((sum, entry) => sum + entry.production_cost, 0);
  const fixedExpenses = filtered
    .filter(
      (entry) => entry.entry_type === "expense" && entry.category.toLowerCase().includes("fix"),
    )
    .reduce((sum, entry) => sum + entry.amount, 0);
  const totalRevenue = ownRevenue + mlRevenue + shopeeRevenue + tiktokRevenue;
  const result = totalRevenue - marketplaceFees - productionCosts - fixedExpenses;
  const history = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (5 - index), 1);
    const month = date.getMonth();
    const year = date.getFullYear();
    const monthEntries = data.finances.filter((entry) => {
      const entryDate = new Date(`${entry.entry_date}T12:00:00`);
      return entryDate.getMonth() === month && entryDate.getFullYear() === year;
    });
    const marketplaceMonthEntries = marketplaceEntries.filter((entry) => {
      const entryDate = new Date(`${entry.order_date}T12:00:00`);
      return entryDate.getMonth() === month && entryDate.getFullYear() === year;
    });
    return {
      month: date.toLocaleDateString("pt-BR", { month: "short" }),
      receita:
        sumEntries(monthEntries, "income") +
        marketplaceMonthEntries.reduce((sum, entry) => sum + entry.gross_revenue, 0),
      despesas: sumEntries(monthEntries, "expense"),
    };
  });

  return (
    <>
      <PageHeader
        eyebrow="visão geral"
        title={`${firstName}, bom te ver por aqui.`}
        description="Um resumo do que está acontecendo no seu negócio — sem misturar caixa, faturamento e lucro."
        action={
          <div className="flex flex-col items-end gap-3">
            <FinancialQuickActions />
            <Select value={period} onValueChange={onPeriodChange}>
              <SelectTrigger className="w-[170px] bg-card" aria-label="Período do resumo">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">Últimos 30 dias</SelectItem>
                <SelectItem value="90">Últimos 90 dias</SelectItem>
                <SelectItem value="all">Todo o período</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Saldo atual"
          value={formatMoney(balance)}
          detail={`Saldo inicial (${formatMoney(openingBalance)}) + entradas − saídas`}
          icon={<Banknote />}
        />
        <StatCard
          label="Receita do mês atual"
          value={formatMoney(income)}
          detail={`${currentMonthEntries.filter((entry) => entry.entry_type === "income").length} entradas no mês`}
          icon={<TrendingUp />}
          tone="sage"
        />
        <StatCard
          label="Despesas do mês atual"
          value={formatMoney(expenses)}
          detail={`${currentMonthEntries.filter((entry) => entry.entry_type === "expense").length} saídas no mês`}
          icon={<TrendingDown />}
        />
        <StatCard
          label="Pedidos em aberto"
          value={openOrders}
          detail={`${data.requests.filter((request) => request.status === "new").length} novas solicitações pelo site`}
          icon={<ClipboardList />}
        />
      </div>
      <div className="mt-6">
        <PanelSection
          title="Consolidação automática"
          description="Loja própria + Mercado Livre + Shopee + TikTok Shop. Lançamentos de marketplace não são somados duas vezes."
        >
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Receita Total" value={formatMoney(totalRevenue)} />
            <StatCard
              label="Receita Bruta por Canal"
              value={
                <span className="text-base font-semibold">
                  Loja {formatMoney(ownRevenue)} · ML {formatMoney(mlRevenue)} · Shopee{" "}
                  {formatMoney(shopeeRevenue)} · TikTok {formatMoney(tiktokRevenue)}
                </span>
              }
            />
            <StatCard label="Taxas de Marketplace" value={formatMoney(marketplaceFees)} />
            <StatCard label="Custos de Produção" value={formatMoney(productionCosts)} />
            <StatCard label="Despesas Fixas" value={formatMoney(fixedExpenses)} />
            <StatCard label="Saldo / Resultado" value={formatMoney(result)} />
          </div>
          <div className="mt-6">
            <PanelSection
              title="Histórico de caixa"
              description="Entradas e saídas dos últimos seis meses. Receitas de marketplace são somadas uma vez."
            >
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={history}>
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `R$ ${value}`} />
                    <Tooltip formatter={(value) => formatMoney(Number(value))} />
                    <Bar dataKey="receita" fill="var(--color-sage)" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="despesas" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </PanelSection>
          </div>
          <div className="mt-6">
            <CostReferences />
          </div>
          <div className="mt-6">
            <PanelSection
              title="Progresso da impressora 3D"
              description="Planejamento do ativo, separado do caixa e das finanças pessoais."
            >
              <PrinterPlanCard />
            </PanelSection>
          </div>
          <div className="mt-6">
            <PanelSection
              title="Revisão privada dos cinco kits"
              description="Compare o nome atual com a sugestão. Aceitar, editar ou rejeitar não publica automaticamente."
            >
              <KitReviewPanel />
            </PanelSection>
          </div>
        </PanelSection>
      </div>
      <div className="mt-6">
        <PanelSection
          title="Retorno & Custos por Produto"
          description="Catálogo completo das coleções PETS e VOLTA ÀS AULAS. Linha escolar: apenas primeiro nome por padrão e aprovação da arte antes de produzir."
        >
          <KitReturnsCostsTable />
        </PanelSection>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <PanelSection
            title="Próximos passos"
            description="O essencial para tirar o negócio do papel, no seu ritmo."
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Link
                to="/painel/$section"
                params={{ section: "produtos" }}
                className="group rounded-2xl bg-muted p-4 transition-colors hover:bg-secondary"
              >
                <PackageOpen className="mb-5 size-5 text-primary" />
                <p className="font-bold">Revisar o catálogo</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {data.templates.length + data.products.length} itens do briefing para editar
                </p>
                <ArrowRight className="mt-4 size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <div className="rounded-2xl bg-muted p-4">
                <Printer className="mb-5 size-5 text-primary" />
                <p className="font-bold">Planejar a impressora</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Compra ainda não realizada; registre quando decidir
                </p>
              </div>
              <Link
                to="/painel/$section"
                params={{ section: "site" }}
                className="group rounded-2xl bg-muted p-4 transition-colors hover:bg-secondary"
              >
                <Store className="mb-5 size-5 text-primary" />
                <p className="font-bold">Preparar a vitrine</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Loja em rascunho, sem pagamentos
                </p>
                <ArrowRight className="mt-4 size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </PanelSection>
          <PanelSection
            title="Atividade recente"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/painel/$section" params={{ section: "financas" }}>
                  Ver finanças
                </Link>
              </Button>
            }
          >
            {data.finances.length === 0 ? (
              <div className="rounded-2xl bg-muted/60 p-6 text-center">
                <p className="font-semibold">Nenhum lançamento ainda</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Comece pelo saldo inicial e registre entradas e saídas reais.
                </p>
                <Button asChild className="mt-4" size="sm">
                  <Link to="/painel/$section" params={{ section: "financas" }}>
                    <Plus />
                    Novo lançamento
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y">
                {data.finances.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{entry.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(entry.entry_date)} · {entry.category}
                      </p>
                    </div>
                    <p
                      className={
                        entry.entry_type === "income"
                          ? "font-bold text-secondary-foreground"
                          : "font-bold text-primary"
                      }
                    >
                      {entry.entry_type === "income" ? "+" : "−"}
                      {formatMoney(entry.amount)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </PanelSection>
        </div>
        <div className="space-y-6">
          <PanelSection
            title="Meta principal"
            description="Dinheiro guardado em caixa, não faturamento ou lucro."
          >
            {goal ? (
              <>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted-foreground">{goal.description}</p>
                    <p className="mt-2 font-display text-2xl font-extrabold">
                      {formatMoney(goal.current_amount)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">de {formatMoney(goal.target_amount)}</p>
                </div>
                {progress === null ? (
                  <div className="mt-4 rounded-2xl bg-warning p-4 text-sm text-warning-foreground">
                    Confirme o significado e a moeda para acompanhar o progresso.
                  </div>
                ) : (
                  <>
                    <Progress value={progress} className="mt-5 h-3" />
                    <p className="mt-2 text-xs text-muted-foreground">
                      {progress.toFixed(1)}% guardado · até {formatDate(goal.target_date)}
                    </p>
                  </>
                )}
                <Button asChild variant="outline" className="mt-5 w-full">
                  <Link to="/painel/$section" params={{ section: "metas" }}>
                    Abrir meta
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Sua meta de R$ 100.000 em caixa até dezembro de 2027 está pronta para cadastrar.
                </p>
                <Button asChild className="mt-5 w-full">
                  <Link to="/painel/$section" params={{ section: "metas" }}>
                    Cadastrar meta
                  </Link>
                </Button>
              </>
            )}
          </PanelSection>
          <PanelSection
            title="Materiais"
            description="Quantidades disponíveis registradas por você."
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-secondary p-4">
                <Boxes className="mb-3 size-5" />
                <p className="text-2xl font-extrabold">{filament.toLocaleString("pt-BR")} g</p>
                <p className="text-xs text-secondary-foreground">de filamento</p>
              </div>
              <div className="rounded-2xl bg-muted p-4">
                <PackageOpen className="mb-3 size-5" />
                <p className="text-2xl font-extrabold">{components.toLocaleString("pt-BR")}</p>
                <p className="text-xs text-muted-foreground">componentes</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span
                className={
                  lowStock.length > 0 ? "font-semibold text-primary" : "text-muted-foreground"
                }
              >
                {lowStock.length}{" "}
                {lowStock.length === 1 ? "item com estoque baixo" : "itens com estoque baixo"}
              </span>
              <Button asChild variant="ghost" size="sm">
                <Link to="/painel/$section" params={{ section: "estoque" }}>
                  Abrir
                </Link>
              </Button>
            </div>
          </PanelSection>
        </div>
      </div>
    </>
  );
}
