import { z } from "zod";

// =====================================================================
// Estilos (temas) de la invitación. Diseño aprobado el 28 nov 2026:
// plan/diseno/README.md y los bocetos Selector y Personalizar.
//
// Idea general:
//   - Cada evento tiene un ESTILO base (romántico, infantil, minimalista
//     o casual) y, opcionalmente, AJUSTES de "Personalización avanzada".
//   - Todo sale de listas cerradas: nadie puede escribir un color o una
//     letra libre. Así la invitación siempre se lee bien y no hay forma
//     de meter CSS raro.
//   - disenoFinal() junta el estilo + los ajustes y REVISA todo otra vez
//     al leer, aunque alguien haya guardado basura en la base de datos.
// =====================================================================

// --------------------------- Listas cerradas ---------------------------

export const ESTILOS_IDS = ["romantico", "infantil", "minimalista", "casual"] as const;
export type EstiloId = (typeof ESTILOS_IDS)[number];

// Tipos de evento: cada uno SUGIERE un estilo (el anfitrión puede cambiarlo).
// Uno por estilo (los que más se usan): antes había 9 y varios se veían
// igual. Para un baby shower: Fiesta infantil (estilo Infantil).
export const TIPOS_EVENTO = [
  { id: "cumpleanos", nombre: "Cumpleaños", estilo: "casual" },
  { id: "boda", nombre: "Boda", estilo: "romantico" },
  { id: "infantil", nombre: "Fiesta infantil", estilo: "infantil" },
  { id: "graduacion", nombre: "Graduación", estilo: "minimalista" },
] as const satisfies readonly { id: string; nombre: string; estilo: EstiloId }[];
export type TipoEventoId = (typeof TIPOS_EVENTO)[number]["id"];
export const TIPOS_EVENTO_IDS = TIPOS_EVENTO.map((t) => t.id) as [TipoEventoId, ...TipoEventoId[]];

// 10 fondos fijos.
export const FONDOS = [
  { hex: "#FFFFFF", nombre: "Blanco" },
  { hex: "#FBF6F2", nombre: "Crema" },
  { hex: "#F3EDE3", nombre: "Arena" },
  { hex: "#FBE4EA", nombre: "Rosa palo" },
  { hex: "#FFE3D3", nombre: "Durazno" },
  { hex: "#FFF7D6", nombre: "Amarillo pastel" },
  { hex: "#DDEBDD", nombre: "Verde salvia" },
  { hex: "#1E2A4A", nombre: "Azul noche" },
  { hex: "#4A2468", nombre: "Morado" },
  { hex: "#141414", nombre: "Negro" },
] as const;

// Colores para títulos y botones.
export const COLORES = [
  { hex: "#111111", nombre: "Negro" },
  { hex: "#3A2A30", nombre: "Café oscuro" },
  { hex: "#4B5563", nombre: "Gris" },
  { hex: "#9C3B5C", nombre: "Rosa vino" },
  { hex: "#B0336B", nombre: "Fucsia" },
  { hex: "#C8401E", nombre: "Coral" },
  { hex: "#B91C1C", nombre: "Rojo" },
  { hex: "#A2482A", nombre: "Terracota" },
  { hex: "#556B2F", nombre: "Oliva" },
  { hex: "#1F5C4A", nombre: "Verde bosque" },
  { hex: "#1D5FD1", nombre: "Azul brillante" },
  { hex: "#2F4A7A", nombre: "Azul" },
  { hex: "#5B2A86", nombre: "Morado" },
  { hex: "#FFC93C", nombre: "Amarillo" },
  { hex: "#F9A8D4", nombre: "Rosa claro" },
  { hex: "#7FE0C3", nombre: "Menta" },
  { hex: "#F5F0E8", nombre: "Marfil" },
  { hex: "#FFFFFF", nombre: "Blanco" },
] as const;

// Para el texto normal solo se permiten colores muy legibles.
export const COLORES_TEXTO = ["#111111", "#3A2A30", "#4B5563", "#F5F0E8", "#FFFFFF"] as const;

