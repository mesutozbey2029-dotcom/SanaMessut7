import { useMemo, useState } from 'react';
import { Check, GitMerge, Loader2 } from 'lucide-react';
import Modal from '@/components/Modal';
import { describeError } from '@/lib/errors';
import type { Category } from '@/lib/vocabulary';

interface MergeCategoriesModalProps {
  categories: Category[];
  onMerge: (sourceIds: string[], targetId: string) => Promise<void>;
  onClose: () => void;
}

export default function MergeCategoriesModal({ categories, onMerge, onClose }: MergeCategoriesModalProps) {
  const [targetId, setTargetId] = useState(categories[0]?.id ?? '');
  const [sourceIds, setSourceIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const availableSources = useMemo(() => categories.filter((category) => category.id !== targetId), [categories, targetId]);

  const handleTargetChange = (id: string) => {
    setTargetId(id);
    setSourceIds((current) => current.filter((sourceId) => sourceId !== id));
  };

  const toggleSource = (id: string) => {
    setSourceIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const handleSubmit = async () => {
    if (!targetId || sourceIds.length === 0) {
      setError('Bir hedef liste ve en az bir birleştirilecek liste seçin.');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await onMerge(sourceIds, targetId);
      onClose();
    } catch (err) {
      setError(describeError(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal title="Kelime listelerini birleştir" onClose={onClose} maxWidthClass="max-w-lg">
      <div className="space-y-5">
        <p className="text-sm leading-6 text-slate-600">Seçtiğiniz listelerdeki tüm kelimeler hedef listeye taşınır. Kaynak listeler boşaltıldıktan sonra silinir.</p>
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700">Hedef liste</span>
          <select value={targetId} onChange={(event) => handleTargetChange(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-700">Birleştirilecek listeler</p>
          <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-2">
            {availableSources.map((category) => {
              const checked = sourceIds.includes(category.id);
              return (
                <button key={category.id} type="button" onClick={() => toggleSource(category.id)} aria-pressed={checked} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${checked ? 'bg-blue-50 text-blue-800' : 'text-slate-700 hover:bg-slate-50'}`}>
                  <span className={`flex h-5 w-5 items-center justify-center rounded-md border ${checked ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-300 bg-white'}`}>
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </span>
                  {category.name}
                </button>
              );
            })}
            {availableSources.length === 0 && <p className="px-3 py-2 text-sm text-slate-500">Birleştirilecek başka liste yok.</p>}
          </div>
        </div>
        {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50">Vazgeç</button>
          <button type="button" onClick={() => void handleSubmit()} disabled={isSaving || categories.length < 2} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitMerge className="h-4 w-4" />}
            Birleştir
          </button>
        </div>
      </div>
    </Modal>
  );
}
