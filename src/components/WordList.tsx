import { useEffect, useMemo, useState } from 'react';
import { Check, ListChecks, Trash2, X } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import WordCard from '@/components/WordCard';
import WordFormModal from '@/components/WordFormModal';
import ConfirmModal from '@/components/ConfirmModal';
import BulkWordActionsModal from '@/components/BulkWordActionsModal';
import { useLibrary } from '@/contexts/LibraryContext';
import type { LearningStatus, Word } from '@/lib/vocabulary';

interface WordListProps {
  words: Word[];
  emptyTitle: string;
  emptyText: string;
}

export default function WordList({ words, emptyTitle, emptyText }: WordListProps) {
  const {
    categories,
    addCategory,
    copyWords,
    deleteWord,
    moveWords,
    updateWordStatus,
  } = useLibrary();
  const [editing, setEditing] = useState<Word | null>(null);
  const [deleting, setDeleting] = useState<Word | null>(null);
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showBulkDelete, setShowBulkDelete] = useState(false);
  const wordIds = useMemo(() => new Set(words.map((word) => word.id)), [words]);

  useEffect(() => {
    setSelectedIds((current) => current.filter((id) => wordIds.has(id)));
  }, [wordIds]);

  if (words.length === 0) {
    return <EmptyState title={emptyTitle} text={emptyText} />;
  }

  const selectedCount = selectedIds.length;
  const allSelected = selectedCount === words.length;
  const toggleSelected = (id: string) => {
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };
  const toggleAll = () => setSelectedIds(allSelected ? [] : words.map((word) => word.id));
  const clearSelection = () => {
    setSelectedIds([]);
    setIsSelecting(false);
  };
  const selectedWords = () => selectedIds;

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Kelimeler ({words.length})</p>
          <button
            type="button"
            onClick={() => { setIsSelecting((current) => !current); setSelectedIds([]); }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${isSelecting ? 'bg-slate-100 text-slate-700' : 'bg-blue-50 text-blue-800 hover:bg-blue-100'}`}
          >
            {isSelecting ? <X className="h-4 w-4" /> : <ListChecks className="h-4 w-4" />}
            {isSelecting ? 'Seçimi kapat' : 'Seç'}
          </button>
        </div>
        {isSelecting && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-2.5">
            <button type="button" onClick={toggleAll} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-blue-800 shadow-sm transition hover:bg-blue-100">
              <Check className="h-4 w-4" /> {allSelected ? 'Seçimi kaldır' : 'Tümünü seç'}
            </button>
            <span className="text-sm font-semibold text-slate-600">{selectedCount} seçildi</span>
            {selectedCount > 0 && (
              <div className="ml-auto flex items-center gap-2">
                <button type="button" onClick={() => setShowBulkActions(true)} className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-800">
                  Toplu işlemler
                </button>
                <button type="button" onClick={() => setShowBulkDelete(true)} aria-label="Seçili kelimeleri sil" className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100">
                  <Trash2 className="h-4 w-4" /> Sil
                </button>
              </div>
            )}
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {words.map((word) => (
            <WordCard
              key={word.id}
              word={word}
              onEdit={setEditing}
              onDelete={setDeleting}
              isExpanded={expandedWordId === word.id}
              onToggle={() => setExpandedWordId((current) => (current === word.id ? null : word.id))}
              isSelectable={isSelecting}
              isSelected={selectedIds.includes(word.id)}
              onSelect={() => toggleSelected(word.id)}
            />
          ))}
        </div>
      </div>

      {editing && <WordFormModal key={editing.id} word={editing} onClose={() => setEditing(null)} />}

      {deleting && (
        <ConfirmModal
          title="Kelimeyi sil"
          message={`"${deleting.finnish}" kelimesi geri dönüşüm kutusuna taşınacak. İsterseniz Ayarlar bölümünden geri yükleyebilirsiniz.`}
          confirmLabel="Evet, sil"
          onConfirm={() => deleteWord(deleting.id)}
          onClose={() => setDeleting(null)}
        />
      )}

      {showBulkDelete && (
        <ConfirmModal
          title="Seçili kelimeleri sil"
          message={`${selectedCount} kelime geri dönüşüm kutusuna taşınacak. Emin misiniz?`}
          confirmLabel="Evet, tümünü sil"
          onConfirm={async () => {
            await Promise.all(selectedWords().map((id) => deleteWord(id)));
            setShowBulkDelete(false);
            setSelectedIds([]);
            setIsSelecting(false);
          }}
          onClose={() => setShowBulkDelete(false)}
        />
      )}

      {showBulkActions && (
        <BulkWordActionsModal
          selectedCount={selectedCount}
          categories={categories}
          onCopy={(targetCategoryId) => copyWords(selectedWords(), targetCategoryId)}
          onMove={(targetCategoryId) => moveWords(selectedWords(), targetCategoryId)}
          onCreateCategory={addCategory}
          onUpdateStatus={(status: LearningStatus) => Promise.all(selectedWords().map((id) => updateWordStatus(id, status))).then(() => undefined)}
          onClose={() => { setShowBulkActions(false); setSelectedIds([]); setIsSelecting(false); }}
        />
      )}
    </>
  );
}
