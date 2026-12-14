import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Campo, Error } from '../components/Campo';
import { Encabezado } from '../components/Mercado';
import { Button, Screen, T, useToast } from '../components/ui';
import { useAuth } from '../lib/auth';
import { colors, space } from '../lib/theme';

export default function Login() {
  const auth = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const entrar = async () => {
    setCargando(true);
    const e = await auth.entrar(email, password);
    setCargando(false);
    if (e) return setError(e);
    router.replace('/');
  };
  const recuperar = async () => {
    const e = await auth.recuperar(email);
    if (e) setError('Escribí tu mail arriba y tocá de nuevo "Me olvidé la contraseña".');
    else toast.show('Te mandamos un mail para cambiarla.');
  };

  return (
    <Screen bg="#fff" pad={false} footer={<Button title={cargando ? 'Entrando…' : 'Iniciar sesión'} disabled={cargando} onPress={entrar} />}>
      <Encabezado titulo="" />
      <View style={{ paddingHorizontal: space(6) }}>
        <T v="display">Hola de nuevo</T>
        <T v="body" color={colors.muted} style={{ marginTop: space(2), marginBottom: space(6) }}>Entrá para ver tus mensajes, compras y ventas.</T>
        <Error texto={error} />
        <Campo label="Mail" icon="mail-outline" value={email} onChangeText={setEmail} placeholder="tu@mail.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
        <Campo label="Contraseña" icon="lock-closed-outline" value={password} onChangeText={setPassword} placeholder="Tu contraseña" secreto autoComplete="current-password" textContentType="password" onSubmitEditing={entrar} />
        <Pressable onPress={recuperar} style={{ alignSelf: 'flex-end', paddingVertical: space(1) }}>
          <T v="strong" color={colors.cobalto} style={{ fontSize: 14 }}>Me olvidé la contraseña</T>
        </Pressable>
        <Pressable onPress={() => router.replace('/registro')} style={{ alignSelf: 'center', padding: space(3), marginTop: space(6) }}>
          <T v="body" color={colors.muted}>¿No tenés cuenta? <T v="strong" color={colors.tomate}>Creala gratis</T></T>
        </Pressable>
      </View>
      {toast.node}
    </Screen>
  );
}
