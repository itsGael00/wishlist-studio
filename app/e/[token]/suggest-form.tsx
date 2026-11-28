"use client";

import { useActionState, useState } from "react";
import { buttonClass, FormMessage, FieldError, fieldClass } from "@/components/ui";
import { formatearPrecio } from "@/lib/precios";
import type { GuestFormState } from "./actions";
import { conservarDatos } from "@/lib/conservar-datos";

// "Sugerir un regalo" (RF-25). Empieza cerrado para no estorbar:
// la mayoría de invitados solo elige de la lista.
export function SuggestForm({
  action,
  defaultName,
  minPrice,
  maxPrice,
  remaining,
}: {
  action: (prev: GuestFormState, formData: FormData) => Promise<GuestFormState>;
  defaultName: string;
  minPrice: number;
  maxPrice: number;
  remaining: number; // sugerencias que le quedan (de 3)
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(action, {});
  const e = state.fieldErrors ?? {}; // errores por campo

  // Si se guardó bien, cerramos el formulario (mismo patrón que rsvp-form).
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    if (state.message) setOpen(false);
  }

  // La guía de precio del anfitrión, en palabras. 0 = sin límite de ese lado.
  const guia =
    minPrice > 0 && maxPrice > 0
      ? `de entre ${formatearPrecio(minPrice)} y ${formatearPrecio(maxPrice)}`
      : minPrice > 0
        ? `de al menos ${formatearPrecio(minPrice)}`
        : maxPrice > 0
          ? `de hasta ${formatearPrecio(maxPrice)}`
          : null;

  if (!open) {
    return (
      <div className="flex flex-col gap-3">
        <FormMessage message={state.message} />
        {remaining > 0 ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg border border-dashed border-pink-400 px-4 py-3 font-medium text-pink-700 hover:bg-pink-50 dark:text-pink-300 dark:hover:bg-pink-950/30"
          >
            ¿Quieres regalar algo que no está en la lista? Sugiérelo ✨
          </button>
        ) : (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Ya sugeriste 3 regalos, el máximo por persona.
          </p>
        )}
      </div>
    );
  }

  return (
    <form noValidate action={formAction} onSubmit={conservarDatos(formAction)} className="flex flex-col gap-3 rounded-lg border border-pink-200 p-4 dark:border-pink-900">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {guia && (
          <>
            Como guía, el anfitrión sugiere regalos <strong>{guia}</strong>, pero puedes poner otro
            precio.{" "}
          </>
        )}
        El regalo quedará apartado a tu nombre; los demás invitados solo verán que ya está
        apartado.
      </p>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">¿Qué regalo vas a llevar?</span>
        <input
          name="gift_name"
          required
          maxLength={120}
          placeholder="Una planta para su cuarto"
          className={fieldClass(e.giftName)}
          aria-invalid={!!e.giftName}
        />
        <FieldError message={e.giftName} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Precio aproximado (MXN, opcional)</span>
        <input
          name="price"
          inputMode="decimal"
          placeholder={minPrice > 0 ? String(minPrice) : "450"}
          className={fieldClass(e.price)}
          aria-invalid={!!e.price}
        />
        <FieldError message={e.price} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Detalles (opcional)</span>
        <textarea
          name="description"
          rows={2}
          maxLength={300}
          className={fieldClass(e.description)}
          aria-invalid={!!e.description}
        />
        <FieldError message={e.description} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Tu nombre</span>
        <input
          name="name"
          required
          maxLength={80}
          defaultValue={defaultName}
          autoComplete="name"
          className={fieldClass(e.name)}
          aria-invalid={!!e.name}
        />
        <FieldError message={e.name} />
      </label>
      <FormMessage error={state.error} />
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={`${buttonClass} flex-1`}>
          {pending ? "Guardando…" : "Sugerir y apartar"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:border-pink-500 dark:border-gray-700"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
