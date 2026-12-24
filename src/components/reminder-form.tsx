"use client";

import { useEffect, useState, useTransition } from "react";
import { disableReminder, enableReminder, testReminder } from "@/app/actions";

export function ReminderForm({ hour, publicKey }: { hour: number | null; publicKey: string }) {
  const [supported, setSupported] = useState(true);
  const [selected, setSelected] = useState(hour ?? 9);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => setSupported("serviceWorker" in navigator && "PushManager" in window && "Notification" in window), []);

  const run = (task: () => Promise<string>) => start(async () => {
    try {
      setMessage(await task());
    } catch {
      setMessage("El navegador no ha podido activar los avisos. Comprueba la conexión y los permisos.");
    }
  });

  const enable = () => run(async () => {
    if ((await Notification.requestPermission()) !== "granted") {
      return "El navegador tiene los avisos bloqueados. Puedes permitirlos en los ajustes del sitio.";
    }
    await navigator.serviceWorker.register("/sw.js");
    const registration = await navigator.serviceWorker.ready;
    const device = (await registration.pushManager.getSubscription())
      ?? (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey }));
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const ok = await enableReminder({ hour: selected, timeZone, device: JSON.parse(JSON.stringify(device)) });
    return ok ? "Recordatorio guardado." : "Este navegador usa un servicio de avisos que Christigo no admite.";
  });

  if (!supported) {
    return <p>Este navegador no admite avisos. En iPhone, añade Christigo a la pantalla de inicio y ábrelo desde ahí.</p>;
  }
  return (
    <div className="grid justify-items-start gap-4">
      <p>Un aviso al día como mucho, a la hora que elijas. Si ya has leído, no llega.</p>
      <label className="grid gap-1 font-bold">Hora
        <select className="field font-normal" value={selected} onChange={(e) => setSelected(Number(e.target.value))}>
          {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>)}
        </select>
      </label>
      <div className="flex flex-wrap gap-3">
        <button className="btn" onClick={enable} disabled={pending}>{hour === null ? "Activar recordatorio" : "Guardar hora"}</button>
        {hour !== null && (
          <>
            <button className="btn btn-plain" disabled={pending} onClick={() => run(async () =>
              (await testReminder()) ? "Aviso de prueba enviado." : "No se ha podido enviar. Guarda la hora otra vez para volver a registrar este dispositivo.")}>
              Enviar aviso de prueba
            </button>
            <button className="btn btn-plain" disabled={pending} onClick={() => run(async () => {
              await disableReminder();
              return "Recordatorio desactivado.";
            })}>Desactivar</button>
          </>
        )}
      </div>
      {message && <p role="status" className="font-bold">{message}</p>}
    </div>
  );
}
