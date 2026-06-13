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
  const res = await request<ApiEnvelope<Portfolio> | Portfolio>(`${apiPaths.portfolios}/${id}`);
  return unwrap(res);
}

export async function createPortfolio(input: {
  name: string;
  description?: string;
  coverUrl?: string;
  artworkId?: string;
}): Promise<Portfolio> {
  const res = await request<ApiEnvelope<Portfolio> | Portfolio>(apiPaths.portfolios, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return unwrap(res);
}

export async function updatePortfolio(
  id: string,
  input: Partial<Pick<Portfolio, 'name' | 'description' | 'coverUrl'>>,
): Promise<Portfolio> {
  const res = await request<ApiEnvelope<Portfolio> | Portfolio>(`${apiPaths.portfolios}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return unwrap(res);
}

export async function deletePortfolio(id: string): Promise<void> {
  await request(`${apiPaths.portfolios}/${id}`, { method: 'DELETE' });
}

export async function addArtworkToPortfolio(portfolioId: string, artworkId: string): Promise<Portfolio> {
  const res = await request<ApiEnvelope<Portfolio> | Portfolio>(
    `${apiPaths.portfolios}/${portfolioId}/artworks/${artworkId}`,
    { method: 'POST' },
  );
  return unwrap(res);
}

export async function removeArtworkFromPortfolio(portfolioId: string, artworkId: string): Promise<void> {
  await request(`${apiPaths.portfolios}/${portfolioId}/artworks/${artworkId}`, { method: 'DELETE' });
}
