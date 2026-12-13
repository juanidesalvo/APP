import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { AppState, Publicacion } from './types';

const KEY = 'revende:v1';
export const LIMITE_GRATIS = 5;

type Store = AppState & {
  ready: boolean;
  agregar: (p: Publicacion) => void;
  actualizar: (id: string, cambios: Partial<Publicacion>) => void;
  borrar: (id: string) => void;
  activarPro: () => void;
  volverAGratis: () => void;
  setPerfil: (c: Partial<Pick<AppState, 'nombre' | 'bienvenida' | 'meta'>>) => void;
  resetAll: () => void;
  usadasEsteMes: number;
  quedanGratis: number;
  puedeCrear: boolean;
};

const initial: AppState = { publicaciones: [], plan: 'gratis', uso: {}, nombre: '', bienvenida: false, meta: 150000 };
const Ctx = createContext<Store | null>(null);

export const mesActual = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...initial, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = (fn: (s: AppState) => AppState) =>
    setState((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });

  const usadasEsteMes = state.uso[mesActual()] ?? 0;
  const quedanGratis = Math.max(0, LIMITE_GRATIS - usadasEsteMes);

  const value: Store = {
    ...state,
    ready,
    usadasEsteMes,
    quedanGratis,
    puedeCrear: state.plan === 'pro' || quedanGratis > 0,
    agregar: (p) =>
      update((s) => ({
        ...s,
        publicaciones: [p, ...s.publicaciones],
        uso: { ...s.uso, [mesActual()]: (s.uso[mesActual()] ?? 0) + 1 },
      })),
    actualizar: (id, cambios) =>
      update((s) => ({ ...s, publicaciones: s.publicaciones.map((p) => (p.id === id ? { ...p, ...cambios } : p)) })),
    borrar: (id) => update((s) => ({ ...s, publicaciones: s.publicaciones.filter((p) => p.id !== id) })),
    activarPro: () => update((s) => ({ ...s, plan: 'pro' })),
    volverAGratis: () => update((s) => ({ ...s, plan: 'gratis' })),
    setPerfil: (c) => update((s) => ({ ...s, ...c })),
    resetAll: () => update(() => initial),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fuera de StoreProvider');
  return s;
}
