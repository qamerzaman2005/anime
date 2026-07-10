import { create } from 'zustand';
import type { RouteParams } from '@/types';

interface RouterState {
  route: RouteParams;
  history: RouteParams[];
  navigate: (params: RouteParams) => void;
  goBack: () => void;
}

export const useRouter = create<RouterState>((set, get) => ({
  route: { page: 'landing' },
  history: [],
  navigate: (params: RouteParams) => {
    const { route, history } = get();
    set({
      route: params,
      history: [...history, route],
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  goBack: () => {
    const { history } = get();
    if (history.length > 0) {
      const prev = history[history.length - 1];
      set({
        route: prev,
        history: history.slice(0, -1),
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },
}));