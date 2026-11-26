import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useLpbStore } from '../../store/LpbStoreContext';
import { STORAGE_KEY } from '../../data/initialData';
import { estimateStateSizeKb } from '../../utils/storageAndMedia';

interface AdminDataTabProps {
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export const AdminDataTab: React.FC<AdminDataTabProps> = ({ onNotify }) => {
  const {
    state,
    loadSampleDemoData,
    prepareClientPresentationState,
    exportDemoStateJson,
    importDemoStateJson,
    resetDemoStore,
  } = useLpbStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'presentation' | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const storageKb = useMemo(() => estimateStateSizeKb(state), [state]);

  const handleExport = () => {
    const json = exportDemoStateJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `le-pain-bul-demo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify('Export JSON (schéma lpb-demo:v1) téléchargé.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);

    try {
      const text = await file.text();
      const result = importDemoStateJson(text);
      if (!result.ok) {
        setImportError(result.error || 'Schéma JSON invalide.');
        onNotify(result.error || 'Importation JSON refusée.', 'error');
      } else {
        onNotify('Données JSON validées et importées avec succès.');
      }
    } catch {
      const msg = 'Impossible de lire le fichier JSON sélectionné.';
      setImportError(msg);
      onNotify(msg, 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const executeConfirmedAction = () => {
    if (confirmAction === 'reset') {
      resetDemoStore();
      onNotify('Démo réinitialisée à un état vierge (catalogue initial, 0 commande).');
    } else if (confirmAction === 'presentation') {
      prepareClientPresentationState();
      onNotify('État propre de présentation client restauré (avec données d’exemple simulées).');
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      {/* État du stockage local */}
      <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 text-[#7C6035]" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                Stockage local versionné (<code>{STORAGE_KEY}</code>)
              </h2>
              <p className="mt-1 text-xs text-[#625A52]">
                Toutes les modifications persistent après rafraîchissement et se synchronisent
                automatiquement entre plusieurs onglets du même navigateur.
              </p>
            </div>
          </div>

          <div className="border border-[#D8D0C5] bg-[#FAF9F6] px-4 py-2.5 text-right">
            <p className="text-[11px] uppercase tracking-[0.1em] text-[#7C6035]">Volume local</p>
            <p className="tabular-price text-lg font-semibold text-[#24211E]">{storageKb} Ko</p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#D8D0C5] pt-5 text-xs sm:grid-cols-4">
          <div>
            <dt className="text-[#625A52]">Produits</dt>
            <dd className="tabular-price mt-0.5 text-base font-semibold text-[#24211E]">
              {state.products.length}
            </dd>
          </div>
          <div>
            <dt className="text-[#625A52]">Commandes démo</dt>
            <dd className="tabular-price mt-0.5 text-base font-semibold text-[#24211E]">
              {state.demoOrders.length}
            </dd>
          </div>
          <div>
            <dt className="text-[#625A52]">Demandes sur mesure</dt>
            <dd className="tabular-price mt-0.5 text-base font-semibold text-[#24211E]">
              {state.customRequests.length}
            </dd>
          </div>
          <div>
            <dt className="text-[#625A52]">Médias locaux</dt>
            <dd className="tabular-price mt-0.5 text-base font-semibold text-[#24211E]">
              {state.mediaLibrary.length}
            </dd>
          </div>
        </dl>
      </section>

      {/* Actions principales de gestion démo */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Préparer rendez-vous client + Charger exemple */}
        <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 space-y-4">
          <h3 className="font-serif text-2xl font-normal text-[#24211E]">
            Préparer un rendez-vous client
          </h3>
          <p className="text-xs leading-relaxed text-[#625A52]">
            Revenez en un clic à un jeu de présentation propre : panier vidé, catalogue de 16
            produits intacts, CMS publié et 4 commandes simulées réparties dans le Kanban.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => setConfirmAction('presentation')}
              className="inline-flex min-h-[42px] items-center gap-2 bg-[#24211E] px-4 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>État propre rendez-vous client</span>
            </button>

            <button
              type="button"
              onClick={() => {
                loadSampleDemoData();
                onNotify('Données d’exemple simulées ajoutées (commandes, sur mesure, contact).');
              }}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#746A60] bg-[#FAF9F6] px-4 text-xs font-medium text-[#24211E] hover:border-[#24211E]"
            >
              <span>Charger des données d’exemple</span>
            </button>
          </div>
        </section>

        {/* Export / Import JSON avec validation de schéma */}
        <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 space-y-4">
          <h3 className="font-serif text-2xl font-normal text-[#24211E]">
            Exporter & Importer (JSON)
          </h3>
          <p className="text-xs leading-relaxed text-[#625A52]">
            Sauvegardez une configuration complète pour la recharger sur un autre poste. L’import
            vérifie strictement la conformité au schéma <code>lpb-demo:v1</code>.
          </p>

          {importError && (
            <div
              role="alert"
              className="border border-[#B89D69] bg-[#F4F1EA] p-3 text-xs text-[#24211E]"
            >
              {importError}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#746A60] bg-[#FAF9F6] px-4 text-xs font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Exporter les données (.json)</span>
            </button>

            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#746A60] bg-[#FFFFFF] px-4 text-xs font-medium text-[#24211E] hover:border-[#24211E]">
              <Upload className="h-4 w-4 text-[#7C6035]" aria-hidden="true" />
              <span>Importer des données (.json)</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="sr-only"
              />
            </label>
          </div>
        </section>
      </div>

      {/* Réinitialisation complète avec confirmation */}
      <section className="border border-[#B89D69] bg-[#F4F1EA] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-2xl font-normal text-[#24211E]">
              Réinitialiser la démo (état vierge)
            </h3>
            <p className="mt-1 text-xs text-[#625A52]">
              Vide toutes les commandes, demandes sur mesure, messages, brouillons CMS et médias
              importés pour repartir sur un socle vierge.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex min-h-[42px] items-center gap-2 border border-[#24211E] bg-[#FFFFFF] px-5 text-xs font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Réinitialiser la démo</span>
          </button>
        </div>
      </section>

      {/* Modale de confirmation accessible */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmer l’opération sur les données de démonstration"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#24211E]/50 backdrop-blur-[1px]"
            onClick={() => setConfirmAction(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md border border-[#D8D0C5] bg-[#FAF9F6] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#7C6035]" aria-hidden="true" />
              <div>
                <h4 className="font-serif text-2xl font-normal text-[#24211E]">
                  {confirmAction === 'reset'
                    ? 'Confirmer la réinitialisation complète ?'
                    : 'Restaurer l’état propre rendez-vous client ?'}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#625A52]">
                  {confirmAction === 'reset'
                    ? 'Toutes les commandes, demandes sur mesure, messages, paniers et brouillons locaux seront effacés et remplacés par l’état vierge.'
                    : 'Vos essais locaux seront remplacés par un catalogue propre, un CMS publié et les 4 commandes d’exemple simulées prêtes pour la présentation.'}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="min-h-[40px] border border-[#746A60] bg-[#FFFFFF] px-4 text-xs font-medium text-[#24211E]"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                className="min-h-[40px] bg-[#24211E] px-5 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
