import type { Metadata } from "next";
import { posts } from "@/lib/blog";
import { Titulo } from "@/components/site/casca";
import { Capa } from "@/components/site/capa";
export const metadata: Metadata = { title: "Blog", description: "Guias curtos e notícias da ttyai.", alternates: { canonical: "/blog" } };
export default function Blog() { return <><Titulo t="Blog" s="Guias curtos e notícias da ttyai, escritos por quem faz." /><div className="caixa grid gap-x-6 gap-y-12 py-14 sm:grid-cols-2 lg:grid-cols-3">{posts().map((p) => <Capa key={p.slug} p={p} />)}</div></>; }
