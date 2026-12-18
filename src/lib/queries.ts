import { queryOptions } from "@tanstack/react-query";
import { getPanelData } from "./panel.functions";
import { getPublicStorefront } from "./public.functions";

export const panelQueryOptions = queryOptions({
  queryKey: ["panel-data"],
  queryFn: () => getPanelData(),
  staleTime: 15_000,
});

export const publicStorefrontQueryOptions = queryOptions({
  queryKey: ["public-storefront"],
  queryFn: () => getPublicStorefront(),
  staleTime: 30_000,
});
