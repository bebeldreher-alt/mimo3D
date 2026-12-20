import { useState, type SyntheticEvent } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AreaField, FormError, NumberField, TextField } from "@/components/form-fields";
import { formatMoney } from "@/lib/business";
import { initialKits, type InitialKit, type KitCollection } from "@/lib/initial-kits";

const KIT_EDIT_STORAGE_KEY = "mimo3d-kit-edits-v1";
const KIT_REVIEW_STORAGE_KEY = "mimo3d-kit-review-v1";

type EditableKit = Omit<InitialKit, "imageUrl"> & {
  imageUrl: string;
  returnValue: string;
  costValue: string;
};

type ReviewSuggestion = {
  id: string;
  currentName: string;
  suggestedName: string;
  suggestedDescription: string;
};

const reviewSuggestions: ReviewSuggestion[] = [
  {
    id: "volta-as-aulas",
    currentName: "Volta às Aulas",
    suggestedName: "Kit Volta às Aulas — Identificação Escolar",
    suggestedDescription:
      "Uma proposta de identificação personalizada para acompanhar a rotina escolar. A composição, as quantidades e as opções de personalização serão confirmadas antes de publicar.",
  },
  {
    id: "etiquetas",
    currentName: "Etiquetas",
    suggestedName: "Kit Identificadores Escolares — Trio Personalizado",
    suggestedDescription:
      "Três modelos diferentes de identificador com o mesmo nome, conforme a ideia registrada. Os formatos e as peças incluídas serão confirmados antes de publicar.",
  },
  {
    id: "lapis-identificados",
    currentName: "Lápis Identificados",
    suggestedName: "Kit Lápis Identificados — Nome Personalizado",
    suggestedDescription:
      "Identificadores personalizados pensados para lápis. A quantidade, o formato, o encaixe e a faixa etária ainda precisam ser confirmados.",
  },
  {
    id: "rotina",
    currentName: "Rotina",
    suggestedName: "Kit Rotina PET — Organização do Dia a Dia",
    suggestedDescription:
      "Uma proposta para organizar a rotina de refeição do pet e manter itens de passeio acessíveis. A composição final será revisada com as fotos e as peças.",
  },
  {
    id: "passeio-completo",
    currentName: "Passeio Completo",
    suggestedName: "Kit Passeio PET — Organização para Passeio",
    suggestedDescription:
      "Uma proposta de organização para a saída com o pet. As peças incluídas e o modo de uso serão descritos depois da conferência do protótipo.",
  },
];

function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.onerror = null;
  event.currentTarget.style.display = "none";
}

function readKitEdits(): EditableKit[] {
  const fallback = initialKits.map((kit) => ({
    ...kit,
    imageUrl: kit.imageUrl ?? "",
    returnValue: "",
    costValue: "",
  }));
  if (typeof window === "undefined") return fallback;
  try {
    const saved = JSON.parse(localStorage.getItem(KIT_EDIT_STORAGE_KEY) ?? "[]") as Array<
      Partial<EditableKit>
    >;
    return fallback.map((kit) => {
      const edit = saved.find((item) => item.id === kit.id);
      return edit
        ? {
            ...kit,
            name: typeof edit.name === "string" ? edit.name : kit.name,
            imageUrl: typeof edit.imageUrl === "string" ? edit.imageUrl : kit.imageUrl,
            description: typeof edit.description === "string" ? edit.description : kit.description,
            returnValue: typeof edit.returnValue === "string" ? edit.returnValue : kit.returnValue,
            costValue: typeof edit.costValue === "string" ? edit.costValue : kit.costValue,
          }
        : kit;
    });
  } catch {
    return fallback;
  }
}

function persistKitEdits(kits: EditableKit[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KIT_EDIT_STORAGE_KEY, JSON.stringify(kits));
}

function CollectionTabs({
  collection,
  onChange,
}: {
  collection: KitCollection;
  onChange: (collection: KitCollection) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar coleção">
      {(["PETS", "VOLTA ÀS AULAS"] as const).map((item) => (
        <Button
          key={item}
          type="button"
          size="sm"
          variant={collection === item ? "default" : "outline"}
          role="tab"
          aria-selected={collection === item}
          onClick={() => onChange(item)}
        >
          {item}
        </Button>
      ))}
    </div>
  );
}

