export type KitCollection = "PETS" | "VOLTA ÀS AULAS";

export type InitialKit = {
  id: string;
  name: string;
  collection: KitCollection;
  imageUrl: string | null;
  description: string;
  components: readonly string[];
  price: number;
  costEstimate: { min: number; max: number };
  tags: readonly string[];
  status: "published" | "draft";
  pending?: string;
  personalization?: "petName" | "firstName";
  photoUrls?: readonly string[];
  colorImages?: Readonly<Partial<Record<string, string>>>;
};

export const initialKits = [
  {
    id: "kit-pet-passeio-completo",
    name: "Kit PET 1 - Passeio Completo",
    collection: "PETS",
    imageUrl: "/produtos/kits/kit-essencial-pet.jpg",
    description:
      "Conjunto personalizado para acompanhar os passeios: dispenser porta-saquinhos, ossinho acessório de passeio e identificador pet com nome. Escolha as cores e informe o nome do pet no campo de personalização. Enviado em embalagem para presente. Informar na ficha se o dispenser acompanha mosquetão e refil de saquinhos.",
    components: [
      "Dispenser porta-saquinhos",
      "Ossinho acessório de passeio",
      "Identificador pet com nome",
      "Embalagem para presente",
    ],
    price: 69.9,
    costEstimate: { min: 24, max: 38 },
    tags: ["Kits", "PET"],
    status: "published",
    personalization: "petName",
  },
  {
    id: "kit-pet-casa-passeio",
    name: "Kit PET 2 - Casa & Passeio",
    collection: "PETS",
    imageUrl: "/produtos/kits/kit-presente-pet.jpg",
    description:
      'Conjunto mais completo para organizar a rotina do pet dentro e fora de casa. Inclui os itens do Kit PET 1 e um trio de ganchos "Bundinha" para pendurar guia, coleira e acessórios leves. Informe o nome do pet e escolha as cores. Embalagem para presente incluída; detalhes sobre fixação dos ganchos e ferragens devem constar nas opções do anúncio.',
    components: ["Itens do Kit PET 1", "Trio de ganchos Bundinha", "Embalagem para presente"],
    price: 109.9,
    costEstimate: { min: 42, max: 64 },
    tags: ["Kits", "PET"],
    status: "published",
    personalization: "petName",
  },
  {
    id: "kit-volta-as-aulas",
    name: "Kit Volta às Aulas Completo",
    collection: "VOLTA ÀS AULAS",
    imageUrl: "/produtos/kits/kit-escolar-completo.jpg",
    description:
      "Tudo coordenado para começar o ano letivo com mais organização: 1 plaquinha escolar com nome, 1 porta-lápis personalizado, 1 kit com 3 chaveiros identificadores e 1 kit com 10 identificadores de lápis. Escolha as cores e informe o nome ou a lista de nomes no campo de personalização. Os lápis e demais materiais escolares são ilustrativos e não acompanham o kit.",
    components: [
      "1 plaquinha escolar com nome",
      "1 porta-lápis personalizado",
      "1 kit com 3 chaveiros identificadores",
      "1 kit com 10 identificadores de lápis",
    ],
    price: 124.9,
    costEstimate: { min: 50, max: 75 },
    tags: ["Kits", "Escolar"],
    status: "published",
    personalization: "firstName",
  },
] as const satisfies readonly InitialKit[];
