"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";

// Eliminar a un invitado (issue #18). La función host_remove_guest
// (migración 0008) hace todo junto:
// 1. Sus regalos apartados vuelven a estar disponibles.
// 2. Su sesión se borra: si vuelve a abrir el link, le pide el código.
// 3. Su confirmación de asistencia se borra.
// También revisa que el evento sea tuyo.
export async function deleteRsvp(eventId: string, rsvpId: string) {
  if (!z.uuid().safeParse(eventId).success || !z.uuid().safeParse(rsvpId).success) return;

  const { supabase } = await requireUser();
  await supabase.rpc("host_remove_guest", { p_event_id: eventId, p_rsvp_id: rsvpId });
  refresh();
}
