"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { conErrores, precio, type FieldErrors } from "@/lib/validacion";

export type SettingsFormState = { error?: string; message?: string; fieldErrors?: FieldErrors };

// Un checkbox marcado llega como "on"; sin marcar, no llega (null).
const checkbox = z.preprocess((v) => v === "on", z.boolean());

// Número opcional: "" → null.
const optionalNumber = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{1,2}$/.test(v), "Escribe un número entero, por ejemplo 2.")
  .transform((v) => (v === "" ? null : Number(v)));

const settingsSchema = z
  .object({
    require_access_code: checkbox,
    show_reserver_names: checkbox,
    show_prices: checkbox,
    allow_companions: checkbox,
    max_companions: optionalNumber,
    allow_suggestions: checkbox,
    suggestion_min_price: precio({ permitirCero: true }),
    suggestion_max_price: precio({ permitirCero: true }),
    welcome_message: z
      .string()
      .trim()
      .max(1000, "Puede tener máximo 1000 caracteres.")
      .transform((v) => (v === "" ? null : v)),
  })
  // Las mismas reglas que los CHECK de la base de datos (migración 0001),
  // pero con mensajes en español para el formulario.
  .superRefine((s, ctx) => {
    if (s.allow_companions) {
      const max = s.max_companions;
      if (max === null || !Number.isInteger(max) || max < 1 || max > 20) {
        ctx.addIssue({ code: "custom", path: ["max_companions"], message: "Elige un número del 1 al 20." });
      }
    }
    if (s.allow_suggestions) {
      const { suggestion_min_price: min, suggestion_max_price: max } = s;
      // El rango es solo una guía para el invitado (issue #33).
      // 0 (o vacío) = sin límite de ese lado. Solo si pones los dos
      // (mayores a 0), el mínimo no puede pasar al máximo.
      if (min && max && min > max) {
        ctx.addIssue({
          code: "custom",
          path: ["suggestion_max_price"],
          message: "El máximo no puede ser menor que el mínimo.",
        });
      }
    }
  })
  // Si una opción está apagada, sus campos se guardan vacíos.
  .transform((s) => ({
    ...s,
    max_companions: s.allow_companions ? s.max_companions : null,
    suggestion_min_price: s.allow_suggestions ? (s.suggestion_min_price ?? 0) : null,
    suggestion_max_price: s.allow_suggestions ? (s.suggestion_max_price ?? 0) : null,
  }));

export async function updateSettings(
  eventId: string,
  _prev: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  if (!z.uuid().safeParse(eventId).success) return { error: "Evento no válido." };

  const parsed = settingsSchema.safeParse({
    require_access_code: formData.get("require_access_code"),
    show_reserver_names: formData.get("show_reserver_names"),
    show_prices: formData.get("show_prices"),
    allow_companions: formData.get("allow_companions"),
    max_companions: formData.get("max_companions") ?? "",
    allow_suggestions: formData.get("allow_suggestions"),
    suggestion_min_price: formData.get("suggestion_min_price") ?? "",
    suggestion_max_price: formData.get("suggestion_max_price") ?? "",
    welcome_message: formData.get("welcome_message") ?? "",
  });
  if (!parsed.success) return conErrores(parsed.error);

  const { supabase } = await requireUser();
  // RLS: solo puedes editar la configuración de tus eventos.
  const { data, error } = await supabase
    .from("event_settings")
    .update(parsed.data)
    .eq("event_id", eventId)
    .select("event_id");

  if (error) return { error: "No se pudo guardar. Intenta de nuevo." };
  if (!data || data.length === 0) return { error: "No encontramos ese evento." };

  refresh();
  return { message: "Configuración guardada ✅" };
}
