import { router, Stack, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { type TextInstance } from "react-native";
import { Button } from "@/components/button";
import { Quiz } from "@/components/quiz";
import { QuizQuestion } from "@/components/quiz-question";
import { Block, StackScreen } from "@/components/screen";
import { ErrorNote } from "@/components/state";
import { say } from "@/components/toast";
import { chosenIn, stepByKey, withChoice, type Given, type Step } from "@/lib/quiz-steps";
import { useFinishQuiz, useReader } from "@/lib/reader";
import { useTalk } from "@/lib/talk";

const close = () => { if (router.canGoBack()) router.back(); else router.replace("/hoy"); };

/** Con "pregunta" se cambia una sola respuesta. Sin ella, se repasa el cuestionario entero. */
export default function ChangeAnswersScreen() {
  const { pregunta } = useLocalSearchParams<{ pregunta?: string }>();
  const { answers, topics } = useReader();
  const talk = useTalk();
  const step = stepByKey(pregunta ?? "");
  if (step) return <One step={step} start={{ answers, topics }} />;
  return <Quiz start={{ answers, topics }} onBack={close} onDone={() => { talk.reset(); close(); say("Respuestas cambiadas"); }} />;
}

function One({ step, start }: { step: Step; start: Given }) {
  const { source } = useReader();
  const finish = useFinishQuiz();
  const [given, setGiven] = useState(start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const title = useRef<TextInstance>(null);
  const save = async (values: Given) => {
    setBusy(true);
    setError(null);
    try {
      // Sigue donde estuviera: en la cuenta, en el teléfono o solo para hoy.
      await finish(values.answers, values.topics, source === "account" || source === "phone");
      close();
      say("Respuesta cambiada");
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };
  const before = chosenIn(start, step.key);
  const now = chosenIn(given, step.key);
  return (
    <StackScreen>
      <Stack.Screen options={{ title: step.short }} />
      <Block gap={14}>
        <QuizQuestion step={step} chosen={now} onChange={(ids) => setGiven(withChoice(given, step, ids))} titleRef={title} />
        <ErrorNote error={error} />
        <Button busy={busy} disabled={now.join() === before.join()} onPress={() => void save(given)}>Guardar cambio</Button>
        {before.length > 0 && <Button kind="text" disabled={busy} onPress={() => void save(withChoice(given, step, []))}>Quitar esta respuesta</Button>}
      </Block>
    </StackScreen>
  );
}
