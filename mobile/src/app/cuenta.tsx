import { useState } from "react";
import { View } from "react-native";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { Block, StackScreen } from "@/components/screen";
import { ErrorNote } from "@/components/state";
import { Txt } from "@/components/text";
import { exportData } from "@/lib/export-data";
import { useConfirmEmail, useMe } from "@/lib/queries";
import { useSession } from "@/lib/session";

export default function AccountScreen() {
  const me = useMe().data;
  const { signOut, deleteAccount } = useSession();
  const confirm = useConfirmEmail();
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"export" | "delete" | "leave" | null>(null);
  const [error, setError] = useState<{ from: string; cause: unknown } | null>(null);
  const run = async (name: "export" | "delete" | "leave", task: () => Promise<void>) => {
    setBusy(name);
    setError(null);
    try { await task(); } catch (cause) { setError({ from: name, cause }); }
    setBusy(null);
  };
  return (
    <StackScreen>
      <Block>
        <Txt variant="heading">{me?.name}</Txt>
        <Txt>{me?.email}</Txt>
        <Txt variant="small">Al cerrar sesión se apaga el aviso diario y se borran de este teléfono las marcas de los capítulos leídos. Tu viaje y tus versículos guardados siguen en tu cuenta.</Txt>
        <Button kind="soft" busy={busy === "leave"} onPress={() => void run("leave", signOut)}>Cerrar sesión</Button>
      </Block>
      {me?.confirmEmail && (
        <Block>
          <Txt variant="heading">Confirma tu correo</Txt>
          <Txt>{confirm.isSuccess ? `Enlace enviado a ${me.email}. Si no lo ves, mira en el correo no deseado.` : "Abre el enlace que te enviamos. Así podrás recuperar la cuenta si olvidas la contraseña."}</Txt>
          <ErrorNote error={confirm.error} />
          {!confirm.isSuccess && <Button kind="soft" busy={confirm.isPending} onPress={() => confirm.mutate(me.email)}>Enviar otro enlace</Button>}
        </Block>
      )}
      <Block>
        <Txt variant="heading">Tus datos</Txt>
        <Txt>Un archivo con lo que hay en tu cuenta: respuestas, avance del viaje, versículos guardados, conversaciones, lo que recuerdo de ti y lecturas para ti. Es un formato para ordenador: puedes enviártelo por correo.</Txt>
        {error?.from === "export" && <ErrorNote error={error.cause} />}
        <Button kind="soft" busy={busy === "export"} onPress={() => void run("export", exportData)}>Descargar mis datos</Button>
      </Block>
      <Block>
        <Txt variant="heading">Borrar la cuenta</Txt>
        <Txt>Se borran tus lecturas, guardados y conversaciones. Si tienes Premium, termina en ese momento y no se devuelve lo que quede por usar. No se puede deshacer.</Txt>
        {deleting ? (
          <View style={{ gap: 14 }}>
            <Field label="Contraseña" hint="Para confirmar que eres tú" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" />
            {error?.from === "delete" && <ErrorNote error={error.cause} />}
            <Button kind="danger" busy={busy === "delete"} disabled={!password} onPress={() => void run("delete", () => deleteAccount(password))}>Borrar mi cuenta</Button>
            <Button kind="text" onPress={() => { setDeleting(false); setPassword(""); setError(null); }}>Cancelar</Button>
          </View>
        ) : <Button kind="danger" onPress={() => setDeleting(true)}>Borrar la cuenta</Button>}
      </Block>
    </StackScreen>
  );
}
