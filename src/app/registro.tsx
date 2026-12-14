import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Campo, Error } from '../components/Campo';
import { Encabezado } from '../components/Mercado';
import { Button, Screen, T } from '../components/ui';
import { useAuth } from '../lib/auth';
import { colors, space } from '../lib/theme';

export default function Registro() {
  const auth = useAuth();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [barrio, setBarrio] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [revisar, setRevisar] = useState(false);

  const crear = async () => {
    setCargando(true);
    const e = await auth.registrar({ nombre, email, password, barrio });
    setCargando(false);
    if (e) return setError(e);
    if (auth.modo === 'supabase') setRevisar(true);
    else router.replace('/');
  };

  if (revisar)
    return (
      <Screen bg="#fff">
        <View style={{ alignItems: 'center', paddingTop: space(20) }}>
          <T v="display" center>Revisá tu mail</T>
          <T v="body" center color={colors.muted} style={{ marginTop: space(3) }}>Te mandamos un link a {email} para confirmar tu cuenta.</T>
          <Button title="Ya lo confirmé" onPress={() => router.replace('/login')} style={{ alignSelf: 'stretch', marginTop: space(8) }} />
        </View>
      </Screen>
    );

  return (
    <Screen bg="#fff" pad={false} footer={<Button title={cargando ? 'Creando cuenta…' : 'Crear cuenta'} disabled={cargando} onPress={crear} />}>
      <Encabezado titulo="" />
      <View style={{ paddingHorizontal: space(6) }}>
        <T v="display">Creá tu cuenta</T>
        <T v="body" color={colors.muted} style={{ marginTop: space(2), marginBottom: space(6) }}>Es gratis. Comprá y vendé en minutos.</T>
        <Error texto={error} />
        <Campo label="Nombre y apellido" icon="person-outline" value={nombre} onChangeText={setNombre} placeholder="Juana Pérez" autoComplete="name" textContentType="name" />
        <Campo label="Mail" icon="mail-outline" value={email} onChangeText={setEmail} placeholder="tu@mail.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
        <Campo label="Barrio o ciudad" icon="location-outline" value={barrio} onChangeText={setBarrio} placeholder="Palermo, CABA" />
        <Campo label="Contraseña" icon="lock-closed-outline" value={password} onChangeText={setPassword} placeholder="Mínimo 6 caracteres" secreto autoComplete="new-password" textContentType="newPassword" onSubmitEditing={crear} />
        <Pressable onPress={() => router.replace('/login')} style={{ alignSelf: 'center', padding: space(3) }}>
          <T v="body" color={colors.muted}>¿Ya tenés cuenta? <T v="strong" color={colors.tomate}>Iniciá sesión</T></T>
        </Pressable>
      </View>
    </Screen>
  );
}
