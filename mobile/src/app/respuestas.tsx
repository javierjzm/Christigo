import { router } from "expo-router";
import { Button } from "@/components/button";
import { Row } from "@/components/row";
import { Block, StackScreen } from "@/components/screen";
import { ErrorNote } from "@/components/state";
import { Txt } from "@/components/text";
import { say } from "@/components/toast";
import { labelsIn, STEPS } from "@/lib/quiz-steps";
import { usePremium } from "@/lib/queries";
import { useForgetAnswers, useReader } from "@/lib/reader";
import { useTalk } from "@/lib/talk";

const WHERE = { account: "Están guardadas en tu cuenta.", phone: "Están guardadas solo en este teléfono.", today: "Valen solo para hoy. No están guardadas en tu cuenta.", none: "" };

/** Todo lo contestado en el cuestionario, para verlo, cambiarlo de una en una o borrarlo. */
export default function AnswersScreen() {
  const { answers, topics, source } = useReader();
  const forget = useForgetAnswers();
  const talk = useTalk();
  const premium = usePremium();
  const given = { answers, topics };
  return (
    <StackScreen>
      <Block>
        <Txt>{source === "none" ? "No has contestado nada." : `Con esto adapto lo que te propongo leer${premium ? " y cómo te contesto" : ""}. ${WHERE[source]}`}</Txt>
        <Button kind={source === "none" ? "main" : "soft"} onPress={() => router.push("/cambiar")}>{source === "none" ? "Contestar el cuestionario" : "Repasar el cuestionario entero"}</Button>
      </Block>
      {source !== "none" && (
        <>
          {STEPS.map((step) => <Row key={step.key} title={step.short} detail={labelsIn(given, step).join(", ") || "Sin contestar"} onPress={() => router.push({ pathname: "/cambiar", params: { pregunta: step.key } })} />)}
          <Block>
            <ErrorNote error={forget.error} />
            <Button kind="danger" busy={forget.isPending} onPress={() => forget.mutate(undefined, { onSuccess: () => { talk.reset(); say("Respuestas borradas"); } })}>Borrar todas las respuestas</Button>
          </Block>
        </>
      )}
    </StackScreen>
  );
}
