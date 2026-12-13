import { createContext, ReactNode, useContext, useState } from 'react';
import { Estado } from './types';

/** La publicación que se está armando (cámara → preguntas → IA). Vive solo en memoria. */
export type Draft = {
  fotos: { uri: string; base64?: string | null }[];
  categoria: string;
  estado: Estado | '';
  marca: string;
  talle: string;
  color: string;
};

const vacio: Draft = { fotos: [], categoria: '', estado: '', marca: '', talle: '', color: '' };
const Ctx = createContext<{ d: Draft; set: (c: Partial<Draft>) => void; reset: () => void } | null>(null);

export function DraftProvider({ children }: { children: ReactNode }) {
  const [d, setD] = useState<Draft>(vacio);
  return (
    <Ctx.Provider value={{ d, set: (c) => setD((x) => ({ ...x, ...c })), reset: () => setD(vacio) }}>{children}</Ctx.Provider>
  );
}

export function useDraft() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useDraft fuera de DraftProvider');
  return c;
}
