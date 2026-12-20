export type InitialProduct = {
  id: string;
  name: string;
  collection: "PETS" | "VOLTA ÀS AULAS";
  imageUrl: string | null;
  description: string;
  components: readonly string[];
  price: number;
  costEstimate: { min: number; max: number };
  tags: readonly string[];
  status: "published" | "draft";
  pending?: string;
  requiresPetName?: boolean;
  personalization?: "petName" | "firstName";
  photoUrls?: readonly string[];
  colorImages?: Readonly<Partial<Record<string, string>>>;
  packageOptions?: readonly PackageOption[];
  keychainOptions?: readonly KeychainOption[];
};

export type PackageOption = {
  label: string;
  quantity: number;
  price: number | null;
  budgetOnly?: boolean;
};

export type KeychainOption = {
  id: string;
  name: string;
  imageUrl: string | null;
};

export const keychainOptions = [
  {
    id: "model-a",
    name: "Modelo A - inicial decorada",
    imageUrl: "/ref/Chaveiro.jpeg",
  },
  {
    id: "model-b",
    name: "Modelo B - nome em blocos",
    imageUrl: "/ref/Chaveiro.jpeg",
  },
  {
    id: "model-c",
    name: "Modelo C - nome em relevo",
    imageUrl: "/ref/Chaveiro.jpeg",
  },
] as const satisfies readonly KeychainOption[];

