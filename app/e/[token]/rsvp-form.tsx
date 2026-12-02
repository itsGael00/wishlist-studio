"use client";

import { useActionState, useState } from "react";
import { FormMessage, FieldError, fieldClass } from "@/components/ui";
import type { GuestRsvp } from "@/lib/invitado";
import type { GuestFormState } from "./actions";
import { conservarDatos } from "@/lib/conservar-datos";
import { botonChicoInv, botonInv, suaveInv } from "./estilos";

const OPTIONS: { value: GuestRsvp["status"]; label: string }[] = [
  { value: "yes", label: "Sí voy 🎉" },
  { value: "maybe", label: "Tal vez 🤔" },
  { value: "no", label: "No podré 😢" },
];

export const RSVP_LABEL: Record<GuestRsvp["status"], string> = {
  yes: "Sí vas",
  maybe: "Tal vez vas",
  no: "No podrás ir",
};

// Confirmar asistencia. Si ya confirmó, aparece lleno para que lo cambie.
export function RsvpForm({
  action,
  current,
  defaultName,
  allowCompanions,
  maxCompanions,
}: {
  action: (prev: GuestFormState, formData: FormData) => Promise<GuestFormState>;
  current: GuestRsvp | null;
  defaultName: string;
  allowCompanions: boolean;
  maxCompanions: number;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const e = state.fieldErrors ?? {}; // errores por campo
  const [status, setStatus] = useState<GuestRsvp["status"] | null>(current?.status ?? null);
  // Si ya respondió, primero ve su respuesta y un botón "Cambiar".
  const [editing, setEditing] = useState(current === null);

  // Cuando se guarda bien, cerramos el formulario y mostramos la respuesta.
  // (Patrón de React: ajustar estado cuando cambia otro valor, sin useEffect.)
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    if (state.message) setEditing(false);
  }

  if (current && !editing) {
    return (
      <div className="flex flex-col gap-3">
        <FormMessage message={state.message} />
        <p>
          <strong>{current.guest_name}</strong>: {RSVP_LABEL[current.status]}
          {current.status !== "no" && current.companions > 0 && (
            <> con {current.companions} acompañante{current.companions === 1 ? "" : "s"}</>
          )}
          .
        </p>
        {current.note && (
          <p className={`text-sm break-words whitespace-pre-line ${suaveInv}`}>
            “{current.note}”
          </p>
        )}
        <button
          type="button"
          className={`${botonChicoInv} self-start`}
          onClick={() => setEditing(true)}
        >
          Cambiar mi respuesta
        </button>
      </div>
    );
  }

  return (
    <form noValidate action={formAction} onSubmit={conservarDatos(formAction)} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Tu nombre *</span>
        <input
          name="name"
          required
          maxLength={80}
          autoComplete="name"
          defaultValue={current?.guest_name ?? defaultName}
          className={fieldClass(e.name)}
          aria-invalid={!!e.name}
        />
        <FieldError message={e.name} />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">¿Vas a ir? *</legend>
        <div className="grid grid-cols-3 gap-2">
          {OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`cursor-pointer rounded-inv-campo border px-2 py-3 text-center text-sm font-medium ${
                status === option.value
                  ? "border-inv-boton bg-inv-boton text-inv-boton-letra"
                  : "border-inv-texto/30 hover:border-inv-boton"
              }`}
            >
              <input
                type="radio"
                name="status"
                value={option.value}
                required
                checked={status === option.value}
                onChange={() => setStatus(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
        <FieldError message={e.status} />
      </fieldset>

      {/* RF-21: el campo solo existe si el anfitrión permite acompañantes. */}
      {allowCompanions && status !== "no" && (
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">¿Cuántos acompañantes llevas?</span>
          <select
            name="companions"
            defaultValue={Math.min(current?.companions ?? 0, maxCompanions)}
            className={fieldClass(e.companions)}
            aria-invalid={!!e.companions}
          >
            {Array.from({ length: maxCompanions + 1 }, (_, n) => (
              <option key={n} value={n}>
                {n === 0 ? "Solo yo" : `${n} acompañante${n === 1 ? "" : "s"}`}
              </option>
            ))}
          </select>
          <FieldError message={e.companions} />
        </label>
      )}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Mensaje (opcional)</span>
        <textarea
          name="note"
          maxLength={500}
          rows={2}
          defaultValue={current?.note ?? ""}
          placeholder="¡Felicidades!"
          className={fieldClass(e.note)}
          aria-invalid={!!e.note}
        />
        <FieldError message={e.note} />
      </label>

      <FormMessage error={state.error} />
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={`${botonInv} flex-1 py-3`}>
          {pending ? "Guardando…" : current ? "Guardar cambios" : "Confirmar"}
        </button>
        {current && (
          <button
            type="button"
            className={botonChicoInv}
            onClick={() => setEditing(false)}
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
