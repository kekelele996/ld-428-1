import { FolderOpen, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { EmptyState } from '../components/common/EmptyState';
import { usePortfolioStore } from '../stores/portfolioStore';

export function PortfolioGallery() {
  const { portfolios, loadPortfolios, addPortfolio, removePortfolio } = usePortfolioStore();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    void loadPortfolios();
  }, [loadPortfolios]);

  const handleCreate = async () => {
    if (!name.trim()) return;
    await addPortfolio({ name: name.trim(), description: desc.trim() || undefined });
    setName('');
    setDesc('');
    setShowCreate(false);
  };

  return (
    <main className="page-shell">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link to="/gallery" className="font-display text-2xl">Atelier Index</Link>
        <nav className="flex gap-5 text-sm text-ink/70">
          <Link to="/gallery">画廊</Link>
          <Link to="/portfolios" className="text-clay">画夹</Link>
          <Link to="/studio">工作台</Link>
        </nav>
      </header>
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-clay">Personal Portfolios</p>
            <h1 className="mt-3 font-display text-5xl">我的画夹</h1>
          </div>
          <button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-sm text-rice hover:bg-ink/90">
            <Plus size={16} /> 新建画夹
          </button>
        </div>

        {showCreate && (
          <div className="mt-6 border border-ink/15 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl">新建画夹</h3>
              <button onClick={() => setShowCreate(false)} className="text-ink/40 hover:text-ink"><X size={18} /></button>
            </div>
            <div className="mt-4 space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="画夹名称" className="w-full border border-ink/20 bg-rice px-4 py-2 text-sm outline-none focus:border-clay" />
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="画夹描述（可选）" rows={2} className="w-full border border-ink/20 bg-rice px-4 py-2 text-sm outline-none focus:border-clay" />
              <button onClick={handleCreate} className="bg-clay px-5 py-2 text-sm text-rice hover:bg-clay/90">创建</button>
            </div>
          </div>
        )}

        {portfolios.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {portfolios.map((p) => (
              <div key={p.id} className="group relative border border-ink/15 bg-white transition hover:-translate-y-1">
                <Link to={`/portfolio/${p.id}`} className="block p-5">
                  <div className="flex h-28 items-center justify-center bg-rice">
                    <FolderOpen size={40} className="text-clay/60" />
                  </div>
                  <h3 className="mt-4 font-display text-xl group-hover:text-clay">{p.name}</h3>
                  <p className="mt-1 text-sm text-ink/55">{p.description ?? '暂无描述'}</p>
                  <p className="mt-3 text-xs text-ink/40">{p.artworkIds.length} 件作品</p>
                </Link>
                <button onClick={() => void removePortfolio(p.id)} className="absolute right-3 top-3 text-ink/20 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-12">
            <EmptyState title="暂无画夹" description="创建你的第一个主题画夹，把收藏的作品分类归档。" />
          </div>
        )}
      </section>
    </main>
  );
}
