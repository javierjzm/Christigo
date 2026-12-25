import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { Row, SwitchRow } from "@/components/row";
import { Block, StackScreen } from "@/components/screen";
import { Txt } from "@/components/text";
import type { Answers } from "@/data/quiz";
import { noticeText } from "@/lib/daily";
import { useReader } from "@/lib/reader";
import { cancelReminders, enableReminder, readReminder, type Reminder } from "@/lib/reminders";
import { useDaily } from "@/lib/use-daily";
import { formatTime } from "@/lib/use-reminder";
import { useTheme } from "@/theme";

/** Hora propuesta según el momento elegido en el cuestionario. */
const SUGGESTED: Record<NonNullable<Answers["rhythm"]>, Reminder> = {
  manana: { hour: 8, minute: 0 }, mediodia: { hour: 14, minute: 0 }, noche: { hour: 21, minute: 30 }, libre: { hour: 9, minute: 0 },
};

export default function ReminderScreen() {
  const theme = useTheme();
  const { step, turn } = useDaily();
  const [on, setOn] = useState(false);
  const [time, setTime] = useState<Reminder>({ ...SUGGESTED[useReader().answers.rhythm ?? "libre"], show: true });
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    void readReminder().then((saved) => { if (saved) { setTime(saved); setOn(true); } }).catch(() => {});
  }, []);

  const enable = async (reminder: Reminder) => {
    setTime(reminder);
    const allowed = await enableReminder(reminder).catch(() => false);
    setOn(allowed);
    setDenied(!allowed);
  };
  const toggle = async (value: boolean) => {
    if (value) return enable(time);
    setOn(false);
    await cancelReminders();
  };
  const notice = noticeText({ key: step.key, turn: Math.min(turn, 2) }, time.show ?? false);
  const value = new Date(2026, 0, 1, time.hour, time.minute);
  const pick = (date?: Date) => { if (date) void enable({ ...time, hour: date.getHours(), minute: date.getMinutes() }); };

  if (Platform.OS === "web") return <StackScreen><Block><Txt>Los recordatorios funcionan en el teléfono.</Txt></Block></StackScreen>;
  return (
    <StackScreen>
      <SwitchRow title="Avisarme cada día" detail="Uno al día, a tu hora. Si ya has leído, no suena." value={on} onChange={(v) => void toggle(v)} />
      {on && (Platform.OS === "ios"
        ? <DateTimePicker mode="time" display="spinner" value={value} themeVariant={theme.scheme} onChange={(_event, date) => pick(date)} />
        : <Row title="Hora" value={formatTime(time.hour, time.minute)}
            onPress={() => DateTimePickerAndroid.open({ mode: "time", is24Hour: true, value, onChange: (event, date) => { if (event.type === "set") pick(date); } })} />)}
      <SwitchRow title="Enseñar el versículo" detail="Se ve también con el teléfono bloqueado." value={time.show ?? false} onChange={(show) => { if (on) void enable({ ...time, show }); else setTime({ ...time, show }); }} />
      <Block>
        <Txt variant="heading">Así llega</Txt>
        <View style={[styles.notice, { backgroundColor: theme.panel }]} accessible>
          <Txt variant="strong">{notice.title}</Txt>
          <Txt>{notice.body}</Txt>
        </View>
        <Txt>Si no lo lees, vuelve al día siguiente y al otro; con «Enseñar el versículo» encendido, primero trae su contexto y después una pregunta. Luego pasa al próximo.</Txt>
        <Txt variant="small">Los avisos se crean en este teléfono. Si pasas dos semanas sin abrir Christigo, paran solos.</Txt>
        {denied && (
          <>
            <Txt accessibilityRole="alert">El teléfono no permite avisos de Christigo. Puedes activarlos en los ajustes del sistema.</Txt>
            <Button kind="soft" onPress={() => void Linking.openSettings()}>Abrir ajustes</Button>
          </>
        )}
      </Block>
    </StackScreen>
  );
}

const styles = StyleSheet.create({ notice: { borderRadius: 20, padding: 16, gap: 3 } });
