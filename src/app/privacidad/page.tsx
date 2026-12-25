import type { Metadata } from "next";
import { connection } from "next/server";
import { PublicPage } from "@/components/public-page";
import { CONTACT } from "@/content/contact";
import { legalOwner, webOpen } from "@/lib/site";

export const metadata: Metadata = { title: "Privacidad" };

export default async function Privacy() {
  // Lo que depende del servidor se lee al pedir la página, no al compilar.
  await connection();
  const owner = legalOwner();
  return (
    <PublicPage>
      <div className="grid gap-4 text-lg [&_h2]:mt-4">
        <h1>Cómo tratamos tus datos</h1>
        <h2>Quién es el responsable</h2>
        <p>{(owner ?? "Christigo").replace(/\.$/, "")}. Para cualquier duda o petición sobre tus datos, escribe a <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
        <h2>Qué guardamos</h2>
        <p>Tu nombre, tu correo y una versión cifrada de tu contraseña. También tus lecturas, pasajes guardados, avance en el viaje y, si la tienes, el estado de tu suscripción. Cada vez que entras anotamos la dirección de internet (IP) y el tipo de aparato, por seguridad. Si usas la app sin cuenta, todo eso se queda en tu teléfono.</p>
        <p>Si contratas Premium sin crear cuenta, te hacemos una sin nombre ni correo, que solo se abre desde tu teléfono. Puedes ponerle correo y contraseña, o borrarla, en «Tú».</p>
        <h2>Temas y respuestas del principio</h2>
        <p>Los temas que eliges y las respuestas del cuestionario de la app (qué te trae, cómo llevas estas semanas, tu relación con la fe, tu tradición y cómo quieres que te respondamos) pueden revelar tus creencias, un dato especialmente protegido. Puedes saltarte cualquiera. Solo los guardamos en tu cuenta si nos das permiso, y puedes borrarlos cuando quieras.</p>
        <p>Cada lectura del historial conserva el tema con el que se eligió. El historial se borra con la cuenta.</p>
        <h2>Inteligencia artificial</h2>
        <p>Es opcional y necesita tu permiso. Las peticiones pasan por OpenRouter, una empresa de Estados Unidos, que las entrega a un proveedor con dos condiciones: no conservarlas y no usarlas para entrenar modelos.</p>
        <p>Si activas las notas con IA, enviamos el tema de la lectura y varios pasajes posibles. Si usas las conversaciones, enviamos lo que escribes, los mensajes anteriores de esa conversación, el pasaje sobre el que preguntas y, para adaptar la respuesta, tus temas y tus respuestas del principio, incluida tu relación con la fe si la has contado. Nunca añadimos tu nombre, tu correo ni tu historial de lecturas.</p>
        <p>Las conversaciones se guardan en tu cuenta para que puedas volver a ellas. Puedes borrarlas una a una, o todas a la vez si retiras el permiso, que borra también los recuerdos y las lecturas a medida. Si nos avisas de una respuesta inadecuada, guardamos ese texto para revisarlo, y se queda hasta que borres la cuenta.</p>
        <p>Con otro permiso, apagado al principio, Christigo recuerda hasta ocho frases cortas de lo que cuentas en las conversaciones, como que lees por la noche. Para eso enviamos cada mensaje a la misma IA, y las frases acompañan a tus siguientes preguntas. Las ves, las corriges y las borras una a una. Un filtro descarta lo que trate de crisis, violencia, salud, vida sexual o nombres propios. Puede fallar: si ves algo que no quieres, bórralo. Al retirar el permiso se borra todo.</p>
        <p>Si pides lecturas a medida, enviamos solo lo que escribes en ese momento. Guardamos las lecturas, su título y una frase con el motivo de cada una, que puede dar pistas de lo que contaste. Lo que escribiste no se guarda.</p>
        <p>Anotamos cuánto usas la IA cada día y lo que cuesta, sin ningún texto.</p>
        <h2>Pagos y avisos</h2>
        <p>En la app de iPhone cobra Apple. Nos dice qué plan tienes, hasta cuándo, si se renueva y si se ha devuelto, con un número de compra; no nos da tu nombre, tu correo ni tu tarjeta. Si borras tus datos, la suscripción de Apple sigue hasta que la canceles en Apple.</p>
        {webOpen() && <p>En la web, Stripe gestiona los pagos y Christigo no ve tu tarjeta; los recordatorios pasan por el servicio de avisos de tu navegador.</p>}
        <p>En la app, los avisos se crean en tu teléfono y no salen de él. Los que llevan ofertas de Premium solo llegan si los activas, uno a la semana como mucho, y se apagan en «Tú», «Aviso diario».</p>
        <h2>Dónde están y cuánto duran</h2>
        <p>Se guardan en un servidor de la empresa alemana Hetzner, dentro de la Unión Europea, hasta que borres la cuenta. Las copias de seguridad, que sirven para recuperarnos de una avería, tardan hasta 30 días más en desaparecer.</p>
        <p>Los correos para confirmar tu dirección o cambiar la contraseña los entrega una empresa de envío, que recibe tu dirección y el mensaje.</p>
        <p>Usamos tus datos para darte lo que pides en la app y para cobrar Premium. Para tus creencias y para la IA, solo con el permiso que tú das y puedes retirar.</p>
        <h2>Lo que puedes hacer</h2>
        <p>Desde tu cuenta puedes descargar tus datos, cambiar tus permisos o borrar la cuenta entera. No vendemos datos ni enseñamos anuncios de otras empresas.</p>
        <p>También puedes pedirnos que corrijamos algo, que dejemos de usarlo o que te expliquemos cómo lo tratamos. Si crees que no lo hacemos bien, puedes reclamar ante la autoridad de protección de datos de tu país.</p>
      </div>
    </PublicPage>
  );
}