export function KitPreviewGrid() {
  const [collection, setCollection] = useState<KitCollection>("PETS");
  const kits = initialKits.filter((kit) => kit.collection === collection);

  return (
    <>
      <div className="mt-8">
        <CollectionTabs collection={collection} onChange={setCollection} />
      </div>
      <section
        className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        aria-label={`Kits da coleção ${collection}`}
      >
        {kits.map((kit) => (
          <article key={kit.id} className="overflow-hidden rounded-3xl border bg-card card-shadow">
            <div className="aspect-[4/3] overflow-hidden bg-muted">
              <img
                src={kit.imageUrl ?? undefined}
                alt={kit.name}
                className="size-full object-cover"
                loading="lazy"
                onError={handleImageError}
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                {kit.collection}
              </p>
              <h2 className="mt-2 text-lg font-extrabold">{kit.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {kit.description}
              </p>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

export function KitReturnsCostsTable() {
  const [collection, setCollection] = useState<KitCollection>("PETS");
  const [kits, setKits] = useState<EditableKit[]>(readKitEdits);
  const [draft, setDraft] = useState<EditableKit | null>(null);
  const [error, setError] = useState<string>();
  const filtered = kits.filter((kit) => kit.collection === collection);

  function edit(kit: EditableKit) {
    setDraft({ ...kit });
    setError(undefined);
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    if (!draft.name.trim() || !draft.imageUrl.trim()) {
      setError("Preencha o nome e o caminho da imagem.");
      return;
    }
    const next = kits.map((kit) => (kit.id === draft.id ? draft : kit));
    setKits(next);
    persistKitEdits(next);
    setDraft(null);
    setError(undefined);
  }

  return (
    <>
      <div className="mb-5">
        <CollectionTabs collection={collection} onChange={setCollection} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="pb-3 font-semibold">Kit</th>
              <th className="pb-3 font-semibold">Retorno</th>
              <th className="pb-3 font-semibold">Custos</th>
              <th className="pb-3 font-semibold">Imagem</th>
              <th className="pb-3 text-right font-semibold">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((kit) => (
              <tr key={kit.id}>
                <td className="py-3 pr-4">
                  <p className="font-semibold">{kit.name}</p>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                    {kit.description}
                  </p>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {kit.returnValue ? formatMoney(Number(kit.returnValue)) : "Dados incompletos"}
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {kit.costValue ? formatMoney(Number(kit.costValue)) : "Dados incompletos"}
                </td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={kit.imageUrl}
                      alt=""
                      className="size-10 rounded-lg object-cover"
                      loading="lazy"
                      onError={handleImageError}
                    />
                    <code className="text-xs text-muted-foreground">{kit.imageUrl}</code>
                  </div>
                </td>
                <td className="py-3 text-right">
                  <Button type="button" variant="outline" size="sm" onClick={() => edit(kit)}>
                    <Pencil />
                    Editar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={draft !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDraft(null);
            setError(undefined);
          }
        }}
      >
        {draft && (
          <DialogContent className="max-h-[92vh] max-w-xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar kit</DialogTitle>
              <DialogDescription>
                Atualize os dados desta prévia. Os valores ficam somente nesta sessão.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={save} className="space-y-4">
              <TextField
                label="Nome"
                required
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
              <AreaField
                label="Descrição / composição"
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              />
              <TextField
                label="Caminho da imagem"
                required
                value={draft.imageUrl}
                onChange={(event) => setDraft({ ...draft, imageUrl: event.target.value })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField
                  label="Retorno (R$)"
                  value={draft.returnValue}
                  onChange={(event) => setDraft({ ...draft, returnValue: event.target.value })}
                />
                <NumberField
                  label="Custos (R$)"
                  value={draft.costValue}
                  onChange={(event) => setDraft({ ...draft, costValue: event.target.value })}
                />
              </div>
              <FormError message={error ?? ""} />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDraft(null);
                    setError(undefined);
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

export function KitReviewPanel() {
  const [statuses, setStatuses] = useState<Record<string, "accepted" | "rejected">>(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(localStorage.getItem(KIT_REVIEW_STORAGE_KEY) ?? "{}");
    } catch {
      return {};
    }
  });
  const [editing, setEditing] = useState<ReviewSuggestion | null>(null);

  function saveStatus(id: string, status: "accepted" | "rejected") {
    const next = { ...statuses, [id]: status };
    setStatuses(next);
    localStorage.setItem(KIT_REVIEW_STORAGE_KEY, JSON.stringify(next));
  }

  function accept(item: ReviewSuggestion) {
    const next = readKitEdits().map((kit) =>
      kit.id === item.id
        ? { ...kit, name: item.suggestedName, description: item.suggestedDescription }
        : kit,
    );
    persistKitEdits(next);
    saveStatus(item.id, "accepted");
  }

  function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const next = readKitEdits().map((kit) =>
      kit.id === editing.id
        ? {
            ...kit,
            name: editing.suggestedName,
            description: editing.suggestedDescription,
          }
        : kit,
    );
    persistKitEdits(next);
    saveStatus(editing.id, "accepted");
    setEditing(null);
  }

  return (
    <div className="space-y-4">
      {reviewSuggestions.map((item) => (
        <article key={item.id} className="rounded-2xl border p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase text-muted-foreground">Nome atual</p>
              <p className="mt-2 font-bold">{item.currentName}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-primary">Sugestão aprovada</p>
              <p className="mt-2 font-bold">{item.suggestedName}</p>
              <p className="mt-2 text-sm text-muted-foreground">{item.suggestedDescription}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => accept(item)}>
              Aceitar
            </Button>
            <Button size="sm" variant="outline" onClick={() => setEditing(item)}>
              Editar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => saveStatus(item.id, "rejected")}>
              Rejeitar
            </Button>
            {statuses[item.id] && (
              <span className="ml-auto text-xs font-semibold text-muted-foreground">
                {statuses[item.id] === "accepted" ? "Aceito" : "Rejeitado"}
              </span>
            )}
          </div>
        </article>
      ))}
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        {editing && (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar sugestão</DialogTitle>
            </DialogHeader>
            <form onSubmit={saveEdit} className="space-y-4">
              <TextField
                label="Título"
                value={editing.suggestedName}
                onChange={(event) => setEditing({ ...editing, suggestedName: event.target.value })}
              />
              <AreaField
                label="Descrição"
                value={editing.suggestedDescription}
                onChange={(event) =>
                  setEditing({ ...editing, suggestedDescription: event.target.value })
                }
              />
              <Button type="submit">Salvar edição</Button>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
