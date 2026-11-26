import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  History,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../../store/LpbStoreContext';
import { CmsPageId, FaqItem, MediaAsset } from '../../types/lpb';
import { LPB_EASE } from '../motion';
import { MediaPickerModal } from './MediaPickerModal';

interface AdminCmsTabProps {
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

const PREDEFINED_PAGES: CmsPageId[] = [
  'accueil',
  'notre-maison',
  'creations-sur-mesure',
  'boutique-contact',
  'faq',
];

export const AdminCmsTab: React.FC<AdminCmsTabProps> = ({ onNotify }) => {
  const prefersReduced = useReducedMotion();
  const {
    state,
    updateCmsDraftSection,
    reorderCmsDraftSections,
    saveCmsDraft,
    publishCmsPage,
    discardCmsDraft,
    restoreCmsRevisionToDraft,
    saveFaqItem,
    deleteFaqItem,
  } = useLpbStore();

  const [selectedPageId, setSelectedPageId] = useState<CmsPageId>('accueil');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('hero');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [isMediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [publishSummary, setPublishSummary] = useState('');

  // État local pour ajout rapide FAQ sur la page FAQ
  const [newFaqQuestion, setNewFaqQuestion] = useState('');
  const [newFaqAnswer, setNewFaqAnswer] = useState('');
  const [newFaqCategory, setNewFaqCategory] =
    useState<FaqItem['category']>('Commandes & Retrait');

  const page = state.cmsPages[selectedPageId];

  const orderedDraftSections = useMemo(
    () => [...page.draft.sections].sort((a, b) => a.order - b.order),
    [page.draft.sections]
  );

  const activeSection = useMemo(
    () =>
      orderedDraftSections.find((s) => s.id === selectedSectionId) ||
      orderedDraftSections[0],
    [orderedDraftSections, selectedSectionId]
  );

  const handleSelectPage = (pageId: CmsPageId) => {
    setSelectedPageId(pageId);
    const first = [...state.cmsPages[pageId].draft.sections].sort((a, b) => a.order - b.order)[0];
    if (first) setSelectedSectionId(first.id);
  };

  const handleMove = (sectionId: string, direction: 'up' | 'down') => {
    const ids = orderedDraftSections.map((s) => s.id);
    const idx = ids.indexOf(sectionId);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= ids.length) return;
    if (orderedDraftSections[idx].lockedOrder || orderedDraftSections[targetIdx].lockedOrder) {
      return;
    }
    const next = [...ids];
    const tmp = next[idx];
    next[idx] = next[targetIdx];
    next[targetIdx] = tmp;
    reorderCmsDraftSections(selectedPageId, next);
  };

  const handleDropOnSection = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    const draggedBlock = orderedDraftSections.find((s) => s.id === draggedId);
    const targetBlock = orderedDraftSections.find((s) => s.id === targetId);
    if (!draggedBlock || !targetBlock || draggedBlock.lockedOrder || targetBlock.lockedOrder) {
      setDraggedId(null);
      return;
    }
    const ids = orderedDraftSections.map((s) => s.id).filter((id) => id !== draggedId);
    const targetIdx = ids.indexOf(targetId);
    ids.splice(targetIdx, 0, draggedId);
    reorderCmsDraftSections(selectedPageId, ids);
    setDraggedId(null);
  };

  const handleSelectImage = (asset: MediaAsset) => {
    if (!activeSection) return;
    updateCmsDraftSection(selectedPageId, activeSection.id, {
      imageUrl: asset.url,
      imageAlt: asset.alt || asset.title,
      isOfficialPhoto: asset.source === 'official',
    });
    onNotify(`Image « ${asset.title} » associée au brouillon de « ${activeSection.label} ».`);
  };

  const handleSaveDraft = () => {
    saveCmsDraft(selectedPageId);
    onNotify(
      `Brouillon de « ${page.label} » enregistré. Le site public reste inchangé jusqu’à publication.`
    );
  };

  const handlePublish = () => {
    publishCmsPage(selectedPageId, publishSummary);
    setPublishSummary('');
    onNotify(`Page « ${page.label} » publiée immédiatement sur le site public.`);
  };

  const handleAddFaq = () => {
    if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
    saveFaqItem({
      id: `faq-${Date.now()}`,
      category: newFaqCategory,
      question: newFaqQuestion.trim(),
      answer: newFaqAnswer.trim(),
      featuredOnHome: false,
      requiresDelivery: newFaqCategory === 'Livraison' ? true : undefined,
    });
    setNewFaqQuestion('');
    setNewFaqAnswer('');
    onNotify('Question ajoutée à la FAQ.');
  };

