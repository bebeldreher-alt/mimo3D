import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/components/storefront";

type CollectionFilter = "all" | "pet" | "school";
type CatalogTag = "kits" | "avulsos";

export const Route = createFileRoute("/produtos")({
  validateSearch: (search): { collection?: CollectionFilter; tag?: CatalogTag } => ({
    collection:
      search.collection === "pet" || search.collection === "school" ? search.collection : "all",
    tag: search.tag === "kits" || search.tag === "avulsos" ? search.tag : undefined,
  }),
  component: ProductsRoute,
});

function ProductsRoute() {
  const { collection, tag } = Route.useSearch();
  return <Storefront view="products" collection={collection ?? "all"} tag={tag} />;
}
