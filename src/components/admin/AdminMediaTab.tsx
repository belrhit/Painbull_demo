import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Globe, Lock, Search, Trash2, Upload } from 'lucide-react';
import { useLpbStore } from '../../store/LpbStoreContext';
import {
  compressImageToDataUrl,
  getMediaUsageReferences,
  MAX_MEDIA_BYTES,
} from '../../utils/storageAndMedia';

interface AdminMediaTabProps {
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export const AdminMediaTab: React.FC<AdminMediaTabProps> = ({ onNotify }) => {
  const { state, addMediaAsset, updateMediaAsset, deleteMediaAsset } = useLpbStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'private'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    state.mediaLibrary[0]?.id ?? null
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deleteBlockedInfo, setDeleteBlockedInfo] = useState<{
    reason: string;
    usages: string[];
  } | null>(null);

  const filteredMedia = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.mediaLibrary.filter((m) => {
      if (visibilityFilter !== 'all' && m.visibility !== visibilityFilter) return false;
      if (!q) return true;
      return m.title.toLowerCase().includes(q) || m.alt.toLowerCase().includes(q);
    });
  }, [state.mediaLibrary, search, visibilityFilter]);

  const selectedAsset = useMemo(
    () => state.mediaLibrary.find((m) => m.id === selectedId) || filteredMedia[0] || null,
    [state.mediaLibrary, selectedId, filteredMedia]
  );

  const selectedUsages = useMemo(
    () => (selectedAsset ? getMediaUsageReferences(selectedAsset.url, state) : []),
    [selectedAsset, state]
  );

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setDeleteBlockedInfo(null);
    setIsUploading(true);

    try {
      const compressed = await compressImageToDataUrl(file, MAX_MEDIA_BYTES);
      const baseName = file.name.replace(/\.[^.]+$/, '');
      const created = addMediaAsset({
        title: baseName,
        url: compressed.dataUrl,
        alt: baseName,
        visibility: 'public',
        source: 'upload',
        sizeBytes: compressed.sizeBytes,
      });
      setSelectedId(created.id);
      onNotify(
        `Média « ${created.title} » compressé (${Math.round(compressed.sizeBytes / 1024)} Ko) et enregistré localement.`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erreur lors de l’import local de l’image.';
      setUploadError(msg);
      onNotify(msg, 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = (id: string) => {
    setDeleteBlockedInfo(null);
    const res = deleteMediaAsset(id);
    if (!res.ok) {
      setDeleteBlockedInfo({
        reason: res.reason || 'Suppression impossible.',
        usages: res.usages || [],
      });
      onNotify(res.reason || 'Suppression refusée : média utilisé.', 'error');
      return;
    }
    onNotify('Média supprimé de la médiathèque locale.');
    setSelectedId(state.mediaLibrary.find((m) => m.id !== id)?.id ?? null);
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#D8D0C5] bg-[#F4F1EA] px-4 py-3 text-xs text-[#24211E]">
        <strong>Médiathèque locale (sans Cloudflare R2) :</strong> les visuels du pack Le Pain Bul
        sont chargés nativement. Tout import utilisateur est automatiquement redimensionné et
        compressé sous <strong>200 Ko</strong> (Data URL dans <code>localStorage</code>). Les
        médias utilisés par le catalogue ou le CMS sont protégés contre la suppression.
      </div>

      {/* Barre recherche + filtre + import local */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D8D0C5] bg-[#FFFFFF] p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625A52]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par titre ou texte alternatif…"
              className="min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] pl-9 pr-3 text-sm"
            />
          </div>

          <div className="inline-flex border border-[#746A60]">
            {(['all', 'public', 'private'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setVisibilityFilter(mode)}
                className={`min-h-[38px] px-3 text-xs font-medium ${
                  visibilityFilter === mode
                    ? 'bg-[#24211E] text-[#FAF9F6]'
                    : 'bg-[#FFFFFF] text-[#24211E] hover:bg-[#F4F1EA]'
                }`}
              >
                {mode === 'all' ? 'Tous' : mode === 'public' ? 'Publics' : 'Privés'}
              </button>
            ))}
          </div>
        </div>

        <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-[#24211E] px-4 py-2 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035]">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{isUploading ? 'Compression en cours…' : 'Importer une image (≤ 200 Ko)'}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            disabled={isUploading}
            onChange={handleUploadFile}
            className="sr-only"
          />
        </label>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-[#B89D69] bg-[#FFFFFF] p-4 text-xs text-[#24211E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]" aria-hidden="true" />
          <p>{uploadError}</p>
        </div>
      )}

      {deleteBlockedInfo && (
        <div
          role="alert"
          className="border border-[#B89D69] bg-[#FFFFFF] p-4 text-xs text-[#24211E]"
        >
          <p className="font-semibold text-[#7C6035]">{deleteBlockedInfo.reason}</p>
          {deleteBlockedInfo.usages.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-[#625A52]">
              {deleteBlockedInfo.usages.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Grille des médias */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {filteredMedia.map((asset) => {
              const isSelected = selectedAsset?.id === asset.id;
              const usageCount = getMediaUsageReferences(asset.url, state).length;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(asset.id);
                    setDeleteBlockedInfo(null);
                  }}
                  className={`flex flex-col border text-left transition-colors ${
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
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-[#24211E]/80 px-2 py-0.5 text-[10px] font-medium text-[#FAF9F6]">
                      {asset.visibility === 'public' ? (
                        <>
                          <Globe className="h-3 w-3" aria-hidden="true" />
                          Public
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Privé
                        </>
                      )}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-medium text-[#24211E]">{asset.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#625A52]">
                      {usageCount > 0
                        ? `Utilisé (${usageCount} réf.)`
                        : 'Non référencé'}
                      {asset.sizeBytes ? ` · ${Math.round(asset.sizeBytes / 1024)} Ko` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Panneau d'aperçu & métadonnées */}
        <div className="lg:col-span-4">
          {selectedAsset ? (
            <aside className="sticky top-6 border border-[#D8D0C5] bg-[#FFFFFF] p-5 space-y-4">
              <div className="aspect-[4/3] w-full overflow-hidden border border-[#D8D0C5] bg-[#FAF9F6]">
                <img
                  src={selectedAsset.url}
                  alt={selectedAsset.alt}
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#24211E]">Titre</label>
                <input
                  type="text"
                  value={selectedAsset.title}
                  onChange={(e) =>
                    updateMediaAsset(selectedAsset.id, { title: e.target.value })
                  }
                  className="mt-1 min-h-[38px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#24211E]">
                  Texte alternatif (accessibilité)
                </label>
                <textarea
                  rows={2}
                  value={selectedAsset.alt}
                  onChange={(e) => updateMediaAsset(selectedAsset.id, { alt: e.target.value })}
                  className="mt-1 w-full border border-[#746A60] bg-[#FAF9F6] p-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#24211E]">
                  Visibilité du média
                </label>
                <select
                  value={selectedAsset.visibility}
                  onChange={(e) => {
                    const nextVis = e.target.value as 'public' | 'private';
                    updateMediaAsset(selectedAsset.id, { visibility: nextVis });
                    onNotify(`Visibilité de « ${selectedAsset.title} » passée à ${nextVis}.`);
                  }}
                  className="mt-1 min-h-[38px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
                >
                  <option value="public">Public (utilisable dans le catalogue et le CMS)</option>
                  <option value="private">Privé (référence interne uniquement)</option>
                </select>
              </div>

              <div className="border-t border-[#D8D0C5] pt-3 text-xs">
                <p className="font-semibold text-[#7C6035]">
                  Références actives ({selectedUsages.length})
                </p>
                {selectedUsages.length === 0 ? (
                  <p className="mt-1 text-[#625A52]">
                    Ce média n’est utilisé dans aucun produit ni aucune page CMS.
                  </p>
                ) : (
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[#625A52]">
                    {selectedUsages.slice(0, 6).map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                    {selectedUsages.length > 6 && (
                      <li>… et {selectedUsages.length - 6} autre(s)</li>
                    )}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleDelete(selectedAsset.id)}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 border border-[#746A60] bg-[#FAF9F6] px-4 text-xs font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Supprimer ce média</span>
              </button>
            </aside>
          ) : (
            <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 text-xs text-[#625A52]">
              Sélectionnez un média dans la grille pour voir son aperçu et ses références.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
