import { Link } from "@tanstack/react-router";
import { ArrowRight, Banknote, Boxes, ClipboardList, PackageOpen, Plus, Printer, Store, TrendingDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateBalance, formatDate, formatMoney, goalProgress, sumEntries, toLocalDateInput } from "@/lib/business";
import { PageHeader, PanelSection, StatCard, StatusBadge, usePanelData } from "./common";

export function DashboardPage({ period, onPeriodChange }: { period: string; onPeriodChange: (period: string) => void }) {
  const data = usePanelData();
  const today = new Date();
  const filtered = data.finances.filter((entry) => {
    if (period === "all") return true;
    const days = period === "30" ? 30 : 90;
    const start = new Date(today); start.setDate(start.getDate() - days);
    return new Date(`${entry.entry_date}T12:00:00`) >= start;
  });
  const openingBalance = data.settings?.opening_balance ?? 0;
  const balance = calculateBalance(openingBalance, data.finances);
  const income = sumEntries(filtered, "income");
  const expenses = sumEntries(filtered, "expense");
  const openOrders = data.orders.filter((order) => !["completed", "cancelled"].includes(order.status)).length;
  const lowStock = data.inventory.filter((item) => item.minimum_quantity !== null && item.quantity_remaining <= item.minimum_quantity);
  const filament = data.inventory.filter((item) => item.category === "filament").reduce((sum, item) => sum + item.quantity_remaining, 0);
  const components = data.inventory.filter((item) => item.category === "component").reduce((sum, item) => sum + item.quantity_remaining, 0);
  const goal = data.goals[0];
  const progress = goal ? goalProgress(goal) : null;
  const firstName = data.profile?.display_name?.split(" ")[0] || "Olá";

  return (
    <>
      <PageHeader eyebrow="visão geral" title={`${firstName}, bom te ver por aqui.`} description="Um resumo do que está acontecendo no seu negócio — sem misturar caixa, faturamento e lucro." action={
        <Select value={period} onValueChange={onPeriodChange}><SelectTrigger className="w-[170px] bg-card" aria-label="Período do resumo"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="30">Últimos 30 dias</SelectItem><SelectItem value="90">Últimos 90 dias</SelectItem><SelectItem value="all">Todo o período</SelectItem></SelectContent></Select>
      } />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Saldo atual" value={formatMoney(balance)} detail={`Saldo inicial (${formatMoney(openingBalance)}) + entradas − saídas`} icon={<Banknote />} />
        <StatCard label="Entradas no período" value={formatMoney(income)} detail="Receitas registradas manualmente" icon={<TrendingUp />} tone="sage" />
        <StatCard label="Saídas no período" value={formatMoney(expenses)} detail="Despesas registradas manualmente" icon={<TrendingDown />} />
        <StatCard label="Pedidos em aberto" value={openOrders} detail={`${data.requests.filter((request) => request.status === "new").length} novas solicitações pelo site`} icon={<ClipboardList />} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <PanelSection title="Próximos passos" description="O essencial para tirar o negócio do papel, no seu ritmo.">
            <div className="grid gap-3 sm:grid-cols-3">
              <Link to="/painel/produtos" className="group rounded-2xl bg-muted p-4 transition-colors hover:bg-secondary"><PackageOpen className="mb-5 size-5 text-primary" /><p className="font-bold">Revisar o catálogo</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{data.templates.length + data.products.length} itens do briefing para editar</p><ArrowRight className="mt-4 size-4 transition-transform group-hover:translate-x-1" /></Link>
              <div className="rounded-2xl bg-muted p-4"><Printer className="mb-5 size-5 text-primary" /><p className="font-bold">Planejar a impressora</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Compra ainda não realizada; registre quando decidir</p></div>
              <Link to="/painel/site" className="group rounded-2xl bg-muted p-4 transition-colors hover:bg-secondary"><Store className="mb-5 size-5 text-primary" /><p className="font-bold">Preparar a vitrine</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Loja em rascunho, sem pagamentos</p><ArrowRight className="mt-4 size-4 transition-transform group-hover:translate-x-1" /></Link>
            </div>
          </PanelSection>
          <PanelSection title="Atividade recente" action={<Button asChild variant="ghost" size="sm"><Link to="/painel/financas">Ver finanças</Link></Button>}>
            {data.finances.length === 0 ? (
              <div className="rounded-2xl bg-muted/60 p-6 text-center"><p className="font-semibold">Nenhum lançamento ainda</p><p className="mt-1 text-sm text-muted-foreground">Comece pelo saldo inicial e registre entradas e saídas reais.</p><Button asChild className="mt-4" size="sm"><Link to="/painel/financas"><Plus />Novo lançamento</Link></Button></div>
            ) : <div className="divide-y">{data.finances.slice(0, 5).map((entry) => <div key={entry.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3"><div className="min-w-0"><p className="truncate font-semibold">{entry.description}</p><p className="text-xs text-muted-foreground">{formatDate(entry.entry_date)} · {entry.category}</p></div><p className={entry.entry_type === "income" ? "font-bold text-secondary-foreground" : "font-bold text-primary"}>{entry.entry_type === "income" ? "+" : "−"}{formatMoney(entry.amount)}</p></div>)}</div>}
          </PanelSection>
        </div>
        <div className="space-y-6">
          <PanelSection title="Meta principal" description="Dinheiro guardado em caixa, não faturamento ou lucro.">
            {goal ? <><div className="flex items-end justify-between gap-3"><div><p className="text-sm text-muted-foreground">{goal.description}</p><p className="mt-2 font-display text-2xl font-extrabold">{formatMoney(goal.current_amount)}</p></div><p className="text-sm font-semibold">de {formatMoney(goal.target_amount)}</p></div>{progress === null ? <div className="mt-4 rounded-2xl bg-warning p-4 text-sm text-warning-foreground">Confirme o significado e a moeda para acompanhar o progresso.</div> : <><Progress value={progress} className="mt-5 h-3" /><p className="mt-2 text-xs text-muted-foreground">{progress.toFixed(1)}% guardado · até {formatDate(goal.target_date)}</p></>}<Button asChild variant="outline" className="mt-5 w-full"><Link to="/painel/metas">Abrir meta</Link></Button></> : <><p className="text-sm text-muted-foreground">Sua meta de R$ 100.000 em caixa até dezembro de 2027 está pronta para cadastrar.</p><Button asChild className="mt-5 w-full"><Link to="/painel/metas">Cadastrar meta</Link></Button></>}
          </PanelSection>
          <PanelSection title="Materiais" description="Quantidades disponíveis registradas por você.">
            <div className="grid grid-cols-2 gap-3"><div className="rounded-2xl bg-secondary p-4"><Boxes className="mb-3 size-5" /><p className="text-2xl font-extrabold">{filament.toLocaleString("pt-BR")} g</p><p className="text-xs text-secondary-foreground">de filamento</p></div><div className="rounded-2xl bg-muted p-4"><PackageOpen className="mb-3 size-5" /><p className="text-2xl font-extrabold">{components.toLocaleString("pt-BR")}</p><p className="text-xs text-muted-foreground">componentes</p></div></div>
            <div className="mt-4 flex items-center justify-between text-sm"><span className={lowStock.length > 0 ? "font-semibold text-primary" : "text-muted-foreground"}>{lowStock.length} {lowStock.length === 1 ? "item com estoque baixo" : "itens com estoque baixo"}</span><Button asChild variant="ghost" size="sm"><Link to="/painel/estoque">Abrir</Link></Button></div>
          </PanelSection>
        </div>
      </div>
    </>
  );
}
