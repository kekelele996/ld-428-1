import { apiPaths } from '../constants/apiPaths';
import type { Portfolio } from '../types/portfolio';
import { portfolios as mockPortfolios } from '../utils/mockData';
import { request } from '../utils/request';

export async function fetchPortfolios(): Promise<Portfolio[]> {
  try {
    const res = await request<{ data: Portfolio[] }>(apiPaths.portfolios);
    return Array.isArray(res as unknown) ? (res as Portfolio[]) : (res as { data: Portfolio[] }).data;
  } catch {
    return mockPortfolios;
  }
}

export async function fetchPortfolioById(id: string): Promise<Portfolio> {
  try {
    const res = await request<{ data: Portfolio }>(`${apiPaths.portfolios}/${id}`);
    return (res as { data: Portfolio }).data ?? (res as Portfolio);
  } catch {
    const found = mockPortfolios.find((p) => p.id === id);
    if (!found) throw new Error('Portfolio not found');
    return found;
  }
}

export async function createPortfolio(input: { name: string; description?: string; coverUrl?: string }): Promise<Portfolio> {
  try {
    const res = await request<{ data: Portfolio }>(apiPaths.portfolios, { method: 'POST', body: JSON.stringify(input) });
    return (res as { data: Portfolio }).data ?? (res as Portfolio);
  } catch {
    return {
      id: crypto.randomUUID(),
      userId: 'viewer-local',
      artworkIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...input,
    };
  }
}

export async function updatePortfolio(id: string, input: Partial<Pick<Portfolio, 'name' | 'description' | 'coverUrl'>>): Promise<Portfolio> {
  try {
    const res = await request<{ data: Portfolio }>(`${apiPaths.portfolios}/${id}`, { method: 'PATCH', body: JSON.stringify(input) });
    return (res as { data: Portfolio }).data ?? (res as Portfolio);
  } catch {
    return { id, userId: 'viewer-local', name: '', artworkIds: [], createdAt: '', updatedAt: '', ...input };
  }
}

export async function deletePortfolio(id: string): Promise<void> {
  try {
    await request(`${apiPaths.portfolios}/${id}`, { method: 'DELETE' });
  } catch {
    void id;
  }
}

export async function addArtworkToPortfolio(portfolioId: string, artworkId: string): Promise<Portfolio> {
  try {
    const res = await request<{ data: Portfolio }>(`${apiPaths.portfolios}/${portfolioId}/artworks/${artworkId}`, { method: 'POST' });
    return (res as { data: Portfolio }).data ?? (res as Portfolio);
  } catch {
    return { id: portfolioId, userId: 'viewer-local', name: '', artworkIds: [artworkId], createdAt: '', updatedAt: '' };
  }
}

export async function removeArtworkFromPortfolio(portfolioId: string, artworkId: string): Promise<void> {
  try {
    await request(`${apiPaths.portfolios}/${portfolioId}/artworks/${artworkId}`, { method: 'DELETE' });
  } catch {
    void artworkId;
  }
}
