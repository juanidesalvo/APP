import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';

export type Usuario = { id: string; nombre: string; email: string; barrio: string; desde: number };

type Auth = {
  ready: boolean;
  user: Usuario | null;
  modo: 'supabase' | 'demo';
  registrar: (d: { nombre: string; email: string; password: string; barrio: string }) => Promise<string | null>;
  entrar: (email: string, password: string) => Promise<string | null>;
  recuperar: (email: string) => Promise<string | null>;
  salir: () => Promise<void>;
  actualizar: (c: Partial<Pick<Usuario, 'nombre' | 'barrio'>>) => Promise<void>;
};

const KEY = 'revende:sesion';
const Ctx = createContext<Auth | null>(null);

const desdeSupabase = (u: { id: string; email?: string; created_at: string; user_metadata: Record<string, unknown> }): Usuario => ({
  id: u.id,
  email: u.email ?? '',
  nombre: String(u.user_metadata?.nombre ?? ''),
  barrio: String(u.user_metadata?.barrio ?? ''),
  desde: new Date(u.created_at).getTime(),
});

const traducir = (msg: string) => {
  if (/invalid login/i.test(msg)) return 'El mail o la contraseña no coinciden.';
  if (/already registered/i.test(msg)) return 'Ya hay una cuenta con ese mail. Probá iniciar sesión.';
  if (/password/i.test(msg)) return 'La contraseña tiene que tener al menos 6 caracteres.';
  if (/email/i.test(msg)) return 'Revisá que el mail esté bien escrito.';
  return 'No pudimos conectarnos. Probá de nuevo en un rato.';
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) setUser(desdeSupabase(data.session.user));
        setReady(true);
      });
      const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session ? desdeSupabase(session.user) : null));
      return () => data.subscription.unsubscribe();
    }
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setUser(JSON.parse(raw)))
      .finally(() => setReady(true));
  }, []);

  const guardarDemo = async (u: Usuario | null) => {
    setUser(u);
    if (u) await AsyncStorage.setItem(KEY, JSON.stringify(u));
    else await AsyncStorage.removeItem(KEY);
  };

  const valido = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const value: Auth = {
    ready,
    user,
    modo: supabase ? 'supabase' : 'demo',
    registrar: async ({ nombre, email, password, barrio }) => {
      if (!nombre.trim()) return 'Contanos cómo te llamás.';
      if (!valido(email)) return 'Revisá que el mail esté bien escrito.';
      if (password.length < 6) return 'La contraseña tiene que tener al menos 6 caracteres.';
      if (supabase) {
        const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { nombre: nombre.trim(), barrio: barrio.trim() } } });
        return error ? traducir(error.message) : null;
      }
      await guardarDemo({ id: 'demo-' + Date.now().toString(36), nombre: nombre.trim(), email: email.trim(), barrio: barrio.trim(), desde: Date.now() });
      return null;
    },
    entrar: async (email, password) => {
      if (!valido(email)) return 'Revisá que el mail esté bien escrito.';
      if (password.length < 6) return 'La contraseña tiene que tener al menos 6 caracteres.';
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        return error ? traducir(error.message) : null;
      }
      const nombre = email.split('@')[0].replace(/[._]/g, ' ');
      await guardarDemo({ id: 'demo-' + Date.now().toString(36), nombre: nombre.charAt(0).toUpperCase() + nombre.slice(1), email: email.trim(), barrio: '', desde: Date.now() });
      return null;
    },
    recuperar: async (email) => {
      if (!valido(email)) return 'Revisá que el mail esté bien escrito.';
      if (supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        return error ? traducir(error.message) : null;
      }
      return null;
    },
    salir: async () => {
      if (supabase) await supabase.auth.signOut();
      else await guardarDemo(null);
    },
    actualizar: async (c) => {
      if (!user) return;
      if (supabase) await supabase.auth.updateUser({ data: c });
      else await guardarDemo({ ...user, ...c });
      setUser({ ...user, ...c });
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const a = useContext(Ctx);
  if (!a) throw new Error('useAuth fuera de AuthProvider');
  return a;
}