export const initialProducts = [
  {
    id: "ossinho-cata-caca",
    name: "Ossinho Cata-Caca para Passeio",
    collection: "PETS",
    imageUrl: "/ref/Ossinho.jpeg",
    description:
      "Acessório compacto em formato de ossinho para levar nos passeios com seu pet. Leve e fácil de prender ou transportar, ajuda a deixar a rotina de passeio mais prática. Escolha a cor antes de finalizar o pedido. Produzido em impressão 3D. Informar claramente quais itens de fixação acompanham o produto.",
    components: ["Ossinho impresso em 3D", "Fixação conforme opção selecionada"],
    price: 24.9,
    costEstimate: { min: 7, max: 12 },
    tags: ["Avulsos", "PET"],
    status: "published",
    requiresPetName: false,
  },
  {
    id: "dispenser-porta-saquinhos",
    name: "Dispenser Porta-Saquinhos Pet",
    collection: "PETS",
    imageUrl: "/ref/Porta saquinho.jpeg",
    description:
      "Tenha os saquinhos higiênicos sempre à mão durante o passeio. O dispenser compacto possui abertura para retirar um saquinho por vez e pode ser preso à guia com o mosquetão indicado nas opções do produto. Escolha a cor e informe se deseja incluir refil. Produzido em impressão 3D; tamanho e acessórios inclusos devem ser especificados na ficha do produto.",
    components: ["Dispenser impresso em 3D", "Mosquetão e refil apenas quando selecionados"],
    price: 32.9,
    costEstimate: { min: 10, max: 16 },
    tags: ["Avulsos", "PET"],
    status: "published",
    requiresPetName: false,
  },
  {
    id: "trio-bundinha",
    name: "Trio Bundinha - Ganchos Porta-Trecos Pet",
    collection: "PETS",
    imageUrl: "/ref/Bundinha.jpeg",
    description:
      "Um trio de ganchos divertidos com formato de cachorrinho visto de costas. Ideal para pendurar guia, coleira e acessórios leves e deixar o cantinho do pet mais organizado. Contém 3 peças. Escolha a cor. Informar no anúncio o tipo de fixação incluído e a carga recomendada antes de publicar.",
    components: ["3 ganchos Bundinha", "Fixação conforme opção selecionada"],
    price: 49.9,
    costEstimate: { min: 18, max: 28 },
    tags: ["Avulsos", "PET"],
    status: "published",
    requiresPetName: false,
  },
  {
    id: "placa-comeu",
    name: 'Plaquinha "Comeu?" - Almoço/Janta Pet',
    collection: "PETS",
    imageUrl: "/ref/plaquinha alimentado.jpeg",
    description:
      'Ajude a acompanhar as refeições do seu pet com uma plaquinha deslizante. A peça indica "Almoço" e "Janta" e permite marcar o status "OK". Solução simples para a rotina da família. Escolha a cor. Produzida em impressão 3D; fixadores não inclusos, salvo indicação no anúncio.',
    components: ["Plaquinha deslizante", "Indicadores Almoço, Janta e OK"],
    price: 24.9,
    costEstimate: { min: 7, max: 12 },
    tags: ["Avulsos", "PET"],
    status: "published",
    requiresPetName: false,
  },
  {
    id: "identificador-pet-osso",
    name: "Identificador Pet Osso com Nome",
    collection: "PETS",
    imageUrl: null,
    description:
      "Identificador personalizado em formato de osso, com o nome do seu pet em destaque. Opção colorida para coleira, bolsa de passeio ou presente. Informe o nome e escolha as cores no campo de personalização. Confirmar no anúncio o tipo de argola ou ferragem incluída.",
    components: ["Identificador em formato de osso", "Argola/ferragem conforme confirmação"],
    price: 19.9,
    costEstimate: { min: 6, max: 10 },
    tags: ["Avulsos", "PET"],
    status: "draft",
    pending: "Foto própria válida pendente. Não reutilizar a foto de outro produto.",
    requiresPetName: true,
    personalization: "petName",
  },
  {
    id: "placa-escolar",
    name: "Plaquinha Escolar com Nome",
    collection: "VOLTA ÀS AULAS",
    imageUrl: "/ref/Placa.jpeg",
    description:
      "Plaquinha personalizada para identificar e decorar o cantinho de estudos. Impressão 3D com nome em destaque. Informe o nome e escolha as cores. Antes de publicar, definir na ficha se o modelo será entregue com apoio, argola ou outro acessório de fixação.",
    components: ["Plaquinha impressa em 3D", "Apoio ou fixação conforme opção"],
    price: 19.9,
    costEstimate: { min: 7, max: 12 },
    tags: ["Avulsos", "Escolar"],
    status: "published",
    personalization: "firstName",
  },
  {
    id: "porta-lapis",
    name: "Porta-Lápis Personalizado com Nome",
    collection: "VOLTA ÀS AULAS",
    imageUrl: "/ref/porta lapiz.jpeg",
    description:
      "Deixe a mesa de estudos mais organizada com um porta-lápis personalizado com o nome da criança. Espaço para lápis, canetas e pequenos materiais escolares. Escolha a cor da base e do nome. Impressão 3D. Materiais de papelaria das fotos são ilustrativos e não acompanham o produto.",
    components: ["Porta-lápis impresso em 3D"],
    price: 44.9,
    costEstimate: { min: 20, max: 30 },
    tags: ["Avulsos", "Escolar"],
    status: "published",
    personalization: "firstName",
  },
  {
    id: "lapis-identificados",
    name: "Identificadores de Lápis",
    collection: "VOLTA ÀS AULAS",
    imageUrl: "/KITS/Lapis identificados.jpeg",
    description:
      'Identifique os lápis de forma prática e divertida com o nome escolhido. Cada kit contém 10 ou 20 identificadores personalizados em impressão 3D. Selecione o tamanho do kit no menu e informe o nome ou a lista de nomes, além das cores desejadas. Lápis não acompanham o pedido. Para 30+ unidades, disponibilizar opção "Quantidade especial - solicitar orçamento".',
    components: ["10 ou 20 identificadores personalizados"],
    price: 34.9,
    costEstimate: { min: 10, max: 16 },
    tags: ["Avulsos", "Escolar"],
    status: "published",
    personalization: "firstName",
    packageOptions: [
      { label: "Kit com 10 unidades", quantity: 10, price: 34.9 },
      { label: "Kit com 20 unidades", quantity: 20, price: 59.9 },
      {
        label: "Quantidade especial - solicitar orçamento",
        quantity: 30,
        price: null,
        budgetOnly: true,
      },
    ],
  },
  {
    id: "chaveiros-identificadores",
    name: "Chaveiros Identificadores - kit com 3",
    collection: "VOLTA ÀS AULAS",
    imageUrl: "/ref/Chaveiro.jpeg",
    description:
      "Três chaveiros personalizados para identificar mochila, estojo, bolsa ou chaves. Escolha um dos modelos: A - inicial decorada, B - nome em blocos, C - nome em relevo. Informe o nome e as cores. O kit acompanha 3 unidades do mesmo modelo e ferragens conforme a opção selecionada.",
    components: ["3 chaveiros do mesmo modelo", "Ferragens conforme opção selecionada"],
    price: 32.9,
    costEstimate: { min: 12, max: 18 },
    tags: ["Avulsos", "Escolar"],
    status: "published",
    personalization: "firstName",
    keychainOptions,
  },
] as const satisfies readonly InitialProduct[];
