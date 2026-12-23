import { useEffect, useState } from 'preact/hooks';
import type { Store } from '../game/store';

/** Перерисовать компонент при любом изменении хранилища. */
export function useStore(store: Store): void {
  const [, setN] = useState(0);
  useEffect(() => store.subscribe(() => setN((n) => n + 1)), [store]);
}
