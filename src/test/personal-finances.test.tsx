import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { PersonalFinancesPage } from "@/components/panel/personal-finances";

describe("PersonalFinancesPage", () => {
  beforeEach(() => window.localStorage.clear());

  it("starts disabled even when entries exist", () => {
    window.localStorage.setItem(
      "mimo3d-personal-finances-v1",
      JSON.stringify([
        {
          id: "entry-1",
          description: "Entrada pessoal",
          amount: 10,
          type: "income",
        },
      ]),
    );

    render(<PersonalFinancesPage />);

    expect(screen.getByText("Área pessoal desligada")).toBeInTheDocument();
    expect(screen.queryByText("Entrada pessoal")).not.toBeInTheDocument();
  });
});