// Letras (Google Fonts). "peso" es el grosor con el que se ven bien.
export const LETRAS_TITULO = [
  { id: "Cormorant Garamond", nombre: "Elegante", peso: 600 },
  { id: "Playfair Display", nombre: "Clásica", peso: 600 },
  { id: "Fredoka", nombre: "Infantil", peso: 700 },
  { id: "Pacifico", nombre: "Manuscrita", peso: 400 },
  { id: "DM Serif Display", nombre: "Editorial", peso: 400 },
  { id: "Montserrat", nombre: "Moderna", peso: 700 },
  { id: "Poppins", nombre: "Relajada", peso: 600 },
] as const;

export const LETRAS_TEXTO = [
  { id: "Nunito Sans", nombre: "Suave" },
  { id: "Inter", nombre: "Limpia" },
  { id: "Lora", nombre: "Libro" },
  { id: "Work Sans", nombre: "Cercana" },
] as const;

// 24 emojis de fondo; se pueden elegir hasta 5.
export const EMOJIS = [
  { emoji: "🎈", nombre: "Globo" },
  { emoji: "🎉", nombre: "Fiesta" },
  { emoji: "🎂", nombre: "Pastel" },
  { emoji: "🎁", nombre: "Regalo" },
  { emoji: "⭐", nombre: "Estrella" },
  { emoji: "💖", nombre: "Corazón" },
  { emoji: "🌸", nombre: "Flor de cerezo" },
  { emoji: "🌻", nombre: "Girasol" },
  { emoji: "🦋", nombre: "Mariposa" },
  { emoji: "🧸", nombre: "Osito" },
  { emoji: "🦄", nombre: "Unicornio" },
  { emoji: "🚀", nombre: "Cohete" },
  { emoji: "⚽", nombre: "Balón" },
  { emoji: "🎮", nombre: "Videojuego" },
  { emoji: "🍕", nombre: "Pizza" },
  { emoji: "🍰", nombre: "Pastelito" },
  { emoji: "☕", nombre: "Café" },
  { emoji: "🍷", nombre: "Copa" },
  { emoji: "🎶", nombre: "Música" },
  { emoji: "🌙", nombre: "Luna" },
  { emoji: "☀️", nombre: "Sol" },
  { emoji: "🌈", nombre: "Arcoíris" },
  { emoji: "🐶", nombre: "Perrito" },
  { emoji: "🐱", nombre: "Gatito" },
] as const;
export const MAX_EMOJIS = 5;

// Cuántos emojis se reparten en el fondo (una cuadrícula de columnas x filas).
export const CANTIDADES = [
  { id: "pocos", nombre: "Pocos", columnas: 4, filas: 5 }, // 20
  { id: "normal", nombre: "Normal", columnas: 5, filas: 6 }, // 30
  { id: "muchos", nombre: "Muchos", columnas: 6, filas: 7 }, // 42
] as const;

// ------------------------------ Estilos -------------------------------

export type Esquinas = "redondas" | "rectas";
export type CantidadId = (typeof CANTIDADES)[number]["id"];

// Todo lo que hace falta para dibujar la invitación.
export type Diseno = {
  fondo: string;
  titulos: string;
  texto: string;
  botones: string;
  letraTitulo: string;
  letraTexto: string;
  esquinas: Esquinas;
  emojis: string[];
  cantidad: CantidadId;
};

