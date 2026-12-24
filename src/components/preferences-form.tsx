"use client";

import { useActionState, useEffect, useState } from "react";
import { savePreferences } from "@/app/actions";
import { Submit } from "./submit";

type Props = {
  topics: { id: string; name: string; hint: string }[];
  selected?: string[];
  aiConsent?: boolean;
  /** Las notas con IA son de Premium. */
  aiAvailable?: boolean;
  from: "empezar" | "cuenta";
};

export function PreferencesForm({ topics, selected = [], aiConsent = false, aiAvailable = false, from }: Props) {
  const [message, action] = useActionState(savePreferences, "");
  const [chosen, setChosen] = useState(selected);
  const [consent, setConsent] = useState(selected.length > 0);
  const [ai, setAi] = useState(aiConsent);
  const [zone, setZone] = useState("");
  useEffect(() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);

  return (
    <form action={action} className="grid gap-6">
      <input type="hidden" name="timeZone" value={zone} />
      <input type="hidden" name="from" value={from} />
      <fieldset>
        <legend className="mb-3 font-bold">Temas</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {topics.map((t) => (
            <label key={t.id} className="choice">
              <input type="checkbox" name="topics" value={t.id} checked={chosen.includes(t.id)}
                onChange={(e) => setChosen(e.target.checked ? [...chosen, t.id] : chosen.filter((x) => x !== t.id))} />
              <span><span className="block font-bold">{t.name}</span><span className="text-muted">{t.hint}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      {chosen.length > 0 && (
        <label className="check">
          <input type="checkbox" name="topicsConsent" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>Permito que Christigo guarde estos temas para elegir mis lecturas. Pueden dar pistas sobre mis creencias, y puedo borrarlos cuando quiera.</span>
        </label>
      )}
      {aiAvailable && (
        <label className="check">
          <input type="checkbox" name="aiConsent" checked={ai} onChange={(e) => setAi(e.target.checked)} />
          <span>Opcional: quiero notas escritas con IA. Se envía el tema de la lectura a un proveedor de IA que no lo conserva, sin mi nombre ni mi correo.</span>
        </label>
      )}

      {message && message !== "ok" && <p role="alert" className="font-bold text-ribbon">{message}</p>}
      {message === "ok" && <p role="status" className="font-bold">Preferencias guardadas.</p>}

      <div className="flex flex-wrap gap-3">
        <Submit pending="Guardando">{from === "empezar" ? "Guardar y empezar" : "Guardar preferencias"}</Submit>
        {from === "empezar" && <Submit plain name="skip" value="1">Empezar sin elegir</Submit>}
      </div>
    </form>
  );
}
