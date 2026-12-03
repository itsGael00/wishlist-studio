"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { localInputToIso } from "@/lib/fechas";
import { estiloSchema, tipoEventoSchema, validarAjustes } from "@/lib/temas";
import { conErrores, REVISA_CAMPOS, type FieldErrors } from "@/lib/validacion";

export type EventFormState = { error?: string; message?: string; fieldErrors?: FieldErrors };

// Campos vacíos del formulario llegan como "", los guardamos como null.
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Puede tener máximo ${max} caracteres.`)
    .transform((v) => (v === "" ? null : v));

const eventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Escribe el nombre del evento.")
    .max(120, "El nombre es muy largo (máximo 120 caracteres)."),
  description: optionalText(2000),
  location_text: optionalText(200),
  // La fecha es obligatoria (issue #14): sin ella el invitado no sabe cuándo es.
  starts_at: z
    .string()
    .trim()
    .min(1, "Elige la fecha y la hora del evento.")
    .refine((v) => !v.startsWith("T"), "Elige la fecha.")
    .refine((v) => !v.endsWith("T"), "Elige la hora.")
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Fecha no válida.")
    .refine((v) => !Number.isNaN(new Date(`${v}:00-06:00`).getTime()), "Fecha no válida.")
    .transform((v) => localInputToIso(v)),
});

// La fecha y la hora llegan en dos campos (components/fecha-hora.tsx).
// Las juntamos como "2027-01-30T19:00". Si falta una, queda "T19:00" o
// "2027-01-30T" y el esquema de arriba dice cuál falta.
function juntarFechaHora(formData: FormData) {
  const fecha = String(formData.get("starts_at_date") ?? "").trim();
  const hora = String(formData.get("starts_at_time") ?? "").trim();
  return fecha === "" && hora === "" ? "" : `${fecha}T${hora}`;
}

function readForm(formData: FormData) {
  return eventSchema.safeParse({
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    location_text: formData.get("location_text") ?? "",
    starts_at: juntarFechaHora(formData),
  });
}

// Tipo de evento y estilo (nuevo diseño). Solo listas cerradas (lib/temas.ts).
const disenoSchema = z.object({ event_type: tipoEventoSchema, theme: estiloSchema });

export async function createEvent(
  _prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const parsed = readForm(formData);
  if (!parsed.success) return conErrores(parsed.error);
  const diseno = disenoSchema.safeParse({
    event_type: formData.get("event_type") ?? "cumpleanos",
    theme: formData.get("theme") ?? "minimalista",
  });
  if (!diseno.success) return conErrores(diseno.error);
  // Un evento nuevo no puede ser en el pasado. (Al editar sí se permite,
  // por si quieres corregir algo de un evento que ya pasó.)
  if (new Date(parsed.data.starts_at) < new Date()) {
    return { error: REVISA_CAMPOS, fieldErrors: { starts_at: "Esa fecha ya pasó." } };
  }

  const { supabase } = await requireUser();
  // owner_id lo pone la base de datos (default auth.uid()) y RLS lo verifica.
  const { data, error } = await supabase
    .from("events")
    .insert({ ...parsed.data, ...diseno.data })
    .select("id")
    .single();

  if (error || !data) return { error: "No se pudo crear el evento. Intenta de nuevo." };

  redirect(`/panel/eventos/${data.id}`);
}

// El id del evento llega "amarrado" con .bind() desde la página de edición.
export async function updateEvent(
  eventId: string,
  _prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  if (!z.uuid().safeParse(eventId).success) return { error: "Evento no válido." };

  const parsed = readForm(formData);
  if (!parsed.success) return conErrores(parsed.error);

  const { supabase } = await requireUser();
  // RLS solo deja editar eventos propios. Si el evento es de otra persona,
  // simplemente no se actualiza ninguna fila.
  const { data, error } = await supabase
    .from("events")
    .update(parsed.data)
    .eq("id", eventId)
    .select("id");

  if (error) return { error: "No se pudo guardar. Intenta de nuevo." };
  if (!data || data.length === 0) return { error: "No encontramos ese evento." };

  return { message: "Cambios guardados ✅" };
}

// Pestaña "Diseño": tipo de evento, estilo y Personalización avanzada.
// Los ajustes llegan como JSON en "theme_overrides" y validarAjustes
// (lib/temas.ts) revisa que todo sea de las listas y que se lea bien.
export async function updateDesign(
  eventId: string,
  _prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  if (!z.uuid().safeParse(eventId).success) return { error: "Evento no válido." };

  const parsed = disenoSchema.safeParse({
    event_type: formData.get("event_type"),
    theme: formData.get("theme"),
  });
  if (!parsed.success) return conErrores(parsed.error);

  let crudo: unknown = {};
  try {
    crudo = JSON.parse(String(formData.get("theme_overrides") ?? "{}"));
  } catch {
    return { error: "No pudimos leer tu diseño. Recarga la página e intenta de nuevo." };
  }
  const ajustes = validarAjustes(parsed.data.theme, crudo);
  if (!ajustes.success) {
    return { error: ajustes.error.issues[0]?.message ?? "Revisa tu diseño." };
  }

  const { supabase } = await requireUser();
  // RLS: solo cambia si el evento es tuyo.
  const { data, error } = await supabase
    .from("events")
    .update({ ...parsed.data, theme_overrides: ajustes.data })
    .eq("id", eventId)
    .select("id");
  if (error) return { error: "No se pudo guardar. Intenta de nuevo." };
  if (!data || data.length === 0) return { error: "No encontramos ese evento." };

  return { message: "Diseño guardado ✅" };
}

// Publicar el evento (issue #27): desde aquí los invitados ya pueden entrar
// y en el panel aparecen el link y el código. Solo pedimos la fecha (los
// regalos son opcionales). La página muestra lo mismo; aquí se vuelve a
// revisar por si alguien se salta el botón.
export async function publishEvent(eventId: string) {
  if (!z.uuid().safeParse(eventId).success) return;

  const { supabase } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("starts_at")
    .eq("id", eventId)
    .maybeSingle();
  if (!event?.starts_at) return;

  // RLS: solo cambia si el evento es tuyo.
  await supabase.from("events").update({ status: "published" }).eq("id", eventId);
  refresh();
}

// Regresar a borrador: los invitados ven "Muy pronto" hasta que vuelvas a
// publicar. No se borra nada (regalos, apartados y confirmaciones siguen).
export async function unpublishEvent(eventId: string) {
  if (!z.uuid().safeParse(eventId).success) return;

  const { supabase } = await requireUser();
  await supabase.from("events").update({ status: "draft" }).eq("id", eventId);
  refresh();
}

// Genera un código de acceso nuevo. El anterior deja de servir al instante.
// Todo lo hace la función regenerate_access_code() de la base de datos
// (migración 0003): crea el código, sube la versión y revisa que seas el dueño.
export async function regenerateAccessCode(eventId: string) {
  if (!z.uuid().safeParse(eventId).success) return;

  const { supabase } = await requireUser();
  await supabase.rpc("regenerate_access_code", { p_event_id: eventId });
  refresh();
}

// Borra el evento y TODO lo que cuelga de él: configuración, regalos,
// apartados y confirmaciones (on delete cascade en la base de datos).
export async function deleteEvent(eventId: string) {
  if (!z.uuid().safeParse(eventId).success) return;

  const { supabase } = await requireUser();
  await supabase.from("events").delete().eq("id", eventId);
  redirect("/panel");
}
