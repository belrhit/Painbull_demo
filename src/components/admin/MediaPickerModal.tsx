import React, { useEffect, useMemo, useState } from 'react';
import { Check, Lock, Search, X } from 'lucide-react';
import { MediaAsset } from '../../types/lpb';
import { useLpbStore } from '../../store/LpbStoreContext';
import { AnimatedModal } from '../motion';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  selectedUrl?: string;
  publicOnly?: boolean;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  selectedUrl,
  publicOnly = false,
}) => {
  const { state } = useLpbStore();
  const [query, setQuery] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'private'>(
    publicOnly ? 'public' : 'all'
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.mediaLibrary.filter((asset) => {
      if (publicOnly && asset.visibility !== 'public') return false;
      if (visibilityFilter !== 'all' && asset.visibility !== visibilityFilter) return false;
      if (!q) return true;
      return (
        asset.title.toLowerCase().includes(q) || asset.alt.toLowerCase().includes(q)
      );
    });
  }, [state.mediaLibrary, query, visibilityFilter, publicOnly]);

  return (
    <AnimatedModal
      open={isOpen}
      onClose={onClose}
      variant="center"
      ariaLabel="Sélectionner un média dans la médiathèque locale"
      zIndexClass="z-50"
      containerClassName="flex items-center justify-center p-4"
      backdropClassName="bg-[#24211E]/50 backdrop-blur-[1px]"
      panelClassName="relative z-10 flex max-h-[86vh] w-full max-w-[920px] flex-col border border-[#D8D0C5] bg-[#FAF9F6] shadow-2xl"
    >
        <div className="flex items-center justify-between border-b border-[#D8D0C5] bg-[#FFFFFF] px-6 py-4">
          <div>
            <h3 className="font-serif text-2xl font-normal text-[#24211E]">
              Choisir dans la médiathèque locale
            </h3>
            <p className="text-xs text-[#625A52]">
              {publicOnly
                ? 'Seuls les médias publics peuvent être sélectionnés pour une page ou un produit.'
                : 'Sélectionnez une photographie du pack ou un visuel importé localement.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la médiathèque"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C5] text-[#24211E] hover:border-[#24211E]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-[#D8D0C5] bg-[#F4F1EA] px-6 py-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625A52]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par titre ou texte alternatif…"
              className="min-h-[40px] w-full border border-[#746A60] bg-[#FFFFFF] pl-9 pr-3 text-sm text-[#24211E]"
            />
          </div>
          {!publicOnly && (
            <div className="flex items-center gap-1.5">
              {(['all', 'public', 'private'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVisibilityFilter(v)}
                  className={`min-h-[38px] border px-3 text-xs font-medium ${
                    visibilityFilter === v
                      ? 'border-[#24211E] bg-[#24211E] text-[#FAF9F6]'
                      : 'border-[#D8D0C5] bg-[#FFFFFF] text-[#24211E]'
                  }`}
                >
                  {v === 'all' ? 'Tous' : v === 'public' ? 'Publics' : 'Privés'}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#625A52]">
              Aucun média ne correspond à votre recherche.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((asset) => {
                const isSelected = asset.url === selectedUrl;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onSelect(asset);
                      onClose();
                    }}
                    className={`group flex flex-col border text-left transition-colors ${
                      isSelected
                        ? 'border-[#7C6035] bg-[#F4F1EA]'
                        : 'border-[#D8D0C5] bg-[#FFFFFF] hover:border-[#24211E]'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F1EA]">
                      <img
                        src={asset.url}
                        alt={asset.alt}
                        className="h-full w-full object-cover"
                      />
                      {isSelected && (
                        <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center bg-[#24211E] text-[#FAF9F6]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                      {asset.visibility === 'private' && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-[#24211E]/85 px-2 py-0.5 text-[10px] font-medium text-[#FAF9F6]">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Privé
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="line-clamp-1 text-xs font-medium text-[#24211E]">
                        {asset.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#625A52]">
                        {asset.source === 'official'
                          ? 'Photo officielle'
                          : asset.source === 'upload'
                            ? 'Import local'
                            : 'Pack démo'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
    </AnimatedModal>
  );
};
