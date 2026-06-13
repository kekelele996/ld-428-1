import { FolderPlus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { usePortfolioStore } from '../../stores/portfolioStore';

interface AddToPortfolioModalProps {
  artworkId: string;
  open: boolean;
  onClose: () => void;
}

export function AddToPortfolioModal({ artworkId, open, onClose }: AddToPortfolioModalProps) {
  const { portfolios, loadPortfolios, addPortfolio, addArtwork } = usePortfolioStore();
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    if (open) void loadPortfolios();
  }, [open, loadPortfolios]);

  const handleCreateAndAdd = async () => {
    if (!newName.trim()) return;
    const created = await addPortfolio({ name: newName.trim(), description: newDesc.trim() || undefined });
    await addArtwork(created.id, artworkId);
    setNewName('');
    setNewDesc('');
    setShowCreate(false);
    onClose();
  };

  const handleAddToExisting = async (portfolioId: string) => {
    await addArtwork(portfolioId, artworkId);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40" onClick={onClose}>
      <div className="w-full max-w-md border border-ink/20 bg-rice p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl">加入画夹</h3>
          <button onClick={onClose} className="text-ink/50 hover:text-ink"><X size={20} /></button>
        </div>

        {showCreate ? (
          <div className="mt-5 space-y-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="画夹名称"
              className="w-full border border-ink/20 bg-white px-4 py-2 text-sm outline-none focus:border-clay"
            />
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="画夹描述（可选）"
              rows={2}
              className="w-full border border-ink/20 bg-white px-4 py-2 text-sm outline-none focus:border-clay"
            />
            <div className="flex gap-3">
              <button onClick={() => setShowCreate(false)} className="flex-1 border border-ink/20 py-2 text-sm hover:bg-ink/5">取消</button>
              <button onClick={handleCreateAndAdd} className="flex-1 bg-clay py-2 text-sm text-rice hover:bg-clay/90">创建并加入</button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-2">
            {portfolios.length > 0 ? (
              portfolios.map((p) => {
                const alreadyAdded = p.artworkIds.includes(artworkId);
                return (
                  <button
                    key={p.id}
                    onClick={() => !alreadyAdded && handleAddToExisting(p.id)}
                    disabled={alreadyAdded}
                    className={`flex w-full items-center justify-between border px-4 py-3 text-left text-sm ${
                      alreadyAdded ? 'border-moss/30 bg-moss/5 text-moss' : 'border-ink/15 hover:border-clay'
                    }`}
                  >
                    <span>
                      <span className="block font-semibold">{p.name}</span>
                      <span className="text-xs text-ink/50">{p.artworkIds.length} 件作品{p.description ? ` · ${p.description}` : ''}</span>
                    </span>
                    <span className="text-xs">{alreadyAdded ? '已加入' : '加入'}</span>
                  </button>
                );
              })
            ) : (
              <p className="py-4 text-center text-sm text-ink/50">暂无画夹，请先创建一个</p>
            )}
            <button onClick={() => setShowCreate(true)} className="flex w-full items-center justify-center gap-2 border border-dashed border-ink/25 py-3 text-sm text-ink/60 hover:border-clay hover:text-clay">
              <Plus size={16} /> 新建画夹
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AddToPortfolioButton({ artworkId }: { artworkId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 border border-ink/20 px-4 py-2 text-sm text-ink hover:border-moss">
        <FolderPlus size={17} /> 加入画夹
      </button>
      <AddToPortfolioModal artworkId={artworkId} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
