import { Calculator, Cpu, Store } from "lucide-react";
import { formatMoney } from "@/lib/business";
import { PageHeader, PanelSection } from "./common";

const scenarios = [
  {
    orders: 5,
    sales: 474.5,
    contribution: 308.01,
    afterDas: 225.96,
    payback: "15–16 meses",
  },
  {
    orders: 15,
    sales: 1423.5,
    contribution: 924.02,
    afterDas: 841.97,
    payback: "4–5 meses",
  },
  {
    orders: 30,
    sales: 2847,
    contribution: 1848.04,
    afterDas: 1765.99,
    payback: "2 meses",
  },
] as const;

export function SimulationsPage() {
  return (
    <>
      <PageHeader
        eyebrow="simulações"
        title="Cenários provisórios"
        description="Estimativas separadas das metas. Não lançam caixa, estoque ou vendas."
      />
      <div className="mb-6 rounded-2xl border border-[#E8C45A]/70 bg-[#E8C45A]/15 p-4 text-sm">
        <strong>Estimativa — não validada.</strong> Confira preços, estoque e frete antes de usar
        qualquer número.
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <PanelSection title="Investimento inicial">
          <div className="flex items-start gap-3">
            <Cpu className="mt-1 size-5 text-primary" />
            <div>
              <p className="font-bold">Bambu Lab A1 sem AMS Lite</p>
              <p className="mt-1 text-sm text-muted-foreground">
                256×256×256 mm · R$ 2.769,99 Pix na Terabyte em 18/12/2026
              </p>
              <p className="mt-3 text-sm">
                Total inicial sem PETG: <strong>R$ 3.210,89–3.555,79</strong>
              </p>
              <p className="mt-1 text-sm">
                Total inicial com PETG: <strong>R$ 3.300,79–3.645,69</strong>
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Conferir estoque e frete. Comparar com Ender-3 V3 SE e A1 Mini.
              </p>
            </div>
          </div>
        </PanelSection>
        <PanelSection title="Custos recorrentes">
          <div className="flex items-start gap-3">
            <Store className="mt-1 size-5 text-primary" />
            <div className="space-y-2 text-sm">
              <p>
                MEI/DAS 2026: <strong>R$ 82,05/mês</strong>
              </p>
              <p>
                Lovable: <strong>Free / Pro US$ 25/mês</strong> + USD/BRL editável
              </p>
              <p>
                Domínio .br: <strong>R$ 40/ano</strong>
              </p>
              <p>Nuvemshop: comparar Essencial (R$ 79/mês ou R$ 806/ano)</p>
            </div>
          </div>
        </PanelSection>
      </div>

      <div className="mt-6">
        <PanelSection title="Pedidos por mês — Nuvemshop Começo">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="pb-3">Pedidos</th>
                  <th className="pb-3">Vendas</th>
                  <th className="pb-3">Contribuição Começo</th>
                  <th className="pb-3">Após DAS</th>
                  <th className="pb-3">Payback</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {scenarios.map((scenario) => (
                  <tr key={scenario.orders}>
                    <td className="py-3 font-bold">{scenario.orders}</td>
                    <td className="py-3">{formatMoney(scenario.sales)}</td>
                    <td className="py-3">{formatMoney(scenario.contribution)}</td>
                    <td className="py-3">{formatMoney(scenario.afterDas)}</td>
                    <td className="py-3">{scenario.payback}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
            <Calculator className="mt-0.5 size-4 shrink-0" />
            Cenário provisório usando as contribuições fornecidas. Para Essencial, somar domínio,
            mensalidade e anúncios opcionais de R$ 150; mostrar “Não recupera neste cenário” se o
            resultado for menor ou igual a zero.
          </p>
        </PanelSection>
      </div>

      <div className="mt-6">
        <PanelSection title="Referências de canais">
          <div className="grid gap-4 text-sm md:grid-cols-3">
            <div className="rounded-2xl bg-muted p-4">
              <p className="font-bold">Nuvemshop Começo</p>
              <p className="mt-2 text-muted-foreground">
                Plataforma 0%. Nuvem Pago cartão 30d 4,69% + R$ 0,35. Pix 0,99%.
              </p>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <p className="font-bold">Nuvemshop Essencial</p>
              <p className="mt-2 text-muted-foreground">
                R$ 79/mês ou R$ 806/ano. Cartão 30d 4,19% + R$ 0,35.
              </p>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <p className="font-bold">Shopee CNPJ 2026</p>
              <p className="mt-2 text-muted-foreground">
                Até R$ 79,99: 20% + R$ 4,50. R$ 80–99,99: 14% + R$ 16. R$ 100–199,99: 14% + R$ 20.
                R$ 200+: 14% + R$ 26.
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Mercado Livre: Clássico 10–14%, Premium 15–19%, a confirmar no simulador. Não copiar
            taxas da Shopee para Mercado Livre.
          </p>
        </PanelSection>
      </div>
    </>
  );
}

export function CostReferences() {
  return (
    <PanelSection
      title="Referências de custo pós-fatiamento"
      description="Somente estimativas. Nenhum valor é lançado no caixa, estoque ou venda."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-muted p-4 text-sm">
          <p className="font-bold">Filamento de referência</p>
          <p className="mt-2 text-muted-foreground">
            PLA 1 kg: R$ 78,90 Pix · PETG 1 kg: R$ 69,90 Pix
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Converter o preço por quilograma em preço por grama antes do cálculo.
          </p>
        </div>
        <div className="rounded-2xl bg-muted p-4 text-sm">
          <p className="font-bold">Mão de obra</p>
          <p className="mt-2 text-muted-foreground">
            R$ 20/h · 5–20 min de acabamento por pedido
          </p>
        </div>
      </div>
      <div className="mt-4 rounded-2xl border p-4 text-sm">
        <p className="font-bold">Fórmula provisória</p>
        <p className="mt-2 font-mono text-xs leading-relaxed">
          filamento usado × preço por grama + energia + ferragens + embalagem + mão de obra +
          perdas
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          Depois, ajustar para taxas de marketplace e parcelamento. Confirmar no fatiador antes de
          tratar o custo como medido.
        </p>
      </div>
    </PanelSection>
  );
}
