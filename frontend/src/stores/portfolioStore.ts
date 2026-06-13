import { create } from 'zustand';

import {
  addArtworkToPortfolio,
  createPortfolio,
  deletePortfolio,
  fetchPortfolios,
  removeArtworkFromPortfolio,
  updatePortfolio,
} from '../api/portfolio';
import type { Portfolio } from '../types/portfolio';

interface PortfolioState {
  portfolios: Portfolio[];
  loading: boolean;
  loadPortfolios: () => Promise<void>;
  addPortfolio: (input: {
    name: string;
    description?: string;
    coverUrl?: string;
    artworkId?: string;
  }) => Promise<Portfolio>;
  editPortfolio: (
    id: string,
    input: Partial<Pick<Portfolio, 'name' | 'description' | 'coverUrl'>>,
  ) => Promise<void>;
  removePortfolio: (id: string) => Promise<void>;
  addArtwork: (portfolioId: string, artworkId: string) => Promise<void>;
  removeArtwork: (portfolioId: string, artworkId: string) => Promise<void>;
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
  portfolios: [],
  loading: false,
  loadPortfolios: async () => {
    set({ loading: true });
    const portfolios = await fetchPortfolios();
    set({ portfolios, loading: false });
  },
  addPortfolio: async (input) => {
    const created = await createPortfolio(input);
    set((state) => ({ portfolios: [created, ...state.portfolios] }));
    return created;
  },
  editPortfolio: async (id, input) => {
    const updated = await updatePortfolio(id, input);
    set((state) => ({
      portfolios: state.portfolios.map((p) => (p.id === id ? { ...p, ...updated } : p)),
    }));
  },
  removePortfolio: async (id) => {
    await deletePortfolio(id);
    set((state) => ({ portfolios: state.portfolios.filter((p) => p.id !== id) }));
  },
  addArtwork: async (portfolioId, artworkId) => {
    const updated = await addArtworkToPortfolio(portfolioId, artworkId);
    set((state) => ({
      portfolios: state.portfolios.map((p) => (p.id === portfolioId ? { ...p, ...updated } : p)),
    }));
  },
  removeArtwork: async (portfolioId, artworkId) => {
    await removeArtworkFromPortfolio(portfolioId, artworkId);
    set((state) => ({
      portfolios: state.portfolios.map((p) =>
        p.id === portfolioId ? { ...p, artworkIds: p.artworkIds.filter((id) => id !== artworkId) } : p,
      ),
    }));
  },
}));
