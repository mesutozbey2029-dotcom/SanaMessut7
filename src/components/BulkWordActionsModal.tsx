import { useState } from 'react';
import { Copy, FolderInput, Loader2, Plus, Save } from 'lucide-react';
import Modal from '@/components/Modal';
import { describeError } from '@/lib/errors';
import { LEARNING_STATUS_OPTIONS, type Category, type LearningStatus } from '@/lib/vocabulary';

type BulkAction = 'copy' | 'move' | 'status';
const NEW_CATEGORY = '__new_category__';
const UNCATEGORIZED = '__uncategorized__';

interface BulkWordActionsModalProps {
  selectedCount: number;
  categories: Category[];
  onCopy: (targetCategoryId: string) => Promise<number>;
  onMove: (targetCategoryId: string | null) => Promise<void>;
  onCreateCategory: (name: string) => Promise<Category | null>;
  onUpdateStatus: (status: LearningStatus) => Promise<void>;
  onClose: () => void;
}

export default function BulkWordActionsModal({
  selectedCount,
  categories,
  onCopy,
  onMove,
  onCreateCategory,
  onUpdateStatus,
  onClose,
}: BulkWordActionsModalProps) {
  const [action, setAction] = useState<BulkAction>('move');
  const [target, setTarget] = useState<string>(categories[0]?.id ?? NEW_CATEGORY);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [status, setStatus] = useState<LearningStatus>('learned');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setIsSaving(true);
    setError(null);
    try {
      if (action === 'status') {
        await onUpdateStatus(status);
      } else {
        let targetCategoryId = target;
        if (target === NEW_CATEGORY) {
          const name = newCategoryName.trim();
          if (!name) {
            setError('Yeni liste adı girin.');
            return;
          }
          const created = await onCreateCategory(name);
          if (!created) throw new Error('Yeni kelime listesi oluşturulamadı.');
          targetCategoryId = created.id;
        }
        if (action === 'copy') {
          await onCopy(targetCategoryId);
        } else {
          await onMove(targetCategoryId === UNCATEGORIZED ? null : targetCategoryId);
        }
      }
      onClose();
    } catch (err) {
      setError(describeError(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal title={`${selectedCount} kelime için toplu işlem`} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setAction('move')}
            className={`inline-flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-sm font-semibold transition ${action === 'move' ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <FolderInput className="h-5 w-5" /> Taşı
          </button>
          <button
            type="button"
            onClick={() => { setAction('copy'); if (target === UNCATEGORIZED) setTarget(categories[0]?.id ?? NEW_CATEGORY); }}
            className={`inline-flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-sm font-semibold transition ${action === 'copy' ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <Copy className="h-5 w-5" /> Kopyala
          </button>
          <button
            type="button"
            onClick={() => setAction('status')}
            className={`inline-flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-sm font-semibold transition ${action === 'status' ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <Save className="h-5 w-5" /> Durum
          </button>
        </div>

        {action === 'status' ? (
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-700">Yeni öğrenme durumu</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as LearningStatus)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {LEARNING_STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        ) : (
          <div className="space-y-3">
            <label className="block space-y-2">
              <span className="text-sm font-semibold text-slate-700">Hedef kelime listesi</span>
              <select
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {action === 'move' && <option value={UNCATEGORIZED}>Listesiz kelimeler</option>}
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                <option value={NEW_CATEGORY}>Yeni liste oluştur</option>
              </select>
            </label>
            {target === NEW_CATEGORY && (
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <Plus className="h-4 w-4 shrink-0 text-slate-500" />
                <input
                  value={newCategoryName}
                  onChange={(event) => setNewCategoryName(event.target.value)}
                  maxLength={80}
                  placeholder="Yeni liste adı"
                  autoFocus
                  className="min-w-0 flex-1 bg-transparent text-slate-900 outline-none placeholder:text-slate-400"
                />
              </label>
            )}
          </div>
        )}

        {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50">Vazgeç</button>
          <button type="button" onClick={() => void handleSubmit()} disabled={isSaving} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50">
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Uygula
          </button>
        </div>
      </div>
    </Modal>
  );
}
