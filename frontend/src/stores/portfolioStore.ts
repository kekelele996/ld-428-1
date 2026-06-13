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

function isCompletePortfolio(p: Portfolio): boolean {
  return Boolean(p.name && p.createdAt);
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  portfolios: [],
  loading: false,
  loadPortfolios: async () => {
    set({ loading: true });
    const portfolios = await fetchPortfolios();
    set({ portfolios, loading: false });
  },
  addPortfolio: async (input) => {
    const optimistic: Portfolio = {
      id: crypto.randomUUID(),
      userId: 'viewer-local',
      name: input.name,
      description: input.description,
      coverUrl: input.coverUrl,
      artworkIds: input.artworkId ? [input.artworkId] : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ portfolios: [optimistic, ...state.portfolios] }));
    try {
      const created = await createPortfolio(input);
      if (isCompletePortfolio(created)) {
        set((state) => ({
          portfolios: state.portfolios.map((p) => (p.id === optimistic.id ? created : p)),
        }));
        return created;
      }
    } catch {
      void 0;
    }
    return optimistic;
  },
  editPortfolio: async (id, input) => {
    const prev = get().portfolios.find((p) => p.id === id);
    if (!prev) return;
    const optimistic: Portfolio = { ...prev, ...input, updatedAt: new Date().toISOString() };
    set((state) => ({
      portfolios: state.portfolios.map((p) => (p.id === id ? optimistic : p)),
    }));
    try {
      const updated = await updatePortfolio(id, input);
      if (isCompletePortfolio(updated)) {
        set((state) => ({
          portfolios: state.portfolios.map((p) => (p.id === id ? { ...prev, ...updated } : p)),
        }));
      }
    } catch {
      void 0;
    }
  },
  removePortfolio: async (id) => {
    const prev = get().portfolios;
    set((state) => ({ portfolios: state.portfolios.filter((p) => p.id !== id) }));
    try {
      await deletePortfolio(id);
    } catch {
      set({ portfolios: prev });
    }
  },
  addArtwork: async (portfolioId, artworkId) => {
    const prev = get().portfolios.find((p) => p.id === portfolioId);
    if (!prev || prev.artworkIds.includes(artworkId)) return;
    const merged: Portfolio = {
      ...prev,
      artworkIds: [...prev.artworkIds, artworkId],
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({
      portfolios: state.portfolios.map((p) => (p.id === portfolioId ? merged : p)),
    }));
    try {
      const updated = await addArtworkToPortfolio(portfolioId, artworkId);
      if (isCompletePortfolio(updated)) {
        set((state) => ({
          portfolios: state.portfolios.map((p) => (p.id === portfolioId ? { ...prev, ...updated } : p)),
        }));
      }
    } catch {
      void 0;
    }
  },
  removeArtwork: async (portfolioId, artworkId) => {
    const prev = get().portfolios.find((p) => p.id === portfolioId);
    if (!prev) return;
    const merged: Portfolio = {
      ...prev,
      artworkIds: prev.artworkIds.filter((aid) => aid !== artworkId),
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({
      portfolios: state.portfolios.map((p) => (p.id === portfolioId ? merged : p)),
    }));
    try {
      await removeArtworkFromPortfolio(portfolioId, artworkId);
    } catch {
      set((state) => ({
        portfolios: state.portfolios.map((p) => (p.id === portfolioId ? prev : p)),
      }));
    }
  },
}));
