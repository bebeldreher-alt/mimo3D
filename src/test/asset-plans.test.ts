import { beforeEach, describe, expect, it } from "vitest";
import { localPanelActions, readPanelData, resetLocalPanel } from "@/lib/local-panel";

describe("asset plans persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetLocalPanel();
  });

  it("persists plan edits and manual payments", async () => {
    await localPanelActions.saveAssetPlan({
      data: {
        id: "printer-plan",
        name: "Impressora 3D",
        kind: "printer",
        totalAmount: 5000,
      },
    });
    await localPanelActions.addAssetPayment({
      data: {
        planId: "printer-plan",
        paymentDate: "2026-12-19",
        amount: 1250,
        note: "Entrada",
      },
    });

    const plan = readPanelData().assetPlans?.find((item) => item.id === "printer-plan");
    expect(plan?.total_amount).toBe(5000);
    expect(plan?.payments).toHaveLength(1);
    expect(plan?.payments[0]?.amount).toBe(1250);
  });

  it("deletes a manual payment without changing the plan total", async () => {
    await localPanelActions.addAssetPayment({
      data: {
        planId: "printer-plan",
        paymentDate: "2026-12-19",
        amount: 500,
        note: null,
      },
    });
    const payment = readPanelData().assetPlans?.[0]?.payments[0];
    expect(payment).toBeDefined();

    await localPanelActions.deleteAssetPayment({
      data: { planId: "printer-plan", paymentId: payment!.id },
    });

    const plan = readPanelData().assetPlans?.find((item) => item.id === "printer-plan");
    expect(plan?.payments).toEqual([]);
    expect(plan?.total_amount).toBe(0);
  });
});