export const ESTILOS: Record<EstiloId, Diseno & { nombre: string; pista: string }> = {
  romantico: {
    nombre: "Romántico",
    pista: "Bodas y aniversarios",
    fondo: "#FBF6F2",
    titulos: "#9C3B5C",
    texto: "#3A2A30",
    botones: "#9C3B5C",
    letraTitulo: "Cormorant Garamond",
    letraTexto: "Nunito Sans",
    esquinas: "redondas",
    emojis: [],
    cantidad: "normal",
  },
  infantil: {
    nombre: "Infantil",
    pista: "Fiestas para niños",
    fondo: "#FFF7D6",
    titulos: "#1D5FD1",
    texto: "#3A2A30",
    botones: "#C8401E",
    letraTitulo: "Fredoka",
    letraTexto: "Nunito Sans",
    esquinas: "redondas",
    emojis: ["🎈", "🧸", "⭐", "🌈"],
    cantidad: "normal",
  },
  minimalista: {
    nombre: "Minimalista",
    pista: "Graduaciones y cenas",
    fondo: "#FFFFFF",
    titulos: "#111111",
    texto: "#111111",
    botones: "#1F5C4A",
    letraTitulo: "DM Serif Display",
    letraTexto: "Inter",
    esquinas: "rectas",
    emojis: [],
    cantidad: "normal",
  },
  casual: {
    nombre: "Casual",
    pista: "Reuniones con amigos",
    fondo: "#F3EDE3",
    titulos: "#A2482A",
    texto: "#3A2A30",
    botones: "#556B2F",
    letraTitulo: "Poppins",
    letraTexto: "Work Sans",
    esquinas: "redondas",
    emojis: ["☕", "🍕", "🎶"],
    cantidad: "normal",
  },
};

export function estiloSugerido(tipo: string): EstiloId {
  return TIPOS_EVENTO.find((t) => t.id === tipo)?.estilo ?? "minimalista";
}

// ------------------------ Reglas de color -----------------------------
// Contraste WCAG: 4.5 para el texto normal, 3 para títulos y botones.
// Además se evitan pares que "chocan" (rojo con verde, o dos colores
// intensos opuestos en la rueda de color), aunque tengan buen contraste.

export const CONTRASTE_TEXTO = 4.5;
export const CONTRASTE_TITULOS = 3;

function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

