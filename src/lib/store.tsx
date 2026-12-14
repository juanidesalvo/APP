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
  toggleFav: (id: string) => void;
  toggleSeguir: (id: string) => void;
  enviar: (chat: string, texto: string, oferta?: number) => void;
  leer: (chat: string) => void;
  comprar: (producto: string, total: number) => string;
  buscar: (q: string) => void;
  borrarBusquedas: () => void;
  usadasEsteMes: number;
  quedanGratis: number;
  puedeCrear: boolean;
};

const initial: AppState = {
  publicaciones: [],
  plan: 'gratis',
  uso: {},
  nombre: '',
  bienvenida: false,
  meta: 150000,
  favoritos: [],
  siguiendo: [],
  chatsExtra: {},
  leidos: [],
  compras: [],
  busquedas: [],
};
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
    toggleFav: (id) => update((s) => ({ ...s, favoritos: s.favoritos.includes(id) ? s.favoritos.filter((x) => x !== id) : [id, ...s.favoritos] })),
    toggleSeguir: (id) => update((s) => ({ ...s, siguiendo: s.siguiendo.includes(id) ? s.siguiendo.filter((x) => x !== id) : [...s.siguiendo, id] })),
    enviar: (chat, texto, oferta) => {
      const d = new Date();
      const h = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
      update((s) => ({ ...s, chatsExtra: { ...s.chatsExtra, [chat]: [...(s.chatsExtra[chat] ?? []), { de: 'yo', texto, h, oferta }] } }));
    },
    leer: (chat) => update((s) => (s.leidos.includes(chat) ? s : { ...s, leidos: [...s.leidos, chat] })),
    comprar: (producto, total) => {
      const id = 'o' + Date.now().toString(36);
      update((s) => ({ ...s, compras: [{ id, producto, total, fecha: Date.now() }, ...s.compras] }));
      return id;
    },
    buscar: (q) => {
      const t = q.trim();
      if (!t) return;
      update((s) => ({ ...s, busquedas: [t, ...s.busquedas.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6) }));
    },
    borrarBusquedas: () => update((s) => ({ ...s, busquedas: [] })),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fuera de StoreProvider');
  return s;
}
