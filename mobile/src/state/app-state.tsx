import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { initialCards, type Card } from '@/data/mock';

type AppState = {
  cards: Card[];
  blockCard: (id: string) => void;
  resetDemo: () => void;
  hidden: boolean;
  toggleHidden: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  notice: string | null;
  notAvailable: () => void;
};

const Context = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [cards, setCards] = useState(initialCards);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  const blockCard = useCallback(
    (id: string) => setCards((all) => all.map((c) => (c.id === id ? { ...c, active: false } : c))),
    [],
  );
  const resetDemo = useCallback(() => {
    setCards(initialCards);
    setHidden(false);
    setMenuOpen(false);
  }, []);
  const toggleHidden = useCallback(() => setHidden((h) => !h), []);
  const notAvailable = useCallback(() => setNotice('Não disponível neste protótipo'), []);

  const value = useMemo(
    () => ({ cards, blockCard, resetDemo, hidden, toggleHidden, menuOpen, setMenuOpen, notice, notAvailable }),
    [cards, blockCard, resetDemo, hidden, toggleHidden, menuOpen, notice, notAvailable],
  );
  return <Context value={value}>{children}</Context>;
}

export function useAppState() {
  const state = use(Context);
  if (!state) throw new Error('useAppState must be used inside AppStateProvider');
  return state;
}
