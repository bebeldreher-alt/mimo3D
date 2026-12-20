import { beforeEach, describe, expect, it } from "vitest";
import { localPanelActions, readPanelData, resetLocalPanel } from "@/lib/local-panel";

describe("Painel local", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetLocalPanel();
  });

  it("semeia os três kits e nove produtos avulsos", () => {
    const data = readPanelData();
    expect(data.products.filter((product) => product.kind === "kit")).toHaveLength(3);
    expect(data.products.filter((product) => product.kind === "product")).toHaveLength(9);
    expect(
      data.products.find((product) => product.name === "Identificador Pet Osso com Nome"),
    ).toMatchObject({
      image_url: null,
      pending_tests: expect.stringContaining("Foto própria"),
    });
    expect(data.profile?.display_name).toBe("Isabella");
  });

  it("registra solicitação pública na fila sem cobrança", async () => {
    await localPanelActions.saveRequest({
      data: {
        customerName: "Cliente teste",
        contact: "teste@example.com",
        collection: "PETS",
        productName: "Ossinho personalizado",
        personalizationLevel: "name",
        firstName: "Bento",
        colorChoice: null,
        photoConsent: true,
        notes: null,
      },
    });

    const request = readPanelData().requests[0];
    expect(request?.status).toBe("new");
    expect(request?.product_name).toBe("Ossinho personalizado");
    expect(request?.photo_consent).toBe(true);
  });

  it("salva saldo, receita e plano da impressora localmente", async () => {
    await localPanelActions.saveSettings({
      data: {
        openingBalance: 250,
        displayName: "Isabella",
        preferences: {},
      },
    });
    await localPanelActions.saveFinancialEntry({
      data: {
        description: "Venda da loja",
        entryDate: "2026-12-20",
        entryType: "income",
        category: "Venda",
        amount: 89.9,
        channel: "Loja",
        notes: null,
        recurrence: "none",
        sourceKey: null,
      },
    });
    await localPanelActions.saveAssetPlan({
      data: {
        id: "printer-plan",
        name: "Impressora 3D",
        kind: "printer",
        totalAmount: 1200,
        installmentCount: 10,
        installmentAmount: 120,
        paidInstallments: 2,
      },
    });

    const data = readPanelData();
    expect(data.settings?.opening_balance).toBe(250);
    expect(data.finances[0]).toMatchObject({
      description: "Venda da loja",
      amount: 89.9,
      channel: "Loja",
    });
    expect(data.assetPlans?.find((plan) => plan.kind === "printer")).toMatchObject({
      total_amount: 1200,
      installment_count: 10,
      installment_amount: 120,
      paid_installments: 2,
    });
  });

  it("salva consentimento de novidades no cliente", async () => {
    await localPanelActions.saveClient({
      data: {
        name: "Cliente teste",
        contact: "cliente@example.com",
        origin: "Loja pública",
        notes: null,
        consent: true,
        newsletterConsent: true,
        status: "lead",
      },
    });

    expect(readPanelData().clients[0]).toMatchObject({
      name: "Cliente teste",
      consent: true,
      newsletter_consent: true,
    });
  });
});
