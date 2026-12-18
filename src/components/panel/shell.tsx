import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, WalletCards, PackageOpen, Boxes, ClipboardList, UsersRound, Target, Store, Settings, Menu, X, ExternalLink, LogOut, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { usePanelData } from "./common";

const navigation = [
  { to: "/painel", label: "Visão geral", icon: LayoutDashboard, end: true },
  { to: "/painel/financas", label: "Finanças", icon: WalletCards },
  { to: "/painel/produtos", label: "Produtos e kits", icon: PackageOpen },
  { to: "/painel/estoque", label: "Estoque e materiais", icon: Boxes },
  { to: "/painel/pedidos", label: "Pedidos", icon: ClipboardList },
  { to: "/painel/clientes", label: "Clientes / CRM", icon: UsersRound },
  { to: "/painel/metas", label: "Metas", icon: Target },
  { to: "/painel/site", label: "Site público / Prévia", icon: Store },
  { to: "/painel/configuracoes", label: "Configurações", icon: Settings },
] as const;

export function PanelShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { profile, requests } = usePanelData();
  const newRequests = requests.filter((request) => request.status === "new").length;

  async function signOut() {
    await supabase.auth.signOut();
    await navigate({ to: "/entrar" });
  }

  const nav = (
    <>
      <div className="px-5 pb-6 pt-5"><Brand to="/painel" /></div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5" aria-label="Menu do painel">
        {navigation.map((item) => (
          <Link key={item.to} to={item.to} activeOptions={{ exact: "end" in item && item.end }} activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }} onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-sidebar-foreground transition-colors hover:bg-sidebar-accent/70">
            <item.icon className="size-4 shrink-0" strokeWidth={1.8} /><span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.to === "/painel/pedidos" && newRequests > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">{newRequests}</span>}
          </Link>
        ))}
      </nav>
      <div className="border-t p-4">
        <Button asChild variant="outline" className="w-full justify-between bg-card"><Link to="/loja" target="_blank">Abrir site público <ExternalLink /></Link></Button>
        <button onClick={signOut} className="mt-2 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted-foreground hover:bg-muted"><LogOut className="size-4" />Sair do painel</button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r bg-sidebar lg:flex">{nav}</aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><button className="absolute inset-0 bg-foreground/30" onClick={() => setOpen(false)} aria-label="Fechar menu" /><aside className="relative flex h-full w-[86%] max-w-[320px] flex-col bg-sidebar shadow-xl">{nav}</aside></div>}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu /></Button>
          <Brand compact to="/painel" />
          <span className="min-w-0 flex-1 truncate text-sm font-bold">Painel da vendedora</span>
          <Button asChild variant="ghost" size="icon" aria-label="Abrir site público"><Link to="/loja"><Store /></Link></Button>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 pb-16 sm:p-6 lg:p-8 xl:p-10">
          <div className="mb-6 hidden items-center justify-end gap-2 text-sm text-muted-foreground lg:flex">
            <span>{profile?.display_name || "Vendedora"}</span><ChevronRight className="size-3" /><span className="font-semibold text-foreground">Área privada</span>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
