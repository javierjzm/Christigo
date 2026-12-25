import type { Metadata } from "next";
import { PublicPage } from "@/components/public-page";
import { CONTACT } from "@/content/contact";

export const metadata: Metadata = { title: "Ayuda" };

const QUESTIONS = [
  ["Quiero cancelar Premium", "En la app, entra en «Tú», toca «Premium» y después «Cancelar suscripción». Se abren los ajustes de Apple, que es quien cobra. También puedes hacerlo sin la app: en el iPhone, abre «Ajustes», toca tu nombre y después «Suscripciones». Conservas Premium hasta el final de lo pagado."],
  ["Quiero que me devuelvan el dinero", "Las devoluciones las decide Apple, porque el cobro es suyo. Se piden en reportaproblem.apple.com, con la misma cuenta de Apple con la que pagaste."],
  ["He pagado y no veo Premium", "En la pantalla de los planes, abajo del todo, toca «Restaurar compras». Tienes que usar la misma cuenta de Apple con la que pagaste."],
  ["He cambiado de teléfono", "Entra con tu correo y tu contraseña y tendrás tus conversaciones y tu viaje. Si compraste sin crear cuenta, toca «Restaurar compras»: recuperas Premium, pero no lo que guardaste en el otro teléfono. Para no perderlo, pon antes un correo en «Tú», «Poner correo y contraseña»."],
  ["He olvidado la contraseña", "En la app, al entrar, toca «He olvidado la contraseña» y te mandamos un enlace para elegir otra. Si no te llega, mira en el correo no deseado."],
  ["Quiero la letra más grande", "En la app, entra en «Tú» y toca «Letra y voz»."],
  ["Quiero borrar mis datos", "En la app, entra en «Tú», toca «Tu cuenta» y después «Borrar la cuenta». Si compraste sin crear cuenta, son «Tus datos» y «Borrar mis datos». Cancela antes Premium: Apple sigue cobrando aunque borres la cuenta."],
  ["La IA me ha contestado algo inadecuado", "Toca «Informar», debajo de la respuesta, y la revisaremos. La IA puede equivocarse. Los versículos salen siempre de la Biblia de la app, no los escribe ella."],
] as const;

export default function Help() {
  return (
    <PublicPage>
      <h1>Ayuda</h1>
      <div className="mt-8 grid gap-8 text-lg">
        {QUESTIONS.map(([question, answer]) => (
          <section key={question}>
            <h2>{question}</h2>
            <p className="mt-2">{answer}</p>
          </section>
        ))}
        <section>
          <h2>Es otra cosa</h2>
          <p className="mt-2">Escríbenos a <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. Si algo no funciona, cuéntanos qué teléfono tienes y qué estabas haciendo.</p>
        </section>
      </div>
    </PublicPage>
  );
}
