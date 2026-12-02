"use client";

import { useActionState } from "react";
import { Aviso } from "@/components/aviso";
import { SelectorDiseno } from "@/components/selector-diseno";
import { buttonClass, FormMessage } from "@/components/ui";
import { conservarDatos } from "@/lib/conservar-datos";
import type { EventFormState } from "../../actions";

export function DesignForm({
  action,
  title,
  eventType,
  theme,
  overrides,
}: {
  action: (prev: EventFormState, formData: FormData) => Promise<EventFormState>;
  title: string;
  eventType: string;
  theme: string;
  overrides: unknown;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} onSubmit={conservarDatos(formAction)} className="flex flex-col gap-6">
      <SelectorDiseno
        titulo={title}
        tipoInicial={eventType}
        estiloInicial={theme}
        ajustesIniciales={overrides}
        conAvanzada
      />
      <FormMessage error={state.error} />
      <Aviso state={state} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Guardando…" : "Guardar diseño"}
      </button>
    </form>
  );
}
