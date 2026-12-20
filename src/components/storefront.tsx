import { useMemo, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Boxes,
  Clock,
  GraduationCap,
  Home,
  Mail,
  Minus,
  PackageOpen,
  PawPrint,
  Plus,
  Search,
  ShoppingCart,
  UserRound,
  X,
  ZoomIn,
} from "lucide-react";
import { toast } from "sonner";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatMoney } from "@/lib/business";
import { estimateCep, formatCep, type CepEstimate } from "@/lib/cep";
import { initialKits, type InitialKit } from "@/lib/initial-kits";
import { initialProducts, type InitialProduct } from "@/lib/initial-products";
import { localPanelActions } from "@/lib/local-panel";

type CatalogItem = InitialKit | InitialProduct;
type CollectionFilter = "all" | "pet" | "school";
type CatalogTag = "kits" | "avulsos";
type Customer = {
  name: string;
  email: string;
  whatsapp: string;
  cep: string;
  address: string;
  newsletterConsent: boolean;
};
type CartItem = {
  id: string;
  itemId: string;
  name: string;
  collection: CatalogItem["collection"];
  price: number;
  lineTotal: number;
  quantity: number;
  firstName: string;
  color: string;
  notes: string;
  model: string;
  photo: string;
};

const COLORS = [
  { name: "Azul Pastel", value: "#A9C9FF" },
  { name: "Rosa Pastel", value: "#F4B6C2" },
  { name: "Amarelo Sol", value: "#F8D66D" },
  { name: "Verde Menta / Oliva", value: "#A7C7A3" },
  { name: "Terracota", value: "#C97A63" },
  { name: "Lilás / Roxo Pastel", value: "#C7A6D8" },
];
const CUSTOMER_KEY = "mimo3d-customer-v1";
const CART_KEY = "mimo3d-cart-v1";

function readCustomer(): Customer | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = JSON.parse(
      localStorage.getItem(CUSTOMER_KEY) ?? "null",
    ) as Partial<Customer> | null;
    if (!stored) return null;
    return {
      name: stored.name ?? "",
      email: stored.email ?? "",
      whatsapp: stored.whatsapp ?? "",
      cep: stored.cep ?? "",
      address: stored.address ?? "",
      newsletterConsent: stored.newsletterConsent ?? false,
    };
  } catch {
    return null;
  }
}

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as CartItem[];
    return stored.map((item) => ({
      ...item,
      lineTotal: item.lineTotal ?? item.price * item.quantity,
      photo: item.photo ?? "",
    }));
  } catch {
    return [];
  }
}

function persistCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function Storefront({
  view = "home",
  collection = "all",
  tag,
}: {
  view?: "home" | "products" | "contact";
  collection?: CollectionFilter;
  tag?: CatalogTag;
}) {
  const catalog = useMemo(
    () =>
      [...initialProducts, ...initialKits].filter(
        (item) => item.status === "published" && item.imageUrl !== null,
      ),
    [],
  );
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [color, setColor] = useState(COLORS[0]!.name);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [packageQuantity, setPackageQuantity] = useState(10);
  const [keychainModel, setKeychainModel] = useState("");
  const [cart, setCart] = useState<CartItem[]>(readCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(readCustomer);
  const [customerForm, setCustomerForm] = useState<Customer>(
    customer ?? {
      name: "",
      email: "",
      whatsapp: "",
      cep: "",
      address: "",
      newsletterConsent: false,
    },
  );
  const [topCep, setTopCep] = useState("");
  const [topCepEstimate, setTopCepEstimate] = useState<CepEstimate>();
  const [productCep, setProductCep] = useState("");
  const [productCepEstimate, setProductCepEstimate] = useState<CepEstimate>();

  const filtered = catalog.filter((item) => {
    const collectionMatch =
      collection === "all" ||
      (collection === "pet" && item.collection === "PETS") ||
      (collection === "school" && item.collection === "VOLTA ÀS AULAS");
    const tagMatch =
      !tag ||
      (tag === "kits" && item.tags.some((itemTag) => itemTag.toLowerCase() === "kits")) ||
      (tag === "avulsos" && item.tags.some((itemTag) => itemTag.toLowerCase() === "avulsos"));
    const query = search.trim().toLowerCase();
    const searchMatch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.tags.some((tag) => tag.toLowerCase().includes(query));
    return collectionMatch && tagMatch && searchMatch;
  });
  const cartSubtotal = cart.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryCep = topCepEstimate?.valid ? topCep : customer?.cep;
  const shipping = deliveryCep ? 22.9 : null;
  const deliveryEstimate = topCepEstimate?.valid
    ? topCepEstimate
    : customer?.cep
      ? estimateCep(customer.cep)
      : undefined;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function openItem(item: CatalogItem) {
    setSelected(item);
    setActiveImage(0);
    setFirstName("");
    setColor(COLORS[0]!.name);
    setNotes("");
    setQuantity(1);
    setPackageQuantity(10);
    setKeychainModel(
      "keychainOptions" in item && item.keychainOptions ? item.keychainOptions[0]!.id : "",
    );
    setProductCep(customer?.cep ?? "");
    setProductCepEstimate(customer?.cep ? estimateCep(customer.cep) : undefined);
  }

  function addToCart() {
    const personalization =
      selected && "personalization" in selected ? selected.personalization : undefined;
    if (!selected) return;
    if (personalization && !firstName.trim()) {
      toast.error(
        personalization === "petName"
          ? "Informe o nome do pet."
          : "Informe o primeiro nome para personalização.",
      );
      return;
    }
    const packageOption =
      "packageOptions" in selected
        ? selected.packageOptions?.find((option) => option.quantity === packageQuantity)
        : undefined;
    const itemQuantity = packageOption?.quantity ?? quantity;
    const budgetOnly = packageOption?.budgetOnly ?? false;
    const itemPrice = packageOption?.price ?? (budgetOnly ? 0 : selected.price);
    const lineTotal = packageOption?.price ?? itemPrice * quantity;
    if ("keychainOptions" in selected && selected.keychainOptions && !keychainModel) {
      toast.error("Selecione o modelo A, B ou C.");
      return;
    }
    const next = [
      ...cart,
      {
        id: crypto.randomUUID(),
        itemId: selected.id,
        name: selected.name,
        collection: selected.collection,
        price: itemPrice,
        lineTotal,
        quantity: itemQuantity,
        firstName: firstName.trim(),
        color,
        notes: notes.trim(),
        model: keychainModel,
        photo: selected.imageUrl ?? "",
      },
    ];
    setCart(next);
    persistCart(next);
    setSelected(null);
    setCartOpen(true);
    toast.success(
      budgetOnly ? "Orçamento enviado ao carrinho." : "Produto adicionado ao carrinho.",
    );
  }

  function removeCartItem(id: string) {
    const next = cart.filter((item) => item.id !== id);
    setCart(next);
    persistCart(next);
  }

  function saveCustomer(event: FormEvent) {
    event.preventDefault();
    if (
      !customerForm.name.trim() ||
      !customerForm.email.trim() ||
      !customerForm.whatsapp.trim() ||
      !customerForm.cep.trim() ||
      !customerForm.address.trim()
    ) {
      toast.error("Preencha todos os dados de entrega.");
      return;
    }
    if (!estimateCep(customerForm.cep).valid) {
      toast.error("Informe um CEP válido com 8 dígitos.");
      return;
    }
    const normalized = {
      ...customerForm,
      cep: formatCep(customerForm.cep),
    };
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(normalized));
    setCustomer(normalized);
    setAuthOpen(false);
    toast.success("Cadastro atualizado.");
  }

  async function finalize() {
    if (!customer) {
      setAuthOpen(true);
      return;
    }
    for (const item of cart) {
      await localPanelActions.saveRequest({
        data: {
          customerName: customer.name,
          contact: `${customer.email} · ${customer.whatsapp} · CEP ${customer.cep} · ${customer.address}`,
          collection: item.collection,
          productName: item.name,
          personalizationLevel: "name",
          firstName: item.firstName,
          colorChoice: item.color,
          photoConsent: false,
          notes: `${item.notes || ""}${item.notes ? "\n" : ""}Quantidade: ${item.quantity}${item.model ? `\nModelo: ${item.model}` : ""}`,
        },
      });
    }
    await localPanelActions.saveClient({
      data: {
        name: customer.name,
        contact: `${customer.email} · ${customer.whatsapp} · CEP ${customer.cep} · ${customer.address}`,
        origin: "Loja pública",
        notes: "Cliente cadastrado pela loja",
        consent: true,
        newsletterConsent: customer.newsletterConsent,
        status: "lead",
      },
    });
    setCart([]);
    persistCart([]);
    setCartOpen(false);
    toast.success("Solicitação enviada para o painel da vendedora.");
  }

  const selectedColor = COLORS.find((option) => option.name === color) ?? COLORS[0]!;
  const selectedPersonalization =
    selected && "personalization" in selected ? selected.personalization : undefined;
  const productImages = selected
    ? [
        selected.colorImages?.[color],
        selected.imageUrl,
        ...("photoUrls" in selected ? (selected.photoUrls ?? []) : []),
        ...("keychainOptions" in selected
          ? (selected.keychainOptions?.map((option) => option.imageUrl) ?? [])
          : []),
      ].filter((image, index, images): image is string =>
        Boolean(image && images.indexOf(image) === index),
      )
    : [];
  const selectedPackageOption =
    selected && "packageOptions" in selected
      ? selected.packageOptions?.find((option) => option.quantity === packageQuantity)
      : undefined;

  function calculateTopCep(event: FormEvent) {
    event.preventDefault();
    const estimate = estimateCep(topCep);
    setTopCepEstimate(estimate);
    if (!estimate.valid) {
      toast.error("Informe um CEP válido com 8 dígitos.");
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F5EF] text-[#26332F]">
      <header className="sticky top-0 z-40 border-b border-[#26332F]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">
          <Brand />
          <nav className="hidden items-center gap-4 text-sm font-semibold xl:flex">
            <Link className="flex items-center gap-1.5" to="/loja">
              <Home className="size-4" />
              Início
            </Link>
            <Link className="flex items-center gap-1.5" to="/produtos">
              <PackageOpen className="size-4" />
              Produtos
            </Link>
            <Link className="flex items-center gap-1.5" to="/pet">
              <PawPrint className="size-4" />
              PET
            </Link>
            <Link className="flex items-center gap-1.5" to="/volta-as-aulas">
              <GraduationCap className="size-4" />
              Volta às Aulas
            </Link>
            <Link className="flex items-center gap-1.5" to="/kits">
              <Boxes className="size-4" />
              Kits
            </Link>
            <Link className="flex items-center gap-1.5" to="/contato">
              <Mail className="size-4" />
              Contato
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAuthOpen(true)}
              aria-label="Entrar ou cadastrar"
            >
              <UserRound />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCartOpen(true)}
              aria-label="Abrir carrinho"
              className="relative"
            >
              <ShoppingCart />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#C75D52] text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Button>
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link to="/painel">
                Painel da vendedora <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <form
          onSubmit={calculateTopCep}
          className="mx-auto flex max-w-6xl items-center gap-2 px-5 pb-3"
        >
          <label htmlFor="top-cep" className="text-xs font-semibold">
            CEP para prazo
          </label>
          <input
            id="top-cep"
            value={topCep}
            onChange={(event) => setTopCep(formatCep(event.target.value))}
            inputMode="numeric"
            placeholder="00000-000"
            className="w-32 rounded-xl border bg-white px-3 py-2 text-sm"
          />
          <Button type="submit" size="sm" variant="outline">
            Calcular prazo
          </Button>
          {topCepEstimate?.valid && (
            <p className="text-xs text-[#3F7468]">
              {topCepEstimate.location}: produção em {topCepEstimate.productionDays} dias + entrega
              em até {topCepEstimate.deliveryDays} dias.
            </p>
          )}
        </form>
      </header>

      {view === "home" ? (
        <>
          <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3F7468]">
                  Mimos úteis e afetivos
                </p>
                <h1 className="mt-4 text-balance text-4xl font-extrabold tracking-tight sm:text-6xl">
                  Peças fofas, práticas e feitas com carinho.
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#26332F]/70">
                  Personalizamos ideias em impressão 3D para ajudar na rotina de crianças e pets,
                  com design exclusivo e PLA biodegradável.
                </p>
                <div className="mt-7 flex gap-3">
                  <Button asChild>
                    <Link to="/produtos">
                      Ver todos os produtos <ArrowRight />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <a href="#historia">Nossa história</a>
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {catalog.slice(0, 4).map((item) => (
                  <CatalogCard key={item.id} item={item} compact onOpen={openItem} />
                ))}
              </div>
            </div>
          </section>
          <section className="px-5 pb-16">
            <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
              <Link
                to="/pet"
                className="group rounded-3xl border bg-white p-7 shadow-sm transition-transform hover:-translate-y-1"
              >
                <PawPrint className="size-8 text-[#3F7468]" />
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#3F7468]">
                  Coleção PET
                </p>
                <h2 className="mt-2 text-2xl font-extrabold">
                  Passeios, rotina e carinho para seu pet
                </h2>
                <p className="mt-3 text-sm text-[#26332F]/70">
                  Apenas kits e itens avulsos da linha PET.
                </p>
                <span className="mt-5 inline-flex items-center gap-2 font-bold">
                  Ver coleção PET <ArrowRight className="size-4" />
                </span>
              </Link>
              <Link
                to="/volta-as-aulas"
                className="group rounded-3xl border bg-white p-7 shadow-sm transition-transform hover:-translate-y-1"
              >
                <GraduationCap className="size-8 text-[#3F7468]" />
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#3F7468]">
                  Coleção Volta às Aulas
                </p>
                <h2 className="mt-2 text-2xl font-extrabold">
                  Organização escolar com o primeiro nome
                </h2>
                <p className="mt-3 text-sm text-[#26332F]/70">
                  Apenas kits e itens avulsos da linha Escolar.
                </p>
                <span className="mt-5 inline-flex items-center gap-2 font-bold">
                  Ver Volta às Aulas <ArrowRight className="size-4" />
                </span>
              </Link>
            </div>
          </section>
          <section id="historia" className="border-y border-[#26332F]/10 bg-white px-5 py-16">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3F7468]">
                Nossa História
              </p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                Mimos úteis e afetivos para o dia a dia
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-[#26332F]/70">
                O Mimo 3D transforma ideias em peças fofas, práticas e duráveis. Cada detalhe é
                pensado para organizar, identificar e trazer mais carinho à rotina — feito à mão
                digitalmente em PLA biodegradável, com design exclusivo para crianças e pets.
              </p>
            </div>
          </section>
          <CatalogSection title="Vitrine completa" items={catalog} onOpen={openItem} />
        </>
      ) : view === "contact" ? (
        <section className="mx-auto max-w-4xl px-5 py-16">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3F7468]">Contato</p>
          <h1 className="mt-3 text-4xl font-extrabold">Fale com Isabella</h1>
          <p className="mt-4 text-lg text-[#26332F]/70">
            Tire dúvidas sobre personalização, prazo, cores e peças da Mimo 3D.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <a href="mailto:contato@mimo3d.com.br" className="rounded-3xl border bg-white p-5">
              <Mail className="size-6 text-[#3F7468]" />
              <p className="mt-4 font-bold">E-mail</p>
              <p className="mt-1 text-sm text-[#26332F]/70">contato@mimo3d.com.br</p>
            </a>
            <div className="rounded-3xl border bg-white p-5">
              <Clock className="size-6 text-[#3F7468]" />
              <p className="mt-4 font-bold">Prazo demonstrativo</p>
              <p className="mt-1 text-sm text-[#26332F]/70">
                Produção + entrega estimada pelo CEP.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-6xl px-5 py-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3F7468]">
                Catálogo completo
              </p>
              <h1 className="mt-3 text-4xl font-extrabold">Produtos</h1>
              <p className="mt-2 text-[#26332F]/70">
                Todos os kits e itens avulsos em uma só grade.
              </p>
            </div>
            <label className="flex min-w-[280px] items-center gap-2 rounded-2xl border bg-white px-4 py-3">
              <Search className="size-4 text-[#26332F]/50" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar nome ou tag..."
                className="w-full bg-transparent outline-none"
              />
            </label>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {["all", "pet", "school"].map((value) => (
              <Button
                key={value}
                variant={collection === value ? "default" : "outline"}
                size="sm"
                asChild
              >
                <Link to="/produtos" search={{ collection: value as CollectionFilter }}>
                  {value === "all" ? "Todos" : value === "pet" ? "PET" : "Escolar"}
                </Link>
              </Button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["kits", "avulsos"] as const).map((value) => (
              <Button key={value} variant={tag === value ? "default" : "outline"} size="sm" asChild>
                <Link to="/produtos" search={{ collection, tag: value }}>
                  {value === "kits" ? "Kits" : "Itens avulsos"}
                </Link>
              </Button>
            ))}
            {tag && (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/produtos" search={{ collection }}>
                  Limpar tipo
                </Link>
              </Button>
            )}
          </div>
          <CatalogSection title="" items={filtered} onOpen={openItem} />
        </section>
      )}

      <footer id="contato" className="border-t border-[#26332F]/10 bg-white px-5 py-10">
        <div className="mx-auto max-w-6xl text-sm text-[#26332F]/70">
          <h2 className="font-bold text-[#26332F]">Mimo 3D</h2>
          <p className="mt-2">
            Peças personalizadas em impressão 3D com carinho e design exclusivo.
          </p>
          <p className="mt-2 text-xs">Feito por Isabella.</p>
        </div>
      </footer>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        {selected && (
          <DialogContent className="max-h-[94vh] max-w-5xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selected.name}</DialogTitle>
              <DialogDescription>{selected.description}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <div className="relative">
                  <img
                    src={productImages[activeImage] ?? ""}
                    alt={selected.name}
                    className="aspect-square w-full rounded-3xl object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-3xl"
                    style={{
                      backgroundColor: selectedColor.value,
                      mixBlendMode: "multiply",
                      opacity: 0.18,
                    }}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold shadow">
                    Cor: {color}
                  </span>
                  <ZoomIn className="absolute bottom-3 right-3 size-5 rounded-full bg-white p-1" />
                </div>
                <div className="mt-3 flex gap-3">
                  {productImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={`size-16 overflow-hidden rounded-xl border ${activeImage === index ? "border-[#3F7468]" : ""}`}
                    >
                      <img src={image} alt="" className="size-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-3xl font-extrabold">{formatMoney(selected.price)}</p>
                <p className="mt-2 text-sm text-[#3F7468]">
                  Frete cobrado à parte e calculado pelo CEP no carrinho
                </p>
                <p className="mt-2 text-sm text-[#26332F]/70">
                  À vista ou parcelamento simbólico disponível no pedido.
                </p>
                <div className="mt-6 space-y-4">
                  {selectedPersonalization && (
                    <>
                      <label className="block text-sm font-semibold">
                        {selectedPersonalization === "petName" ? "Nome do Pet" : "Primeiro Nome"}
                        <input
                          value={firstName}
                          onChange={(event) => setFirstName(event.target.value)}
                          className="mt-2 w-full rounded-xl border px-4 py-3"
                          required
                        />
                      </label>
                      {selectedPersonalization === "firstName" && (
                        <p className="text-xs text-[#26332F]/60">
                          LGPD: para itens escolares, utilize apenas o primeiro nome e confirme a
                          arte antes da produção.
                        </p>
                      )}
                    </>
                  )}
                  <div className="rounded-xl bg-[#3F7468]/5 p-4">
                    <p className="text-sm font-semibold">Composição</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#26332F]/70">
                      {selected.components.map((component) => (
                        <li key={component}>{component}</li>
                      ))}
                    </ul>
                  </div>
                  {"keychainOptions" in selected && selected.keychainOptions && (
                    <fieldset>
                      <legend className="text-sm font-semibold">Modelo do chaveiro</legend>
                      <div className="mt-3 grid gap-2">
                        {selected.keychainOptions.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setKeychainModel(option.id)}
                            className={`rounded-xl border p-3 text-left text-xs ${
                              keychainModel === option.id ? "border-[#3F7468] bg-[#3F7468]/5" : ""
                            }`}
                          >
                            {option.name}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  <fieldset>
                    <legend className="text-sm font-semibold">Cor do filamento</legend>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {COLORS.map((option) => (
                        <button
                          key={option.name}
                          type="button"
                          onClick={() => {
                            setColor(option.name);
                            setActiveImage(0);
                          }}
                          className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs ${color === option.name ? "border-[#3F7468] bg-[#3F7468]/5" : ""}`}
                        >
                          <span
                            className="size-5 rounded-full border"
                            style={{ background: option.value }}
                          />
                          {option.name}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label className="block text-sm font-semibold">
                    Observações
                    <textarea
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      className="mt-2 w-full rounded-xl border px-4 py-3"
                      rows={3}
                    />
                  </label>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      const estimate = estimateCep(productCep);
                      setProductCepEstimate(estimate);
                      if (!estimate.valid) toast.error("Informe um CEP válido com 8 dígitos.");
                    }}
                    className="rounded-xl border p-4"
                  >
                    <label htmlFor="product-cep" className="text-sm font-semibold">
                      CEP para prazo demonstrativo
                    </label>
                    <div className="mt-2 flex gap-2">
                      <input
                        id="product-cep"
                        value={productCep}
                        onChange={(event) => setProductCep(formatCep(event.target.value))}
                        inputMode="numeric"
                        placeholder="00000-000"
                        className="min-w-0 flex-1 rounded-xl border px-3 py-2"
                      />
                      <Button type="submit" size="sm" variant="outline">
                        Calcular
                      </Button>
                    </div>
                    {productCepEstimate?.valid && (
                      <p className="mt-3 text-xs text-[#3F7468]">
                        {productCepEstimate.location}: produção em{" "}
                        {productCepEstimate.productionDays} dias + entrega em até{" "}
                        {productCepEstimate.deliveryDays} dias.
                      </p>
                    )}
                  </form>
                  {"packageOptions" in selected && selected.packageOptions ? (
                    <div className="grid gap-2">
                      {selected.packageOptions.map((option) => (
                        <button
                          key={option.quantity}
                          type="button"
                          onClick={() => setPackageQuantity(option.quantity)}
                          className={`rounded-xl border p-3 text-left ${packageQuantity === option.quantity ? "border-[#3F7468]" : ""}`}
                        >
                          {option.label} —{" "}
                          {option.price === null
                            ? "Solicitar orçamento"
                            : formatMoney(option.price)}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl border p-3">
                      <span className="text-sm font-semibold">Quantidade</span>
                      <div className="flex items-center gap-3">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                        >
                          <Minus />
                        </Button>
                        <strong>{quantity}</strong>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          onClick={() => setQuantity((value) => value + 1)}
                        >
                          <Plus />
                        </Button>
                      </div>
                    </div>
                  )}
                  <Button className="w-full" onClick={addToCart}>
                    {selectedPackageOption?.budgetOnly
                      ? "Solicitar orçamento"
                      : `Adicionar ao carrinho · ${formatMoney(
                          selectedPackageOption?.price ?? selected.price,
                        )}`}
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Meu carrinho</SheetTitle>
            <SheetDescription>Revise personalização, quantidade e entrega.</SheetDescription>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            {cart.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                Seu carrinho está vazio.
              </p>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="rounded-2xl border p-4">
                  <div className="flex items-start gap-3">
                    {item.photo && (
                      <img
                        src={item.photo}
                        alt=""
                        className="size-16 shrink-0 rounded-xl object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{item.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.quantity} unidade(s) · {item.firstName} · {item.color}
                      </p>
                      {item.notes && (
                        <p className="mt-1 text-xs text-muted-foreground">{item.notes}</p>
                      )}
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => removeCartItem(item.id)}>
                      <X />
                    </Button>
                  </div>
                  <p className="mt-3 font-bold">{formatMoney(item.lineTotal)}</p>
                </div>
              ))
            )}
          </div>
          {cart.length > 0 && (
            <div className="mt-6 border-t pt-5">
              <p className="flex justify-between">
                <span>Subtotal</span>
                <strong>{formatMoney(cartSubtotal)}</strong>
              </p>
              <p className="mt-2 flex justify-between text-sm">
                <span>Frete demonstrativo</span>
                <strong>{shipping === null ? "Informe o CEP" : formatMoney(shipping)}</strong>
              </p>
              {customer && (
                <p className="mt-2 text-xs text-muted-foreground">CEP: {customer.cep}</p>
              )}
              {deliveryEstimate?.valid && (
                <p className="mt-2 text-xs text-[#3F7468]">
                  Prazo demonstrativo: produção em {deliveryEstimate.productionDays} dias + entrega
                  em até {deliveryEstimate.deliveryDays} dias.
                </p>
              )}
              <Button className="mt-5 w-full" onClick={finalize}>
                Finalizar Pedido (Enviar Solicitação)
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={authOpen} onOpenChange={setAuthOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{customer ? "Atualizar cadastro" : "Entrar / Cadastrar"}</DialogTitle>
            <DialogDescription>
              Cadastro simples para entrega e acompanhamento do pedido.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveCustomer} className="space-y-4">
            {(["name", "email", "whatsapp", "cep", "address"] as const).map((field) => (
              <label key={field} className="block text-sm font-semibold">
                {field === "name"
                  ? "Nome completo"
                  : field === "email"
                    ? "E-mail"
                    : field === "whatsapp"
                      ? "WhatsApp"
                      : field === "cep"
                        ? "CEP"
                        : "Endereço"}
                <input
                  value={customerForm[field]}
                  onChange={(event) =>
                    setCustomerForm({ ...customerForm, [field]: event.target.value })
                  }
                  className="mt-2 w-full rounded-xl border px-4 py-3"
                  required
                />
              </label>
            ))}
            <div className="flex items-start gap-3 rounded-xl bg-[#3F7468]/5 p-4">
              <Checkbox
                id="newsletter-consent"
                checked={customerForm.newsletterConsent}
                onCheckedChange={(checked) =>
                  setCustomerForm({
                    ...customerForm,
                    newsletterConsent: checked === true,
                  })
                }
              />
              <label htmlFor="newsletter-consent" className="text-sm leading-relaxed">
                Quero receber novidades, lançamentos e promoções da Mimo 3D por e-mail
              </label>
            </div>
            <Button type="submit" className="w-full">
              Salvar cadastro
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function CatalogSection({
  title,
  items,
  onOpen,
}: {
  title: string;
  items: readonly CatalogItem[];
  onOpen: (item: CatalogItem) => void;
}) {
  return (
    <section className="mx-auto max-w-6xl py-10">
      {title && <h2 className="mb-6 text-2xl font-extrabold">{title}</h2>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <CatalogCard key={item.id} item={item} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

function CatalogCard({
  item,
  compact = false,
  onOpen,
}: {
  item: CatalogItem;
  compact?: boolean;
  onOpen: (item: CatalogItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="overflow-hidden rounded-3xl border bg-white text-left shadow-sm transition-transform hover:-translate-y-1"
    >
      <img
        src={item.imageUrl ?? undefined}
        alt={item.name}
        className="aspect-square w-full object-cover object-center"
      />
      <div className={compact ? "p-3" : "p-5"}>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#3F7468]">
          {item.tags.join(" · ")}
        </p>
        <h3 className={`mt-2 font-extrabold ${compact ? "text-sm" : "text-lg"}`}>{item.name}</h3>
        {!compact && (
          <p className="mt-2 line-clamp-2 text-sm text-[#26332F]/70">{item.description}</p>
        )}
        <p className="mt-3 font-extrabold">{formatMoney(item.price)}</p>
      </div>
    </button>
  );
}
