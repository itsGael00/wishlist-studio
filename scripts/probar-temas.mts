// Prueba rápida de lib/temas.ts (sin instalar nada): npm run probar:temas
// Cada línea "ok:" es una regla del diseño que se cumple. Si algo dice "FALLA", no hagas merge.
import * as t from "../lib/temas.ts";
const ok = (c: boolean, m: string) => { if (!c) { console.log("FALLA:", m); process.exitCode = 1; } else console.log("ok:", m); };
for (const id of t.ESTILOS_IDS) {
  const e = t.ESTILOS[id];
  ok(t.seLee(e.titulos, e.fondo, 3) && t.seLee(e.texto, e.fondo, 4.5) && t.seLee(e.botones, e.fondo, 3), `estilo ${id} se lee`);
  ok(t.ajustesSchema.safeParse({ fondo: e.fondo, titulos: e.titulos, texto: e.texto, botones: e.botones, letraTitulo: e.letraTitulo, letraTexto: e.letraTexto, emojis: e.emojis }).success, `estilo ${id} usa listas`);
  ok(JSON.stringify(t.disenoFinal(id, {})) === JSON.stringify({ fondo: e.fondo, titulos: e.titulos, texto: e.texto, botones: e.botones, letraTitulo: e.letraTitulo, letraTexto: e.letraTexto, esquinas: e.esquinas, emojis: e.emojis, cantidad: e.cantidad }), `disenoFinal(${id}, {}) = estilo`);
}
for (const tipo of t.TIPOS_EVENTO) ok(t.ESTILOS_IDS.includes(tipo.estilo), `tipo ${tipo.id}`);
ok(t.estiloSugerido("boda") === "romantico" && t.estiloSugerido("xx") === "minimalista", "estiloSugerido");
ok(!t.ajustesSchema.safeParse({ fondo: "red" }).success, "rechaza color libre");
ok(!t.ajustesSchema.safeParse({ css: "x" }).success, "rechaza llaves extra");
ok(!t.ajustesSchema.safeParse({ emojis: ["🎈","🎉","🎂","🎁","⭐","💖"] }).success, "máximo 5 emojis");
ok(!t.ajustesSchema.safeParse({ emojis: ["🎈","🎈"] }).success, "sin repetidos");
ok(!t.validarAjustes("romantico", { fondo: "#141414" }).success, "fondo negro con títulos vino no se lee");
ok(t.validarAjustes("romantico", { fondo: "#141414", titulos: "#F9A8D4", texto: "#FFFFFF", botones: "#F9A8D4" }).success, "fondo negro con rosa claro sí");
const d = t.disenoFinal("romantico", { fondo: "#141414", letraTitulo: "Comic Sans", emojis: ["🎈", "<script>"] });
ok(d.fondo === "#141414" && t.seLee(d.titulos, d.fondo, 3) && t.seLee(d.texto, d.fondo, 4.5) && t.seLee(d.botones, d.fondo, 3), "disenoFinal arregla colores");
ok(d.letraTitulo === "Cormorant Garamond" && d.emojis.length === 0, "disenoFinal ignora basura");
ok(t.disenoFinal("hackeado", null).fondo === "#FFFFFF", "estilo inválido → minimalista");
ok(t.chocan("#B91C1C", "#1F5C4A"), "rojo con verde chocan");
ok(!t.chocan("#1F5C4A", "#FBE4EA"), "verde sobre rosa palo (pastel) no choca");
ok(t.letraBoton("#FFC93C") === "#111111" && t.letraBoton("#9C3B5C") === "#FFFFFF", "letra del botón");
for (const f of t.FONDOS) { const p = t.coloresPermitidos(f.hex); ok(p.titulos.length > 0 && p.texto.length > 0, `fondo ${f.nombre}: ${p.titulos.length} colores, ${p.texto.length} textos`); }
// Ajustes de dic 2026: cambiar de fondo nunca da error.
// Cualquier estilo + cualquier fondo + cualquier color ofrecido = se puede guardar.
let fallos = 0;
for (const id of t.ESTILOS_IDS) for (const f of t.FONDOS) {
  const p = t.coloresPermitidos(f.hex);
  const e = t.ESTILOS[id];
  const base = { fondo: f.hex, titulos: t.colorParaFondo(e.titulos, f.hex, p.titulos), texto: t.colorParaFondo(e.texto, f.hex, p.texto), botones: t.colorParaFondo(e.botones, f.hex, p.botones) };
  if (!t.validarAjustes(id, base).success) fallos++;
  for (const c of p.titulos) for (const x of p.texto) if (!t.validarAjustes(id, { ...base, titulos: c.hex, botones: c.hex, texto: x.hex }).success) fallos++;
}
ok(fallos === 0, `cambiar de fondo nunca da error (${fallos} fallos)`);
for (const g of ["claros", "oscuros"] as const) {
  const listas = t.FONDOS_POR_GRUPO[g].map((f) => JSON.stringify(t.coloresPermitidos(f.hex)));
  ok(new Set(listas).size === 1, `fondos ${g}: todos ofrecen los mismos colores`);
}
