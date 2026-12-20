import { useMemo, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Plus, Search, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { AreaField, Field, FormError, TextField } from "@/components/form-fields";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { localPanelActions } from "@/lib/local-panel";
import type { Client } from "@/lib/business";
import { PageHeader, PanelSection, usePanelData } from "./common";

const blank = {
  id: "",
  name: "",
  contact: "",
  origin: "",
  notes: "",
  nextAction: "",
  status: "lead",
  consent: false,
  newsletterConsent: false,
};

type LocalClient = Client & {
  status?: string;
  next_action?: string;
  consent?: boolean;
  newsletter_consent?: boolean;
};

export function ClientsPage() {
  const data = usePanelData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [search, setSearch] = useState("");
  const [newsletterOnly, setNewsletterOnly] = useState(false);
  const [error, setError] = useState<string>();
  const save = useMutation({
    mutationFn: localPanelActions.saveClient,
    onSuccess: () => {
      setOpen(false);
      toast.success("Cliente ou lead salvo.");
    },
    onError: () => setError("Não foi possível salvar."),
  });
  const filtered = useMemo(
    () =>
      data.clients.filter((client) => {
        const localClient = client as LocalClient;
        const matchesSearch = `${client.name} ${client.contact ?? ""}`
          .toLowerCase()
          .includes(search.toLowerCase());
        return matchesSearch && (!newsletterOnly || Boolean(localClient.newsletter_consent));
      }),
    [data.clients, search, newsletterOnly],
  );
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Informe o nome.");
      return;
    }
    save.mutate({ data: { ...form, id: form.id || undefined } });
  }
  return (
    <>
      <PageHeader
        eyebrow="crm"
        title="Clientes e leads"
        description="Histórico, próxima ação e consentimento LGPD separados dos dados escolares."
        action={
          <Button
            onClick={() => {
              setForm(blank);
              setError(undefined);
              setOpen(true);
            }}
          >
            <Plus />
            Novo cliente
          </Button>
        }
      />
      <PanelSection
        title="Carteira"
        description={`${filtered.length} registros encontrados`}
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <input
                className="min-h-10 rounded-xl border bg-background pl-9 pr-3 text-sm"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar nome ou contato"
              />
            </div>
            <Button
              variant={newsletterOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setNewsletterOnly((value) => !value)}
            >
              Novidades por e-mail
            </Button>
          </div>
        }
      >
        {filtered.length === 0 ? (
          <div className="py-10 text-center">
            <UsersRound className="mx-auto mb-3 size-8 text-muted-foreground" />
            <p className="font-semibold">Nenhum cliente cadastrado</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Cadastre leads e clientes reais; nenhum dado fictício é criado.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((client) => {
              const localClient = client as LocalClient;
              return (
                <article key={client.id} className="rounded-2xl border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-bold">{client.name}</h2>
                    <span className="rounded-full bg-muted px-2 py-1 text-xs">
                      {localClient.status ?? "lead"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {client.contact ?? "Contato não informado"}
                  </p>
                  <p className="mt-2 text-sm">
                    {localClient.next_action ?? "Nenhuma próxima ação definida"}
                  </p>
                  {localClient.newsletter_consent && (
                    <span className="mt-3 inline-flex rounded-full bg-secondary px-2 py-1 text-xs font-bold">
                      Inscrito em novidades
                    </span>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      setForm({
                        id: client.id,
                        name: client.name,
                        contact: client.contact ?? "",
                        origin: client.origin ?? "",
                        notes: client.notes ?? "",
                        nextAction: localClient.next_action ?? "",
                        status: localClient.status ?? "lead",
                        consent: Boolean(localClient.consent),
                        newsletterConsent: Boolean(localClient.newsletter_consent),
                      });
                      setOpen(true);
                    }}
                  >
                    Editar
                  </Button>
                </article>
              );
            })}
          </div>
        )}
      </PanelSection>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar cliente" : "Novo cliente"}</DialogTitle>
            <DialogDescription>
              Use apenas dados necessários e registre o consentimento quando houver.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <TextField
              label="Nome"
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <TextField
              label="Contato"
              value={form.contact}
              onChange={(event) => setForm({ ...form, contact: event.target.value })}
            />
            <TextField
              label="Origem"
              value={form.origin}
              onChange={(event) => setForm({ ...form, origin: event.target.value })}
            />
            <Field label="Status">
              <Select value={form.status} onValueChange={(status) => setForm({ ...form, status })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lead">Lead</SelectItem>
                  <SelectItem value="contacted">Em atendimento</SelectItem>
                  <SelectItem value="customer">Cliente</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <TextField
              label="Próxima ação"
              value={form.nextAction}
              onChange={(event) => setForm({ ...form, nextAction: event.target.value })}
            />
            <AreaField
              label="Notas"
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
            />
            <div className="flex items-center gap-2">
              <Checkbox
                id="consent"
                checked={form.consent}
                onCheckedChange={(checked) => setForm({ ...form, consent: checked === true })}
              />
              <label htmlFor="consent" className="text-sm">
                Consentimento LGPD registrado
              </label>
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id="newsletter-consent"
                checked={form.newsletterConsent}
                onCheckedChange={(checked) =>
                  setForm({ ...form, newsletterConsent: checked === true })
                }
              />
              <label htmlFor="newsletter-consent" className="text-sm">
                Inscrito para novidades, lançamentos e promoções por e-mail
              </label>
            </div>
            <FormError message={error} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={save.isPending}>
                Salvar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
