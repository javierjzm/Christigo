import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { IconButton } from "@/components/icon-button";
import { ErrorNote, Failure, Loading } from "@/components/state";
import { Txt } from "@/components/text";
import { MEMORY_LENGTH, MEMORY_LIMIT } from "@/data/plans";
import { useDeleteMemory, useEditMemory, useMe, useMemories, useMemoryConsent, type Memory } from "@/lib/queries";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

/** Lo que la IA recuerda: a la vista, y se corrige o se borra frase a frase. */
export default function MemoriesScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useMe().data?.profile;
  if (!profile) return null;
  return (
    <KeyboardAwareScrollView style={{ backgroundColor: theme.page }} contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 28 }]} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" bottomOffset={90}>
      {profile.memoryConsent ? <List /> : <Ask chat={profile.chatConsent} />}
    </KeyboardAwareScrollView>
  );
}

/** Apagado al principio: qué se guarda, qué no y cómo dar marcha atrás. */
function Ask({ chat }: { chat: boolean }) {
  const consent = useMemoryConsent();
  return (
    <>
      <Txt variant="heading">Ahora no recuerdo nada</Txt>
      <Txt>{`Si me dejas, guardo hasta ${MEMORY_LIMIT} frases cortas de lo que me cuentes al preguntar, para no empezar de cero cada día. Por ejemplo: «Lees por la noche, cuando los niños duermen».`}</Txt>
      <Txt>Un filtro descarta lo que trate de crisis, violencia, salud, vida sexual o nombres propios. Puede fallar: aquí lo ves todo y lo borras cuando quieras.</Txt>
      <Txt>Las frases pueden hablar de tus creencias. Van a la IA junto con tus preguntas, con las mismas condiciones: no se conservan ni sirven para entrenar.</Txt>
      {chat ? (
        <>
          <ErrorNote error={consent.error} />
          <Button busy={consent.isPending} onPress={() => consent.mutate(true)}>Permitir que recuerde</Button>
        </>
      ) : (
        <>
          <Txt variant="strong">Antes hace falta tu permiso para conversar con la IA.</Txt>
          <Button onPress={() => router.replace("/permisos")}>Ver los permisos</Button>
        </>
      )}
    </>
  );
}

function List() {
  const theme = useTheme();
  const list = useMemories();
  const consent = useMemoryConsent();
  const [editing, setEditing] = useState<string | null>(null);
  if (!list.data) return list.isError ? <Failure error={list.error} retry={() => void list.refetch()} /> : <Loading />;
  const stop = () => {
    const withdraw = () => consent.mutate(false);
    if (Platform.OS === "web") return withdraw();
    Alert.alert("¿Dejar de recordar?", "Se borra todo lo que recuerdo de ti. Tus conversaciones se quedan.", [
      { text: "Cancelar", style: "cancel" }, { text: "Borrar todo", style: "destructive", onPress: withdraw },
    ]);
  };
  const full = list.data.length >= MEMORY_LIMIT;
  return (
    <>
      <Txt>{list.data.length ? "Esto me ayuda a contestarte. Corrige o borra lo que quieras." : "Todavía nada. Cuando me cuentes algo tuyo al preguntar, lo verás aquí."}</Txt>
      {list.data.length > 0 && <Txt variant="strong">{`${list.data.length} de ${MEMORY_LIMIT} frases${full ? ". Borra alguna para que pueda recordar algo nuevo." : ""}`}</Txt>}
      {list.data.map((m) => (
        <View key={m.id} style={[styles.item, { borderColor: theme.line }]}>
          {editing === m.id ? <Edit memory={m} onClose={() => setEditing(null)} /> : <Shown memory={m} onEdit={() => setEditing(m.id)} />}
        </View>
      ))}
      <ErrorNote error={consent.error} />
      <Button kind="danger" busy={consent.isPending} onPress={stop}>Dejar de recordar y borrar todo</Button>
    </>
  );
}

function Shown({ memory, onEdit }: { memory: Memory; onEdit: () => void }) {
  const remove = useDeleteMemory();
  return (
    <>
      <Txt>{memory.text}</Txt>
      <View style={styles.tools}>
        <IconButton icon="compose" word="Corregir" label={`Corregir: ${memory.text}`} onPress={onEdit} />
        <IconButton icon="trash" word="Borrar" label={`Borrar: ${memory.text}`} disabled={remove.isPending} onPress={() => remove.mutate(memory.id)} />
      </View>
      <ErrorNote error={remove.error} />
    </>
  );
}

function Edit({ memory, onClose }: { memory: Memory; onClose: () => void }) {
  const edit = useEditMemory();
  const [text, setText] = useState(memory.text);
  const clean = text.trim();
  return (
    <View style={styles.edit}>
      <Field label="Corregir la frase" value={text} onChangeText={setText} multiline maxLength={MEMORY_LENGTH} autoFocus />
      <ErrorNote error={edit.error} />
      <Button busy={edit.isPending} disabled={clean.length < 3} onPress={() => (clean === memory.text ? onClose() : edit.mutate({ id: memory.id, text: clean }, { onSuccess: onClose }))}>Guardar</Button>
      <Button kind="text" onPress={onClose}>Cancelar</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: GUTTER, paddingTop: 10, gap: 16, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  item: { borderTopWidth: 1.5, paddingTop: 14, gap: 4 },
  tools: { flexDirection: "row", flexWrap: "wrap", marginLeft: -11 },
  edit: { gap: 12 },
});
