import { apiPaths } from '../constants/apiPaths';
import type { Portfolio } from '../types/portfolio';
import { portfolios as mockPortfolios } from '../utils/mockData';
import { request } from '../utils/request';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

function unwrap<T>(res: ApiEnvelope<T> | T): T {
  return (res as ApiEnvelope<T>).data !== undefined ? (res as ApiEnvelope<T>).data : (res as T);
}

export async function fetchPortfolios(): Promise<Portfolio[]> {
  try {
    const res = await request<ApiEnvelope<Portfolio[]> | Portfolio[]>(apiPaths.portfolios);
    return unwrap(res);
  } catch {
    return mockPortfolios;
  }
}

export async function fetchPortfolioById(id: string): Promise<Portfolio> {
  try {
    const res = await request<ApiEnvelope<Portfolio> | Portfolio>(`${apiPaths.portfolios}/${id}`);
    return unwrap(res);
  } catch {
    const found = mockPortfolios.find((p) => p.id === id);
    if (!found) throw new Error('Portfolio not found');
    return found;
  }
}

export async function createPortfolio(input: {
  name: string;
  description?: string;
  coverUrl?: string;
  artworkId?: string;
}): Promise<Portfolio> {
  try {
    const res = await request<ApiEnvelope<Portfolio> | Portfolio>(apiPaths.portfolios, {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return unwrap(res);
  } catch {
    return {
      id: crypto.randomUUID(),
      userId: 'viewer-local',
      artworkIds: input.artworkId ? [input.artworkId] : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      name: input.name,
      description: input.description,
      coverUrl: input.coverUrl,
    };
  }
}

export async function updatePortfolio(
  id: string,
  input: Partial<Pick<Portfolio, 'name' | 'description' | 'coverUrl'>>,
): Promise<Portfolio> {
  try {
    const res = await request<ApiEnvelope<Portfolio> | Portfolio>(`${apiPaths.portfolios}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return unwrap(res);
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
    const res = await request<ApiEnvelope<Portfolio> | Portfolio>(
      `${apiPaths.portfolios}/${portfolioId}/artworks/${artworkId}`,
      { method: 'POST' },
    );
    return unwrap(res);
  } catch {
    return {
      id: portfolioId,
      userId: 'viewer-local',
      name: '',
      artworkIds: [artworkId],
      createdAt: '',
      updatedAt: '',
    };
  }
}

export async function removeArtworkFromPortfolio(portfolioId: string, artworkId: string): Promise<void> {
  try {
    await request(`${apiPaths.portfolios}/${portfolioId}/artworks/${artworkId}`, { method: 'DELETE' });
  } catch {
    void artworkId;
  }
}
