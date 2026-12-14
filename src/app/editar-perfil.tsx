import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Campo } from '../components/Campo';
import { Avatar, Encabezado } from '../components/Mercado';
import { Button, Screen, T } from '../components/ui';
import { useAuth } from '../lib/auth';
import { colors, space } from '../lib/theme';

export default function EditarPerfil() {
  const auth = useAuth();
  const [nombre, setNombre] = useState(auth.user?.nombre ?? '');
  const [barrio, setBarrio] = useState(auth.user?.barrio ?? '');
  return (
    <Screen pad={false} footer={<Button title="Guardar cambios" onPress={async () => { await auth.actualizar({ nombre: nombre.trim(), barrio: barrio.trim() }); router.back(); }} />}>
      <Encabezado titulo="Datos personales" />
      <View style={{ paddingHorizontal: space(5) }}>
        <View style={{ alignItems: 'center', marginVertical: space(5) }}>
          <Avatar nombre={nombre || '?'} size={88} color={colors.tomate} />
          <T v="small" style={{ marginTop: space(2) }}>{auth.user?.email}</T>
        </View>
        <Campo label="Nombre y apellido" icon="person-outline" value={nombre} onChangeText={setNombre} />
        <Campo label="Barrio o ciudad" icon="location-outline" value={barrio} onChangeText={setBarrio} placeholder="Palermo, CABA" />
      </View>
    </Screen>
  );
}
