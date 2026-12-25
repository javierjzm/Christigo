import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Linking, StyleSheet, type TextInputInstance } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { ErrorNote } from "@/components/state";
import { Txt } from "@/components/text";
import { say } from "@/components/toast";
import { setOffer } from "@/lib/offer";
import { useMe } from "@/lib/queries";
import { SERVER } from "@/lib/server";
import { useSession } from "@/lib/session";
import { GUTTER, MAX_WIDTH, useTheme } from "@/theme";

const REASONS: Record<string, string> = {
  guardar: "Los versículos que guardes van a tu cuenta, para que no se pierdan si cambias de teléfono.",
  plan: "Si ya tienes Premium en tu cuenta, lo recuperas al entrar. Si no, después eliges el plan.",
  correo: "Lo que tienes ahora se queda igual: Premium, tu viaje y tus conversaciones.",
  unir: "Tu Premium, tus conversaciones y tus versículos guardados pasan a tu cuenta.",
  caducada: "Tu sesión ha caducado. Entra otra vez y sigues donde estabas: lo que has leído continúa en este teléfono.",
};

export default function SignInScreen() {
  const params = useLocalSearchParams<{ modo?: string; motivo?: string }>();
  const theme = useTheme();
  const session = useSession();
  const [creating, setCreating] = useState(params.modo === "crear");
  /** Compró sin cuenta: aquí le pone correo a lo que ya tiene, o lo lleva a una cuenta que ya tenía. */
  const guest = useMe().data?.guest ?? false;
  const reason = REASONS[guest ? (creating ? "correo" : "unir") : params.motivo ?? ""];
  const again = params.motivo === "caducada";
  const [name, setName] = useState("");
  const [email, setEmail] = useState(again ? session.expired ?? "" : "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const emailField = useRef<TextInputInstance>(null);
  const passwordField = useRef<TextInputInstance>(null);
  const complete = email.includes("@") && password.length >= (creating ? 8 : 1) && (!creating || name.trim() !== "");

  const submit = async () => {
    if (!complete || busy) return;
    setBusy(true);
    setError(null);
    // Quien viene de los planes vuelve a ellos: al entrar, la app empieza de nuevo por la entrada.
    if (params.motivo === "plan") setOffer(true);
    try {
      if (creating && guest) {
        await session.nameGuest(name.trim(), email.trim(), password);
        router.back();
        say("Guardado. Ya puedes entrar con tu correo en otro teléfono");
      } else if (creating) await session.signUp(name.trim(), email.trim(), password);
      else await session.signIn(email.trim(), password);
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };

  return (
    <KeyboardAwareScrollView style={{ backgroundColor: theme.page }} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled" bottomOffset={90}>
      <Txt variant="display">{again ? "Vuelve a entrar" : creating ? (guest ? "Correo y contraseña" : "Crear cuenta") : "Entrar"}</Txt>
      {reason && <Txt>{reason}</Txt>}
      {creating && (
        <Field label="Nombre" hint="Como quieres que te llamemos" value={name} onChangeText={setName} autoComplete="given-name" textContentType="givenName"
          maxLength={60} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => emailField.current?.focus()} />
      )}
      <Field ref={emailField} label="Correo" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address"
        autoComplete="email" textContentType="username" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => passwordField.current?.focus()} />
      <Field ref={passwordField} label="Contraseña" hint={creating ? "Ocho caracteres o más" : undefined} value={password} onChangeText={setPassword} secureTextEntry
        autoComplete={creating ? "new-password" : "current-password"} textContentType={creating ? "newPassword" : "password"} returnKeyType="go" onSubmitEditing={() => void submit()} />
      <ErrorNote error={error} />
      <Button busy={busy} disabled={!complete} onPress={() => void submit()}>{creating ? (guest ? "Guardar" : "Crear cuenta") : "Entrar"}</Button>
      {creating && <Button kind="text" onPress={() => void Linking.openURL(`${SERVER}/privacidad`)}>Cómo tratamos tus datos</Button>}
      {!creating && <Button kind="text" onPress={() => void Linking.openURL(`${SERVER}/recuperar`)}>He olvidado la contraseña</Button>}
      {again ? <Button kind="text" disabled={busy} onPress={() => { session.stayOut(); router.replace("/"); }}>Seguir sin entrar, solo para leer</Button>
        : <Button kind="text" onPress={() => { setCreating(!creating); setError(null); }}>{creating ? "Ya tengo cuenta" : guest ? "No tengo cuenta" : "Crear una cuenta nueva"}</Button>}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({ form: { paddingHorizontal: GUTTER, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", paddingTop: 8, paddingBottom: 40, gap: 18 } });
