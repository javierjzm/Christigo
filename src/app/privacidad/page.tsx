import type { Metadata } from "next";
import { Logo } from "@/components/ui";

export const metadata: Metadata = { title: "Privacidad" };

export default function Privacy() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Logo href="/" />
      <main className="sheet mt-8 grid gap-4 text-lg [&_h2]:mt-4">
        <h1>Cómo tratamos tus datos</h1>
        <h2>Qué guardamos</h2>
        <p>Tu nombre, tu correo y una versión cifrada de tu contraseña. También tus lecturas, pasajes guardados, avance en los planes y, si la tienes, el estado de tu suscripción.</p>
        <h2>Temas y respuestas del principio</h2>
        <p>Los temas que eliges y las respuestas del cuestionario de la app (qué te trae, cómo llevas estas semanas, tu relación con la fe, tu tradición y cómo quieres que te respondamos) pueden revelar tus creencias, un dato especialmente protegido. Puedes saltarte cualquiera. Solo los guardamos en tu cuenta si nos das permiso, y puedes borrarlos cuando quieras.</p>
        <p>Cada lectura del historial conserva el tema con el que se eligió. El historial se borra con la cuenta.</p>
        <h2>Inteligencia artificial</h2>
        <p>Es opcional y necesita tu permiso. Las peticiones pasan por OpenRouter, que las entrega a un proveedor con dos condiciones: no conservarlas y no usarlas para entrenar modelos.</p>
        <p>Si activas las notas con IA, enviamos el tema de la lectura y varios pasajes posibles. Si usas las conversaciones, enviamos lo que escribes, los mensajes anteriores de esa conversación, el pasaje sobre el que preguntas y, para adaptar la respuesta, tus temas y tus respuestas del principio, incluida tu relación con la fe si la has contado. Nunca añadimos tu nombre, tu correo ni tu historial de lecturas.</p>
        <p>Las conversaciones se guardan en tu cuenta para que puedas volver a ellas. Puedes borrarlas una a una, o todas a la vez si retiras el permiso. Si nos avisas de una respuesta inadecuada, guardamos ese texto para revisarlo.</p>
        <h2>Pagos y avisos</h2>
        <p>Stripe gestiona los pagos y Christigo no ve tu tarjeta. Los recordatorios pasan por el servicio de avisos de tu navegador.</p>
        <h2>Lo que puedes hacer</h2>
        <p>Desde tu cuenta puedes descargar tus datos, cambiar tus permisos o borrar la cuenta entera. No vendemos datos ni usamos publicidad.</p>
      </main>
    </div>
  );
}
