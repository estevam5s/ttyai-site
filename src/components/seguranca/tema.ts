/** Classes do visual deste painel para as telas de segurança. */
export type Tema = Record<"suave" | "linha" | "rotulo" | "campo" | "principal" | "secundario" | "erro", string>;
export const TEMA = {
  suave: "cb-muted",
  linha: "border-[var(--cb-line)]",
  rotulo: "mb-1.5 block text-[13px] font-semibold",
  campo: "cb-input",
  principal: "cb-btn cb-btn-ink",
  secundario: "cb-btn",
  perigo: "cb-btn cb-btn-red",
  icone: "cb-btn cb-btn-ghost cb-btn-sm",
  erro: "rounded-[12px] bg-[var(--cb-down-soft)] px-3 py-2 text-[13.5px] font-semibold text-[var(--cb-down)]",
  certo: "rounded-[12px] bg-[var(--cb-up-soft)] px-3 py-2 text-[13.5px] font-semibold text-[var(--cb-up)]",
  bom: "text-[var(--cb-up)]",
  cartao: "cb-pane",
  selo: "rounded-[8px] bg-[var(--cb-up-soft)] px-2 py-0.5 text-[12px] font-semibold text-[var(--cb-up)]",
  seloNeutro: "cb-well cb-muted rounded-[8px] px-2 py-0.5 text-[12px] font-semibold",
  barra: "bg-[var(--cb-up)]",
  barraVazia: "bg-[var(--cb-line)]",
  janela: "cb-float m-auto w-[min(440px,calc(100vw-32px))] rounded-[24px] p-6 text-[color:var(--cb-text)] shadow-2xl backdrop:bg-black/50",
};
export const TEMA_LOGIN: Tema = {
  suave: "cb-muted",
  linha: "border-[var(--cb-line)]",
  rotulo: "mb-1.5 block text-[13px] font-semibold",
  campo: "cb-input",
  principal: "cb-btn cb-btn-ink",
  secundario: "cb-btn",
  erro: "rounded-[12px] bg-[var(--cb-down-soft)] px-3 py-2 text-[13.5px] font-semibold text-[var(--cb-down)]",
};