  const previewUrl = `${page.route}${page.route.includes('?') ? '&' : '?'}preview=draft`;

  return (
    <div className="space-y-6">
      {/* Architecture CMS cadrée (sans constructeur libre) */}
      <div className="border border-[#D8D0C5] bg-[#F4F1EA] px-4 py-3 text-xs text-[#24211E]">
        <strong>CMS à gabarits prédéfinis :</strong> chaque page possède ses sections structurées
        conformes au Design System LE PAIN BUL. Modifiez textes, images, ordre et visibilité en{' '}
        <strong>brouillon</strong>, prévisualisez sans impacter le site public, puis publiez.
      </div>

      {/* Sélecteur des 5 pages prédéfinies */}
      <div className="flex flex-wrap items-center gap-2">
        {PREDEFINED_PAGES.map((pid) => {
          const item = state.cmsPages[pid];
          const active = pid === selectedPageId;
          return (
            <button
              key={pid}
              type="button"
              onClick={() => handleSelectPage(pid)}
              className={`inline-flex min-h-[40px] items-center gap-2 border px-4 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#24211E] bg-[#24211E] text-[#FAF9F6]'
                  : 'border-[#D8D0C5] bg-[#FFFFFF] text-[#24211E] hover:border-[#746A60]'
              }`}
            >
              <span>{item.label}</span>
              {item.hasUnpublishedChanges && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-[#7C6035] text-[#FAF9F6]' : 'bg-[#F4F1EA] text-[#7C6035]'
                  }`}
                >
                  Brouillon
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Barre d'actions Brouillon / Prévisualiser / Publier */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#D8D0C5] bg-[#FFFFFF] p-4">
        <div>
          <p className="text-sm font-medium text-[#24211E]">
            {page.label} <span className="text-xs font-normal text-[#625A52]">({page.route})</span>
          </p>
          <p className="text-xs text-[#625A52]">
            {page.hasUnpublishedChanges
              ? 'Modifications en brouillon non encore publiées sur le site public.'
              : 'Le brouillon est identique à la version publiée actuellement en ligne.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#746A60] bg-[#FAF9F6] px-3.5 text-xs font-medium text-[#24211E] hover:border-[#24211E]"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Enregistrer le brouillon</span>
          </button>

          <Link
            to={previewUrl}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#7C6035] bg-[#FFFFFF] px-3.5 text-xs font-medium text-[#7C6035] hover:bg-[#F4F1EA]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Prévisualiser le brouillon</span>
          </Link>

          {page.hasUnpublishedChanges && (
            <button
              type="button"
              onClick={() => {
                discardCmsDraft(selectedPageId);
                onNotify(`Brouillon de « ${page.label} » annulé.`);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D8D0C5] px-3 text-xs text-[#625A52] hover:border-[#24211E] hover:text-[#24211E]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Annuler brouillon</span>
            </button>
          )}

          <button
            type="button"
            onClick={handlePublish}
            className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#24211E] px-4 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035]"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Publier</span>
          </button>
        </div>
      </div>

      {/* Grille éditeur : liste sections (drag & drop + boutons) à gauche, formulaire section à droite */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-5">
            <h3 className="font-serif text-xl font-normal text-[#24211E]">
              Sections prédéfinies ({orderedDraftSections.length})
            </h3>
            <p className="mt-0.5 text-[11px] text-[#625A52]">
              Glissez-déposez ou utilisez les flèches pour réordonner les sections autorisées.
            </p>

            <ul className="mt-4 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
              {orderedDraftSections.map((sec, idx) => {
                const isSelected = activeSection?.id === sec.id;
                return (
                  <motion.li
                    key={sec.id}
                    layout={prefersReduced ? false : 'position'}
                    transition={{ duration: 0.22, ease: LPB_EASE }}
                    draggable={!sec.lockedOrder}
                    onDragStart={() => setDraggedId(sec.id)}
                    onDragOver={(e) => {
                      if (!sec.lockedOrder) e.preventDefault();
                    }}
                    onDrop={() => handleDropOnSection(sec.id)}
                    className={`flex items-center justify-between gap-2 py-3 px-2 transition-colors ${
                      isSelected ? 'bg-[#F4F1EA]' : 'bg-[#FFFFFF]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedSectionId(sec.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <GripVertical
                        className={`h-4 w-4 shrink-0 ${
                          sec.lockedOrder ? 'text-[#D8D0C5]' : 'text-[#625A52] cursor-grab'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#24211E]">
                          <span className="tabular-price mr-1.5 text-[#7C6035]">0{idx + 1}</span>
                          {sec.label}
                        </p>
                        <p className="truncate text-[11px] text-[#625A52]">{sec.title}</p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={
                          sec.lockedOrder || idx === 0 || orderedDraftSections[idx - 1]?.lockedOrder
                        }
                        onClick={() => handleMove(sec.id, 'up')}
                        aria-label={`Monter ${sec.label}`}
                        className="inline-flex h-7 w-7 items-center justify-center border border-[#D8D0C5] text-[#24211E] hover:border-[#24211E] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={
                          sec.lockedOrder ||
                          idx === orderedDraftSections.length - 1 ||
                          orderedDraftSections[idx + 1]?.lockedOrder
                        }
                        onClick={() => handleMove(sec.id, 'down')}
                        aria-label={`Descendre ${sec.label}`}
                        className="inline-flex h-7 w-7 items-center justify-center border border-[#D8D0C5] text-[#24211E] hover:border-[#24211E] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCmsDraftSection(selectedPageId, sec.id, { visible: !sec.visible })
                        }
                        aria-pressed={sec.visible}
                        aria-label={`${sec.visible ? 'Masquer' : 'Activer'} ${sec.label}`}
                        className={`inline-flex h-7 w-7 items-center justify-center border ${
                          sec.visible
                            ? 'border-[#746A60] bg-[#FAF9F6] text-[#24211E]'
                            : 'border-[#D8D0C5] bg-[#F4F1EA] text-[#625A52]'
                        }`}
                      >
                        {sec.visible ? (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </section>

          {/* Révisions locales */}
          <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#7C6035]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-normal text-[#24211E]">
                Révisions locales ({page.revisions.length})
              </h3>
            </div>
            <p className="mt-1 text-[11px] text-[#625A52]">
              Restaurer une révision la charge dans le <strong>brouillon</strong> sans modifier le
              site public avant publication.
            </p>

            <ul className="mt-3 divide-y divide-[#D8D0C5]/70 text-xs">
              {page.revisions.map((rev) => (
                <li key={rev.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#24211E]">{rev.summary}</p>
                    <p className="text-[11px] text-[#625A52]">
                      {new Date(rev.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      restoreCmsRevisionToDraft(selectedPageId, rev.id);
                      onNotify(
                        `Révision « ${rev.summary} » restaurée dans le brouillon de ${page.label}.`
                      );
                    }}
                    className="shrink-0 border border-[#746A60] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]"
                  >
                    Restaurer en brouillon
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Formulaire d'édition de la section active */}
        <div className="lg:col-span-7 space-y-6">
          {activeSection && (
            <motion.section
              key={`${selectedPageId}-${activeSection.id}`}
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: LPB_EASE }}
              className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8D0C5] pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                    Gabarit prédéfini · {activeSection.templateKey}
                  </p>
                  <h3 className="font-serif text-2xl font-normal text-[#24211E]">
                    {activeSection.label}
                  </h3>
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-[#24211E]">
                  <input
                    type="checkbox"
                    checked={activeSection.visible}
                    onChange={(e) =>
                      updateCmsDraftSection(selectedPageId, activeSection.id, {
                        visible: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#24211E]"
                  />
                  <span>Section active</span>
                </label>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#24211E]">
                    Surtitre (eyebrow)
                  </label>
                  <input
                    type="text"
                    value={activeSection.eyebrow || ''}
                    onChange={(e) =>
                      updateCmsDraftSection(selectedPageId, activeSection.id, {
                        eyebrow: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#24211E]">Titre principal</label>
                  <input
                    type="text"
                    value={activeSection.title}
                    onChange={(e) =>
                      updateCmsDraftSection(selectedPageId, activeSection.id, {
                        title: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#24211E]">
                    Sous-titre / Texte introductif
                  </label>
                  <textarea
                    rows={3}
                    value={activeSection.subtitle || ''}
                    onChange={(e) =>
                      updateCmsDraftSection(selectedPageId, activeSection.id, {
                        subtitle: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#746A60] bg-[#FAF9F6] p-3 text-sm"
                  />
                </div>

                {activeSection.body !== undefined && (
                  <div>
                    <label className="block text-xs font-medium text-[#24211E]">
                      Paragraphe complémentaire
                    </label>
                    <textarea
                      rows={3}
                      value={activeSection.body}
                      onChange={(e) =>
                        updateCmsDraftSection(selectedPageId, activeSection.id, {
                          body: e.target.value,
                        })
                      }
                      className="mt-1 w-full border border-[#746A60] bg-[#FAF9F6] p-3 text-sm"
                    />
                  </div>
                )}

                {activeSection.ctaLabel !== undefined && (
                  <div>
                    <label className="block text-xs font-medium text-[#24211E]">
                      Libellé du bouton principal
                    </label>
                    <input
                      type="text"
                      value={activeSection.ctaLabel}
                      onChange={(e) =>
                        updateCmsDraftSection(selectedPageId, activeSection.id, {
                          ctaLabel: e.target.value,
                        })
                      }
                      className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
                    />
                  </div>
                )}

                {activeSection.imageUrl !== undefined && (
                  <div className="border border-[#D8D0C5] bg-[#FAF9F6] p-4">
                    <p className="text-xs font-medium text-[#24211E]">Image de la section</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <img
                        src={activeSection.imageUrl}
                        alt={activeSection.imageAlt || activeSection.label}
                        className="h-24 w-32 border border-[#D8D0C5] object-cover"
                      />
                      <div className="flex-1 space-y-2">
                        <p className="text-xs text-[#625A52]">
                          {activeSection.imageAlt || 'Aucun texte alternatif'}
                        </p>
                        <button
                          type="button"
                          onClick={() => setMediaPickerOpen(true)}
                          className="inline-flex min-h-[36px] items-center gap-2 border border-[#746A60] bg-[#FFFFFF] px-3 text-xs font-medium text-[#24211E] hover:border-[#24211E]"
                        >
                          <ImageIcon className="h-3.5 w-3.5 text-[#7C6035]" aria-hidden="true" />
                          <span>Choisir dans la médiathèque</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="border-t border-[#D8D0C5] pt-4">
                  <label className="block text-xs font-medium text-[#24211E]">
                    Note de révision (facultatif lors de la publication)
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={publishSummary}
                      onChange={(e) => setPublishSummary(e.target.value)}
                      placeholder="Ex. Mise à jour du titre Hero pour présentation client"
                      className="min-h-[38px] flex-1 border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handlePublish}
                      className="min-h-[38px] bg-[#24211E] px-4 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
                    >
                      Publier cette page
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* Gestion des questions FAQ directement sur la page CMS FAQ */}
          {selectedPageId === 'faq' && (
            <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 space-y-4">
              <h3 className="font-serif text-2xl font-normal text-[#24211E]">
                Contenus éditoriaux FAQ ({state.faq.length})
              </h3>
              <ul className="divide-y divide-[#D8D0C5] border-y border-[#D8D0C5] text-xs">
                {state.faq.map((faq) => (
                  <li key={faq.id} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <span className="text-[11px] font-medium text-[#7C6035]">{faq.category}</span>
                      <p className="font-medium text-[#24211E]">{faq.question}</p>
                      <p className="mt-0.5 text-[#625A52]">{faq.answer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        deleteFaqItem(faq.id);
                        onNotify('Question retirée de la FAQ.');
                      }}
                      aria-label={`Supprimer la question ${faq.question}`}
                      className="p-1 text-[#625A52] hover:text-[#24211E]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="space-y-3 border border-[#D8D0C5] bg-[#FAF9F6] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Ajouter une question FAQ
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={newFaqCategory}
                    onChange={(e) => setNewFaqCategory(e.target.value as FaqItem['category'])}
                    className="min-h-[38px] border border-[#746A60] bg-[#FFFFFF] px-3 text-xs"
                  >
                    <option value="Commandes & Retrait">Commandes & Retrait</option>
                    <option value="Livraison">Livraison</option>
                    <option value="Créations & Conservation">Créations & Conservation</option>
                    <option value="Sur mesure">Sur mesure</option>
                    <option value="Boutique Rabat">Boutique Rabat</option>
                  </select>
                  <input
                    type="text"
                    value={newFaqQuestion}
                    onChange={(e) => setNewFaqQuestion(e.target.value)}
                    placeholder="Intitulé de la question"
                    className="min-h-[38px] border border-[#746A60] bg-[#FFFFFF] px-3 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newFaqAnswer}
                  onChange={(e) => setNewFaqAnswer(e.target.value)}
                  placeholder="Réponse claire et concise…"
                  className="w-full border border-[#746A60] bg-[#FFFFFF] p-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddFaq}
                  className="inline-flex min-h-[36px] items-center gap-1.5 bg-[#24211E] px-4 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ajouter à la FAQ</span>
                </button>
              </div>
            </section>
          )}
        </div>
      </div>

      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={handleSelectImage}
        selectedUrl={activeSection?.imageUrl}
        publicOnly
      />
    </div>
  );
};
