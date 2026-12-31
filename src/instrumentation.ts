export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  const { migrate, q } = await import("./lib/db");
  try { await migrate(); } catch (e) { console.error("[ttyai] início falhou", e); return; }
  // Descarte prometido em /legal/retencao
  const limpar = () => Promise.all(["mensagens where em < now() - interval '12 months'", "login_attempts where at < now() - interval '6 months'", "audit_log where at < now() - interval '12 months'", "sessions where expires_at < now() - interval '6 months'"].map((x) => q(`delete from ${x}`))).catch((e) => console.error("[ttyai] limpeza", e));
  setTimeout(limpar, 60_000).unref(); setInterval(limpar, 3_600_000).unref();
}
