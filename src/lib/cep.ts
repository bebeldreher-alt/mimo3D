export type CepEstimate = {
  valid: boolean;
  formatted: string;
  location: string;
  productionDays: number;
  deliveryDays: number;
};

const ranges = [
  { from: 1000, to: 19999, location: "São Paulo/SP", deliveryDays: 5 },
  { from: 20000, to: 28999, location: "Rio de Janeiro/RJ", deliveryDays: 6 },
  { from: 30000, to: 39999, location: "Minas Gerais/MG", deliveryDays: 7 },
  { from: 40000, to: 48999, location: "Bahia/BA", deliveryDays: 8 },
  { from: 70000, to: 73699, location: "Distrito Federal/DF", deliveryDays: 6 },
  { from: 80000, to: 87999, location: "Paraná/PR", deliveryDays: 7 },
  { from: 88000, to: 89999, location: "Santa Catarina/SC", deliveryDays: 8 },
  { from: 90000, to: 99999, location: "Rio Grande do Sul/RS", deliveryDays: 9 },
] as const;

export function normalizeCep(value: string) {
  return value.replace(/\D/g, "").slice(0, 8);
}

export function formatCep(value: string) {
  const digits = normalizeCep(value);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export function estimateCep(value: string): CepEstimate {
  const digits = normalizeCep(value);
  const valid = /^\d{8}$/.test(digits);
  if (!valid) {
    return {
      valid: false,
      formatted: formatCep(value),
      location: "",
      productionDays: 0,
      deliveryDays: 0,
    };
  }

  const number = Number(digits);
  const range = ranges.find((item) => number >= item.from && number <= item.to);
  return {
    valid: true,
    formatted: `${digits.slice(0, 5)}-${digits.slice(5)}`,
    location: range?.location ?? "Região do Brasil",
    productionDays: 3,
    deliveryDays: range?.deliveryDays ?? 10,
  };
}
