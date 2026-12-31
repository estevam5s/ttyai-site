import Script from "next/script";
import { Topo } from "@/components/site/topo";
import { Rodape } from "@/components/site/casca";
import ChatSistema from "@/components/chat-sistema";
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <div className="site"><Topo /><main id="conteudo" tabIndex={-1} className="min-h-[60vh] outline-none">{children}</main><Rodape /><ChatSistema /><Script src="https://sistemas.estevamsouza.com.br/m.js" strategy="lazyOnload" data-s="ttyai.77-216-203-35.sslip.io" /></div>;
}
