import { ArrowLeft, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { ArtworkCard } from '../components/common/ArtworkCard';
import { EmptyState } from '../components/common/EmptyState';
import { useArtistStore } from '../stores/artistStore';
import { useArtworkStore } from '../stores/artworkStore';
import { usePortfolioStore } from '../stores/portfolioStore';

export function PortfolioDetail() {
  const { id = '' } = useParams();
  const { portfolios, loadPortfolios, removeArtwork, editPortfolio } = usePortfolioStore();
  const { artworks, loadArtworks } = useArtworkStore();
  const { artists, loadArtists } = useArtistStore();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    void Promise.all([loadPortfolios(), loadArtworks(), loadArtists()]);
  }, [loadPortfolios, loadArtworks, loadArtists]);

  const portfolio = portfolios.find((p) => p.id === id);

  const portfolioArtworks = useMemo(
    () => (portfolio ? artworks.filter((a) => portfolio.artworkIds.includes(a.id)) : []),
    [portfolio, artworks],
  );

  const findArtist = (artistId: string) => artists.find((a) => a.id === artistId);

  if (!portfolio) {
    return <main className="page-shell p-10">画夹不存在</main>;
  }

  const startEdit = () => {
    setEditName(portfolio.name);
    setEditDesc(portfolio.description ?? '');
    setEditing(true);
  };

  const saveEdit = async () => {
    await editPortfolio(portfolio.id, { name: editName.trim(), description: editDesc.trim() || undefined });
    setEditing(false);
  };

  return (
    <main className="page-shell">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link to="/gallery" className="font-display text-2xl">Atelier Index</Link>
        <nav className="flex gap-5 text-sm text-ink/70">
          <Link to="/gallery">画廊</Link>
          <Link to="/portfolios">画夹</Link>
          <Link to="/studio">工作台</Link>
        </nav>
      </header>
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <Link to="/portfolios" className="inline-flex items-center gap-2 text-sm text-ink/60 hover:text-clay">
          <ArrowLeft size={16} /> 返回画夹列表
        </Link>

        {editing ? (
          <div className="mt-6 border border-ink/15 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl">编辑画夹</h3>
              <button onClick={() => setEditing(false)} className="text-ink/40 hover:text-ink"><X size={18} /></button>
            </div>
            <div className="mt-4 space-y-3">
              <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full border border-ink/20 bg-rice px-4 py-2 text-sm outline-none focus:border-clay" />
              <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={2} className="w-full border border-ink/20 bg-rice px-4 py-2 text-sm outline-none focus:border-clay" />
              <button onClick={saveEdit} className="bg-clay px-5 py-2 text-sm text-rice hover:bg-clay/90">保存</button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex items-end justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-clay">Portfolio</p>
              <h1 className="mt-2 font-display text-5xl">{portfolio.name}</h1>
              {portfolio.description && <p className="mt-3 max-w-xl text-lg text-ink/60">{portfolio.description}</p>}
              <p className="mt-2 text-sm text-ink/40">{portfolioArtworks.length} 件作品</p>
            </div>
            <button onClick={startEdit} className="border border-ink/20 px-4 py-2 text-sm hover:border-clay">编辑画夹</button>
          </div>
        )}

        {portfolioArtworks.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {portfolioArtworks.map((artwork) => (
              <div key={artwork.id} className="group relative">
                <ArtworkCard artwork={artwork} artist={findArtist(artwork.artistId)} />
                <button
                  onClick={() => void removeArtwork(portfolio.id, artwork.id)}
                  className="absolute right-3 top-3 z-10 border border-ink/10 bg-rice/80 px-2 py-1 text-xs text-ink/50 opacity-0 transition hover:text-red-600 group-hover:opacity-100"
                >
                  移出画夹
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState title="画夹为空" description="在作品详情页点击「加入画夹」将作品归档到这里。" />
          </div>
        )}
      </section>
    </main>
  );
}
