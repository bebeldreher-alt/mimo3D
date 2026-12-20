import { useEffect, useState, type ChangeEvent } from "react";
import { ImagePlus, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/form-fields";
import { initialKits } from "@/lib/initial-kits";
import { PanelSection } from "./common";

type Reference = { id: string; name: string; path: string; dataUrl?: string; kitIds: string[] };
const KEY = "mimo3d-reference-library-v1";

function read(): Reference[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Reference[];
  } catch {
    return [];
  }
}

export function ReferenceLibrary() {
  const [references, setReferences] = useState<Reference[]>([]);
  const [path, setPath] = useState("/referencias/");
  const [name, setName] = useState("");
  useEffect(() => setReferences(read()), []);
  function persist(next: Reference[]) {
    setReferences(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }
  function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const next = [
        ...references,
        {
          id: crypto.randomUUID(),
          name: name || file.name,
          path: path + file.name,
          dataUrl: String(reader.result),
          kitIds: [],
        },
      ];
      persist(next);
      setName("");
    };
    reader.readAsDataURL(file);
  }
  function associate(id: string, kitId: string, checked: boolean) {
    persist(
      references.map((item) =>
        item.id === id
          ? {
              ...item,
              kitIds: checked
                ? [...new Set([...item.kitIds, kitId])]
                : item.kitIds.filter((value) => value !== kitId),
            }
          : item,
      ),
    );
  }
  return (
    <PanelSection
      title="Biblioteca de Referências Visuais"
      description="Fotos ficam privadas aqui até serem aprovadas. Vincule cada foto a um ou mais kits rascunho."
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <TextField
          label="Nome da referência"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          label="Caminho público sugerido"
          value={path}
          onChange={(event) => setPath(event.target.value)}
        />
        <label className="mt-[22px]">
          <Button asChild>
            <span>
              <ImagePlus />
              Enviar foto
            </span>
          </Button>
          <input className="sr-only" type="file" accept="image/*" onChange={upload} />
        </label>
      </div>
      {references.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-muted p-6 text-center text-sm text-muted-foreground">
          Nenhuma referência enviada. Os slots ficam vazios até você subir uma foto.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {references.map((reference) => (
            <article key={reference.id} className="rounded-2xl border p-4">
              <div className="flex gap-3">
                {reference.dataUrl && (
                  <img src={reference.dataUrl} alt="" className="size-20 rounded-xl object-cover" />
                )}
                <div>
                  <p className="font-bold">{reference.name}</p>
                  <p className="mt-1 break-all text-xs text-muted-foreground">{reference.path}</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {initialKits.map((kit) => (
                  <label key={kit.id} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={reference.kitIds.includes(kit.id)}
                      onCheckedChange={(checked) =>
                        associate(reference.id, kit.id, checked === true)
                      }
                    />
                    <span>{kit.name}</span>
                  </label>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <Link2 className="size-4" />
        As fotos não são exibidas na loja pública sem aprovação.
      </p>
    </PanelSection>
  );
}
