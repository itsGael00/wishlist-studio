"use client";

import { useActionState, useState } from "react";
import type { EventFormState } from "./actions";
import { buttonClass, FormMessage, FieldError, fieldClass } from "@/components/ui";
import { conservarDatos } from "@/lib/conservar-datos";
import { Aviso } from "@/components/aviso";
import { FechaHora } from "@/components/fecha-hora";
import { SelectorDiseno } from "@/components/selector-diseno";

type Defaults = {
  title?: string;
  description?: string | null;
  location_text?: string | null;
  starts_at_local?: string;
};

// El mismo formulario sirve para crear y para editar.
export function EventForm({
  action,
  defaults = {},
  submitLabel,
  conDiseno = false,
}: {
  action: (prev: EventFormState, formData: FormData) => Promise<EventFormState>;
  defaults?: Defaults;
  submitLabel: string;
  // Solo al CREAR: elegir tipo de evento y estilo. (Al editar, eso vive en
  // la pestaña "Diseño".)
  conDiseno?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const e = state.fieldErrors ?? {}; // errores por campo
  // El título se ve en la vista previa mientras lo escribes.
  const [titulo, setTitulo] = useState(defaults.title ?? "");

  return (
    <form noValidate action={formAction} onSubmit={conservarDatos(formAction)} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Título *</span>
        <input
          name="title"
          required
          maxLength={120}
          defaultValue={defaults.title}
          placeholder="Cumpleaños de…"
          onChange={(ev) => setTitulo(ev.target.value)}
          className={fieldClass(e.title)}
          aria-invalid={!!e.title}
        />
        <FieldError message={e.title} />
      </label>
      <FechaHora defaultValue={defaults.starts_at_local} error={e.starts_at} />
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Lugar</span>
        <input
          name="location_text"
          maxLength={200}
          defaultValue={defaults.location_text ?? ""}
          className={fieldClass(e.location_text)}
          aria-invalid={!!e.location_text}
        />
        <FieldError message={e.location_text} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Descripción</span>
        <textarea
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={defaults.description ?? ""}
          className={fieldClass(e.description)}
          aria-invalid={!!e.description}
        />
        <FieldError message={e.description} />
      </label>
      {conDiseno && <SelectorDiseno titulo={titulo.trim() || "Tu evento"} />}
      <FormMessage error={state.error} />
      <Aviso state={state} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Guardando…" : submitLabel}
      </button>
    </form>
  );
}
