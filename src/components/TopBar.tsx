import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { colors, space } from '../lib/theme';
import { Icon, T, tap } from './ui';

export function TopBar({ title, color = colors.ink }: { title?: string; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), marginBottom: space(5) }}>
      <Pressable
        onPress={() => {
          tap();
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
        hitSlop={12}
        accessibilityLabel="Volver"
        style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: color, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="arrow-back" size={20} color={color} />
      </Pressable>
      {title ? (
        <T v="h" color={color}>
          {title}
        </T>
      ) : null}
    </View>
  );
}
