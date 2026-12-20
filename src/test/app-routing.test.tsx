import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches the public storefront and private CRM routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/loja").at(-1)?.routeId).toBe("/loja");
    expect(router.matchRoutes("/painel").at(-1)?.routeId).toBe("/_authenticated/painel/");
    expect(router.matchRoutes("/painel/financas-pessoais").at(-1)?.routeId).toBe(
      "/_authenticated/painel/$section",
    );
    expect(router.matchRoutes("/painel/financas/empresa").at(-1)?.routeId).toBe(
      "/_authenticated/painel/financas/empresa",
    );
    expect(router.matchRoutes("/painel/financas/pessoal").at(-1)?.routeId).toBe(
      "/_authenticated/painel/financas/pessoal",
    );
    expect(router.matchRoutes("/painel/simulacoes").at(-1)?.routeId).toBe(
      "/_authenticated/painel/simulacoes",
    );
  });

  it("matches dedicated storefront collection and contact pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/pet").at(-1)?.routeId).toBe("/pet");
    expect(router.matchRoutes("/volta-as-aulas").at(-1)?.routeId).toBe("/volta-as-aulas");
    expect(router.matchRoutes("/kits").at(-1)?.routeId).toBe("/kits");
    expect(router.matchRoutes("/contato").at(-1)?.routeId).toBe("/contato");
  });
});
