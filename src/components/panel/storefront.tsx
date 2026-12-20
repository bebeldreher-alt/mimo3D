import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { ExternalLink, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FormError, TextField, AreaField } from "@/components/form-fields";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { localPanelActions } from "@/lib/local-panel";
import { PageHeader, PanelSection, usePanelData } from "./common";

export function StorefrontPage() {
  const data = usePanelData();
  const storefront = data.storefront;
  const [form, setForm] = useState({
    brandName: storefront?.brand_name ?? "mimo3D",
    storeStatus: storefront?.store_status ?? "draft",
    tagline: storefront?.tagline ?? "",
    introText: storefront?.intro_text ?? "",
    productionTimeText: storefront?.production_time_text ?? "",
    shippingText: storefront?.shipping_text ?? "",
    careText: storefront?.care_text ?? "",
    exchangePolicyText: storefront?.exchange_policy_text ?? "",
    privacyPolicyText: storefront?.privacy_policy_text ?? "",
  });
  const [error, setError] = useState<string>();
  const save = useMutation({
    mutationFn: localPanelActions.saveStorefront,
    onSuccess: () => toast.success("Configuração da loja salva."),
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.brandName.trim()) {
      setError("Informe o nome da marca.");
      return;
    }
    save.mutate({ data: form });
  }
  return (
    <>
      <PageHeader
        eyebrow="site público"
        title="Prévia e visibilidade"
        description="Nenhum item é publicado automaticamente. A loja pública permanece vazia enquanto todos os produtos estiverem em rascunho."
        action={
          <Button asChild variant="outline">
            <a href="/loja" target="_blank" rel="noreferrer">
              <ExternalLink />
              Pré-visualizar como cliente
            </a>
          </Button>
        }
      />
      <PanelSection title="Estado da loja">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold">
              {form.storeStatus === "published" ? "Publicada" : "Rascunho"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              A loja pública só mostra itens aprovados e selecionados.
            </p>
          </div>
          <Store className="size-8 text-muted-foreground" />
        </div>
      </PanelSection>
      <form onSubmit={submit} className="mt-6 space-y-6">
        <PanelSection title="Conteúdo">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Nome da marca"
              required
              value={form.brandName}
              onChange={(event) => setForm({ ...form, brandName: event.target.value })}
            />
            <Field label="Visibilidade">
              <Select
                value={form.storeStatus}
                onValueChange={(storeStatus) => setForm({ ...form, storeStatus })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Rascunho</SelectItem>
                  <SelectItem value="published">Publicada</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <TextField
              label="Tagline"
              value={form.tagline}
              onChange={(event) => setForm({ ...form, tagline: event.target.value })}
            />
            <TextField
              label="Prazo de produção"
              value={form.productionTimeText}
              onChange={(event) => setForm({ ...form, productionTimeText: event.target.value })}
            />
            <TextField
              label="Envio"
              value={form.shippingText}
              onChange={(event) => setForm({ ...form, shippingText: event.target.value })}
            />
            <AreaField
              label="Introdução"
              value={form.introText}
              onChange={(event) => setForm({ ...form, introText: event.target.value })}
            />
            <AreaField
              label="Cuidados"
              value={form.careText}
              onChange={(event) => setForm({ ...form, careText: event.target.value })}
            />
            <AreaField
              label="Trocas"
              value={form.exchangePolicyText}
              onChange={(event) => setForm({ ...form, exchangePolicyText: event.target.value })}
            />
            <AreaField
              label="Privacidade"
              value={form.privacyPolicyText}
              onChange={(event) => setForm({ ...form, privacyPolicyText: event.target.value })}
            />
          </div>
        </PanelSection>
        <FormError message={error} />
        <div className="flex justify-end">
          <Button type="submit" disabled={save.isPending}>
            Salvar configuração
          </Button>
        </div>
      </form>
    </>
  );
}
