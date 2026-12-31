import { DOCS, DOCS_GRUPOS } from "@/lib/dados";
import { LadoDocs } from "@/components/site/lado";
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const g = DOCS_GRUPOS.map(([t, l]) => [t, l.map((s) => DOCS.find((d) => d.slug === s)).filter((d) => d !== undefined).map((d) => [d.slug, d.titulo] as [string, string])] as [string, [string, string][]]);
  return <div className="mx-auto grid max-w-[1376px] gap-x-12 px-5 sm:px-8 lg:grid-cols-[230px_minmax(0,1fr)]"><LadoDocs g={g} />{children}</div>;
}
