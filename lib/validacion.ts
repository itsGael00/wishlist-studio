import { z } from "zod";

// Errores por campo: { title: "Escribe un título.", price_estimate: "..." }.
// La llave es el nombre del campo en el esquema de Zod.
export type FieldErrors = Partial<Record<string, string>>;

// El mensaje general que sale abajo del formulario cuando hay errores.
export const REVISA_CAMPOS = "Revisa los campos marcados en rojo.";

// Convierte el error de Zod en un mensaje por campo (el primero de cada uno),
// para mostrarlo justo debajo de donde se equivocó la persona.
export function erroresPorCampo(error: z.ZodError): FieldErrors {
  const errores: FieldErrors = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? "_");
    errores[campo] ??= issue.message;
  }
  return errores;
}

// Lo que regresa una acción cuando la validación falla.
export function conErrores(error: z.ZodError) {
  return { error: REVISA_CAMPOS, fieldErrors: erroresPorCampo(error) };
}

// Precio escrito por una persona: "1,299.50", "$1299.5" o "1299" → 1299.5.
// Vacío → null (o error si es obligatorio). Debe ser mayor a 0, salvo
// con permitirCero (el rango de sugerencias, donde 0 = "sin límite").
// Los negativos nunca pasan. Se usa en regalos, configuración y sugerencias.
export function precio({ obligatorio = false, vacio = "Escribe el precio.", permitirCero = false } = {}) {
  return z
    .string()
    .trim()
    .transform((texto, ctx) => {
      const limpio = texto.replace(/[$,\s]/g, "");
      if (limpio === "") {
        if (obligatorio) ctx.addIssue({ code: "custom", message: vacio });
        return null;
      }
      if (limpio.startsWith("-")) {
        ctx.addIssue({ code: "custom", message: "El precio no puede ser negativo." });
        return null;
      }
      if (!/^\d{1,9}(\.\d{1,2})?$/.test(limpio)) {
        ctx.addIssue({ code: "custom", message: "Escribe solo números, por ejemplo 1299.50" });
        return null;
      }
      const valor = Number(limpio);
      if (valor === 0 && permitirCero) return 0;
      if (valor <= 0) ctx.addIssue({ code: "custom", message: "El precio debe ser mayor a 0." });
      return valor;
    });
}

// Link de tienda: solo https. Si la persona escribe "amazon.com.mx/algo"
// sin https://, se lo agregamos. Se guarda "normalizado" por el navegador
// ("HTTPS://Tienda.com" → "https://tienda.com/"), que es lo que exige el
// CHECK de la base de datos (antes "Https://" daba error al guardar).
export const linkTienda = z
  .string()
  .trim()
  .max(500, "El link es muy largo (máximo 500 caracteres).")
  .transform((texto, ctx) => {
    if (texto === "") return null;
    const conProtocolo = /^[a-z][a-z0-9+.-]*:/i.test(texto) ? texto : `https://${texto}`;
    try {
      const url = new URL(conProtocolo);
      if (url.protocol === "https:" && url.hostname.includes(".")) return url.href;
      if (url.protocol === "http:") {
        ctx.addIssue({ code: "custom", message: "Usa un link seguro, que empiece con https://" });
        return null;
      }
    } catch {
      // cae al error de abajo
    }
    ctx.addIssue({ code: "custom", message: "Ese link no parece válido. Cópialo de la barra de tu navegador." });
    return null;
  });
