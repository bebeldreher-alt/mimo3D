import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/loja")({
  head: () => ({
    meta: [
      { title: "Loja pública — Ateliê 3D" },
      { name: "description", content: "Vitrine pública de produtos personalizados impressos em 3D." },
    ],
  }),
  component: StorefrontPage,
});

function StorefrontPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-10">
      <div className="w-full max-w-2xl rounded-3xl border bg-card p-7 text-center card-shadow sm:p-10">
        <Brand className="justify-center" />
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-primary">site público</p>
        <h1 className="mt-3 text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">
          Vitrine em preparação
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          O catálogo público será publicado aqui. Enquanto isso, o painel privado permanece separado.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link to="/painel">
            Acessar painel da vendedora <ArrowRight />
          </Link>
        </Button>
      </div>
    </main>
  );
}