function luminancia(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string) {
  const x = luminancia(a);
  const y = luminancia(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function hsl(hex: string) {
  const c = rgb(hex);
  const max = Math.max(...c);
  const min = Math.min(...c);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) {
    if (max === c[0]) h = ((c[1] - c[2]) / d) % 6;
    else if (max === c[1]) h = (c[2] - c[0]) / d + 2;
    else h = (c[0] - c[1]) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s, l };
}

// Los fondos pastel (muy claros) no "chocan" con nada: un título verde se
// ve bien sobre rosa palo. Por eso rojo y verde solo cuentan si el color
// no es pastel (l <= 0.8), y "intenso" pide un color ni muy oscuro ni
// muy claro (el azul noche, casi negro, ya no cuenta como intenso).
const esRojo = (x: ReturnType<typeof hsl>) => x.s >= 0.2 && x.l <= 0.8 && (x.h >= 320 || x.h <= 25);
const esVerde = (x: ReturnType<typeof hsl>) => x.s >= 0.12 && x.l <= 0.8 && x.h >= 75 && x.h <= 170;
const esIntenso = (x: ReturnType<typeof hsl>) => x.s >= 0.35 && x.l >= 0.25 && x.l <= 0.8;

export function chocan(a: string, b: string) {
  const x = hsl(a);
  const y = hsl(b);
  if ((esRojo(x) && esVerde(y)) || (esVerde(x) && esRojo(y))) return true;
  if (!esIntenso(x) || !esIntenso(y)) return false;
  const d = Math.abs(x.h - y.h);
  return Math.min(d, 360 - d) > 140;
}

// ¿Este color se lee bien sobre este fondo?
export function seLee(color: string, fondo: string, minimo: number) {
  return contraste(color, fondo) >= minimo && !chocan(color, fondo);
}

// Letra del botón: blanca si se lee, si no, casi negra.
export function letraBoton(botones: string) {
  return contraste("#FFFFFF", botones) >= CONTRASTE_TEXTO ? "#FFFFFF" : "#111111";
}

// Fondo oscuro → las tarjetas son oscuras y casi opacas; claro → blancas.
export function esFondoOscuro(fondo: string) {
  return luminancia(fondo) < 0.2;
}

// Los fondos se dividen en dos grupos: claros y oscuros.
// En cada grupo solo ofrecemos colores que se leen bien sobre TODOS los
// fondos de ese grupo. Así, cambiar de un fondo claro a otro claro nunca
// obliga a cambiar tus colores (y no sale ningún aviso).
export function grupoDeFondo(fondo: string) {
  return esFondoOscuro(fondo) ? "oscuros" : "claros";
}

export const FONDOS_POR_GRUPO = {
  claros: FONDOS.filter((f) => !esFondoOscuro(f.hex)),
  oscuros: FONDOS.filter((f) => esFondoOscuro(f.hex)),
};

function leeEnTodos(color: string, grupo: "claros" | "oscuros", minimo: number) {
  return FONDOS_POR_GRUPO[grupo].every((f) => seLee(color, f.hex, minimo));
}

// Colores que se pueden elegir con este fondo (los de su grupo).
export function coloresPermitidos(fondo: string) {
  const grupo = grupoDeFondo(fondo);
  const vivos = COLORES.filter((c) => leeEnTodos(c.hex, grupo, CONTRASTE_TITULOS));
  return {
    titulos: vivos,
    botones: vivos,
    texto: COLORES.filter(
      (c) => (COLORES_TEXTO as readonly string[]).includes(c.hex) && leeEnTodos(c.hex, grupo, CONTRASTE_TEXTO),
    ),
  };
}

// Pareja de cada color en el otro grupo: si pasas de un fondo claro a uno
// oscuro (o al revés), tus colores cambian solos a su pareja, sin avisos.
const PAREJAS: Record<string, string> = {
  // de fondo claro → fondo oscuro
  "#111111": "#FFFFFF",
  "#3A2A30": "#F5F0E8",
  "#4B5563": "#F5F0E8",
  "#9C3B5C": "#F9A8D4",
  "#B0336B": "#F9A8D4",
  "#C8401E": "#FFC93C",
  "#B91C1C": "#F9A8D4",
  "#A2482A": "#FFC93C",
  "#556B2F": "#7FE0C3",
  "#1F5C4A": "#7FE0C3",
  "#1D5FD1": "#7FE0C3",
  "#2F4A7A": "#7FE0C3",
  "#5B2A86": "#F9A8D4",
  // de fondo oscuro → fondo claro
  "#FFFFFF": "#111111",
  "#F5F0E8": "#3A2A30",
  "#F9A8D4": "#9C3B5C",
  "#7FE0C3": "#1F5C4A",
  "#FFC93C": "#A2482A",
};

// El color que le toca a "color" con el fondo nuevo: el mismo si se puede,
// su pareja si no, y si tampoco, el primero permitido de la lista.
export function colorParaFondo(color: string, fondo: string, permitidos: readonly { hex: string }[]) {
  const ok = (c: string | undefined) => c !== undefined && permitidos.some((p) => p.hex === c);
  if (ok(color)) return color;
  const pareja = PAREJAS[color];
  if (ok(pareja)) return pareja;
  return permitidos[0]?.hex ?? color;
}

// ------------------------ Validación con zod --------------------------

const hexDe = <T extends readonly { hex: string }[]>(lista: T) =>
  lista.map((c) => c.hex) as unknown as [T[number]["hex"], ...T[number]["hex"][]];
const idsDe = <T extends readonly { id: string }[]>(lista: T) =>
  lista.map((c) => c.id) as unknown as [T[number]["id"], ...T[number]["id"][]];

export const estiloSchema = z.enum(ESTILOS_IDS, { error: "Elige uno de los estilos." });
export const tipoEventoSchema = z.enum(TIPOS_EVENTO_IDS, { error: "Elige el tipo de evento." });

// Los ajustes de "Personalización avanzada" (columna theme_overrides).
// Todo es opcional: lo que no venga, se toma del estilo base.
// .strict() rechaza cualquier llave que no esté en la lista.
export const ajustesSchema = z
  .object({
    fondo: z.enum(hexDe(FONDOS)),
    titulos: z.enum(hexDe(COLORES)),
    texto: z.enum(COLORES_TEXTO),
    botones: z.enum(hexDe(COLORES)),
    letraTitulo: z.enum(idsDe(LETRAS_TITULO)),
    letraTexto: z.enum(idsDe(LETRAS_TEXTO)),
    esquinas: z.enum(["redondas", "rectas"]),
    emojis: z
      .array(z.enum(EMOJIS.map((e) => e.emoji) as [string, ...string[]]))
      .max(MAX_EMOJIS, `Elige máximo ${MAX_EMOJIS} emojis.`)
      .refine((l) => new Set(l).size === l.length, "No repitas emojis."),
    cantidad: z.enum(idsDe(CANTIDADES)),
  })
  .partial()
  .strict();
export type Ajustes = z.infer<typeof ajustesSchema>;

// Revisa los ajustes que el anfitrión quiere GUARDAR (lo usará la PR 5).
// Además de las listas, revisa que los colores se lean sobre el fondo.
export function validarAjustes(estilo: EstiloId, ajustes: unknown) {
  const r = ajustesSchema.safeParse(ajustes);
  if (!r.success) return r;
  const d = { ...ESTILOS[estilo], ...r.data };
  const problemas: string[] = [];
  if (!seLee(d.titulos, d.fondo, CONTRASTE_TITULOS)) problemas.push("títulos");
  if (!seLee(d.texto, d.fondo, CONTRASTE_TEXTO)) problemas.push("texto");
  if (!seLee(d.botones, d.fondo, CONTRASTE_TITULOS)) problemas.push("botones");
  if (problemas.length) {
    return {
      success: false as const,
      error: new z.ZodError([
        {
          code: "custom",
          path: ["fondo"],
          message: `El color de ${problemas.join(", ")} no se lee bien sobre este fondo.`,
          input: ajustes,
        },
      ]),
    };
  }
  return r;
}

// El diseño que se DIBUJA. Nunca falla: si el estilo o algún ajuste no
// es válido (por ejemplo, alguien guardó algo raro directo en la base de
// datos), se usa el valor del estilo base.
export function disenoFinal(estilo: unknown, ajustes: unknown): Diseno {
  const id = estiloSchema.safeParse(estilo).data ?? "minimalista";
  const e = ESTILOS[id];
  const base: Diseno = {
    fondo: e.fondo, titulos: e.titulos, texto: e.texto, botones: e.botones,
    letraTitulo: e.letraTitulo, letraTexto: e.letraTexto, esquinas: e.esquinas,
    emojis: e.emojis, cantidad: e.cantidad,
  };

  // Toma cada ajuste por separado: uno malo no tumba a los demás.
  const crudo = (typeof ajustes === "object" && ajustes !== null ? ajustes : {}) as Record<string, unknown>;
  const forma = ajustesSchema.shape;
  const d: Diseno = { ...base, emojis: [...base.emojis] };
  for (const llave of Object.keys(forma) as (keyof typeof forma)[]) {
    const r = forma[llave].safeParse(crudo[llave]);
    if (r.success && r.data !== undefined) Object.assign(d, { [llave]: r.data });
  }

  // Si algún color ya no se lee sobre el fondo, vuelve al del estilo,
  // y si tampoco, al primero de la lista que sí se lea.
  const arreglar = (color: string, delEstilo: string, lista: readonly string[], minimo: number) =>
    seLee(color, d.fondo, minimo)
      ? color
      : seLee(delEstilo, d.fondo, minimo)
        ? delEstilo
        : (lista.find((c) => seLee(c, d.fondo, minimo)) ?? delEstilo);
  const todos = COLORES.map((c) => c.hex);
  d.titulos = arreglar(d.titulos, base.titulos, todos, CONTRASTE_TITULOS);
  d.botones = arreglar(d.botones, base.botones, todos, CONTRASTE_TITULOS);
  d.texto = arreglar(d.texto, base.texto, COLORES_TEXTO, CONTRASTE_TEXTO);
  return d;
}

// Peso con el que se dibuja la letra de títulos.
export function pesoTitulo(letra: string) {
  return LETRAS_TITULO.find((l) => l.id === letra)?.peso ?? 600;
}
