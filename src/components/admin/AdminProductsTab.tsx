import React, { useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useLpbStore } from '../../store/LpbStoreContext';
import {
  FulfillmentMode,
  MediaAsset,
  Product,
  ProductAvailability,
  ProductVariant,
  TimeSlotId,
} from '../../types/lpb';
import { formatMadFromCents } from '../../utils/format';
import { PACK_ASSETS } from '../../data/cmsAndMediaData';
import { AnimatedModal } from '../motion';
import { MediaPickerModal } from './MediaPickerModal';

interface AdminProductsTabProps {
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

const ALL_SLOTS: { id: TimeSlotId; label: string }[] = [
  { id: 'matin', label: 'Matin' },
  { id: 'midi', label: 'Midi' },
  { id: 'apres_midi', label: 'Après-midi' },
  { id: 'soir', label: 'Soir / Fin de journée' },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export const AdminProductsTab: React.FC<AdminProductsTabProps> = ({ onNotify }) => {
  const { state, saveProduct, deleteProduct, toggleProductPublished, updateProductAvailability } =
    useLpbStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'hidden' | 'unavailable'>(
    'all'
  );
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [isMediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const categoryNameMap = useMemo(
    () => new Map(state.collections.map((c) => [c.id, c.name])),
    [state.collections]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.products]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .filter((p) => {
        if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
        if (statusFilter === 'published' && !p.published) return false;
        if (statusFilter === 'hidden' && p.published) return false;
        if (statusFilter === 'unavailable' && p.availability !== 'unavailable') return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
        );
      });
  }, [state.products, search, categoryFilter, statusFilter]);

  const openCreateModal = () => {
    const defaultCategory = state.collections[0]?.id || 'col-patisseries';
    const nextSort = Math.max(0, ...state.products.map((p) => p.sortOrder)) + 1;
    const fresh: Product = {
      id: `prod-custom-${Date.now()}`,
      slug: '',
      title: '',
      categoryId: defaultCategory,
      universeId: 'uni-patisserie',
      shortDescription: '',
      description: '',
      images: [
        {
          url: PACK_ASSETS.officialChocolateCenter,
          alt: 'Création pâtissière LE PAIN BUL',
          isOfficialPhoto: true,
        },
      ],
      priceCents: 4800,
      variants: [
        {
          id: `var-${Date.now()}-1`,
          label: 'Format individuel',
          options: { format: 'Individuel' },
          priceCents: 4800,
          available: true,
        },
      ],
      availability: 'available',
      preparationLeadHours: 4,
      preparationNote: 'Préparé à la commande dans notre atelier de Rabat.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: [0, 2, 3, 4, 5, 6],
        allowedSlots: ['matin', 'midi', 'apres_midi', 'soir'],
        preparationLeadHours: 4,
      },
      ingredients: '',
      allergens: [],
      conservation: 'À conserver entre 4 °C et 6 °C.',
      tastingNotes: [],
      photoCreditNote: 'Photographie sélectionnée depuis la médiathèque locale.',
      published: true,
      sortOrder: nextSort,
      featuredOnHome: false,
    };
    setFormError(null);
    setIsNewProduct(true);
    setEditingProduct(fresh);
  };

  const openEditModal = (product: Product) => {
    setFormError(null);
    setIsNewProduct(false);
    setEditingProduct({
      ...product,
      images: product.images.map((i) => ({ ...i })),
      variants: product.variants.map((v) => ({ ...v, options: { ...v.options } })),
      fulfillment: {
        ...product.fulfillment,
        modes: [...product.fulfillment.modes],
        allowedDays: [...product.fulfillment.allowedDays],
        allowedSlots: [...product.fulfillment.allowedSlots],
      },
      allergens: product.allergens ? [...product.allergens] : [],
      tastingNotes: [...product.tastingNotes],
    });
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (editingProduct.title.trim().length < 2) {
      setFormError('Veuillez renseigner un nom de produit.');
      return;
    }
    if (editingProduct.variants.length === 0) {
      setFormError('Le produit doit comporter au moins une variante.');
      return;
    }
    if (editingProduct.fulfillment.modes.length === 0) {
      setFormError('Sélectionnez au moins un mode de réception (retrait ou livraison).');
      return;
    }
    if (editingProduct.fulfillment.allowedSlots.length === 0) {
      setFormError('Sélectionnez au moins un créneau autorisé.');
      return;
    }

    const availableVariantPrices = editingProduct.variants
      .filter((v) => v.available)
      .map((v) => v.priceCents);
    const minPriceCents =
      availableVariantPrices.length > 0
        ? Math.min(...availableVariantPrices)
        : Math.min(...editingProduct.variants.map((v) => v.priceCents));

    const cleanSlug = editingProduct.slug.trim() || slugify(editingProduct.title);
    const finalProduct: Product = {
      ...editingProduct,
      title: editingProduct.title.trim(),
      slug: cleanSlug,
      shortDescription:
        editingProduct.shortDescription.trim() || editingProduct.description.trim().slice(0, 110),
      description:
        editingProduct.description.trim() || editingProduct.shortDescription.trim(),
      priceCents: minPriceCents,
      fulfillment: {
        ...editingProduct.fulfillment,
        preparationLeadHours: editingProduct.preparationLeadHours,
      },
    };

    saveProduct(finalProduct);
    setEditingProduct(null);
    onNotify(
      isNewProduct
        ? `Produit « ${finalProduct.title} » créé et synchronisé avec l’E-Shop.`
        : `Modifications de « ${finalProduct.title} » enregistrées et visibles dans l’E-Shop.`
    );
  };

  const handlePickMedia = (asset: MediaAsset) => {
    if (!editingProduct) return;
    const nextImg = {
      url: asset.url,
      alt: asset.alt || editingProduct.title || asset.title,
      isOfficialPhoto: asset.source === 'official',
    };
    setEditingProduct({
      ...editingProduct,
      images: [nextImg, ...editingProduct.images.filter((i) => i.url !== asset.url)],
    });
  };

  const addVariantRow = () => {
    if (!editingProduct) return;
    const newVar: ProductVariant = {
      id: `var-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      label: 'Nouvelle variante',
      options: { format: 'Standard' },
      priceCents: editingProduct.priceCents || 5000,
      available: true,
    };
    setEditingProduct({
      ...editingProduct,
      variants: [...editingProduct.variants, newVar],
    });
  };

  const toggleMode = (mode: FulfillmentMode) => {
    if (!editingProduct) return;
    const exists = editingProduct.fulfillment.modes.includes(mode);
    const nextModes = exists
      ? editingProduct.fulfillment.modes.filter((m) => m !== mode)
      : [...editingProduct.fulfillment.modes, mode];
    setEditingProduct({
      ...editingProduct,
      fulfillment: { ...editingProduct.fulfillment, modes: nextModes },
    });
  };

  const toggleSlot = (slot: TimeSlotId) => {
    if (!editingProduct) return;
    const exists = editingProduct.fulfillment.allowedSlots.includes(slot);
    const nextSlots = exists
      ? editingProduct.fulfillment.allowedSlots.filter((s) => s !== slot)
      : [...editingProduct.fulfillment.allowedSlots, slot];
    setEditingProduct({
      ...editingProduct,
      fulfillment: { ...editingProduct.fulfillment, allowedSlots: nextSlots },
    });
  };

  return (
    <div className="space-y-6">
      {/* Barre filtres + bouton création */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D8D0C5] bg-[#FFFFFF] p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625A52]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un produit…"
              className="min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] pl-9 pr-3 text-sm text-[#24211E]"
            />
          </div>

          <select
            aria-label="Filtrer par catégorie"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[40px] border border-[#746A60] bg-[#FAF9F6] px-3 text-xs text-[#24211E]"
          >
            <option value="all">Toutes les catégories</option>
            {state.collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par statut"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'published' | 'hidden' | 'unavailable')
            }
            className="min-h-[40px] border border-[#746A60] bg-[#FAF9F6] px-3 text-xs text-[#24211E]"
          >
            <option value="all">Tous les statuts</option>
            <option value="published">Publiés</option>
            <option value="hidden">Masqués</option>
            <option value="unavailable">Indisponibles</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[40px] items-center gap-2 bg-[#24211E] px-4 py-2 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nouveau produit</span>
        </button>
      </div>

      {/* Tableau produits */}
      <div className="border border-[#D8D0C5] bg-[#FFFFFF]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D0C5] bg-[#F4F1EA] text-[#7C6035]">
                <th className="py-3 pl-4 pr-2 font-semibold">Ordre</th>
                <th className="py-3 px-3 font-semibold">Produit</th>
                <th className="py-3 px-3 font-semibold">Catégorie</th>
                <th className="py-3 px-3 font-semibold">Prix dès</th>
                <th className="py-3 px-3 font-semibold">Variantes</th>
                <th className="py-3 px-3 font-semibold">Disponibilité</th>
                <th className="py-3 px-3 font-semibold">Visibilité</th>
                <th className="py-3 pl-3 pr-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D0C5]/80">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-[#FAF9F6]/70">
                  <td className="tabular-price py-3 pl-4 pr-2 font-medium text-[#625A52]">
                    #{product.sortOrder}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images[0]?.url || PACK_ASSETS.officialChocolateCenter}
                        alt={product.title}
                        className="h-11 w-9 shrink-0 border border-[#D8D0C5] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-[#24211E]">{product.title}</p>
                        <p className="truncate max-w-[240px] text-[11px] text-[#625A52]">
                          Délai {product.preparationLeadHours} h · {product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#625A52]">
                    {categoryNameMap.get(product.categoryId) || product.categoryId}
                  </td>
                  <td className="tabular-price py-3 px-3 font-semibold text-[#24211E]">
                    {formatMadFromCents(product.priceCents)}
                  </td>
                  <td className="tabular-price py-3 px-3 text-[#625A52]">
                    {product.variants.length}
                  </td>
                  <td className="py-3 px-3">
                    <select
                      aria-label={`Disponibilité de ${product.title}`}
                      value={product.availability}
                      onChange={(e) => {
                        updateProductAvailability(
                          product.id,
                          e.target.value as ProductAvailability
                        );
                        onNotify(`Disponibilité de « ${product.title} » mise à jour.`);
                      }}
                      className="min-h-[34px] border border-[#746A60] bg-[#FAF9F6] px-2 text-xs text-[#24211E]"
                    >
                      <option value="available">Disponible</option>
                      <option value="preorder">Précommande</option>
                      <option value="unavailable">Indisponible</option>
                    </select>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => {
                        toggleProductPublished(product.id);
                        onNotify(
                          product.published
                            ? `« ${product.title} » masqué de l’E-Shop.`
                            : `« ${product.title} » publié dans l’E-Shop.`
                        );
                      }}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 border px-2.5 text-[11px] font-medium ${
                        product.published
                          ? 'border-[#746A60] bg-[#FAF9F6] text-[#24211E]'
                          : 'border-[#D8D0C5] bg-[#F4F1EA] text-[#625A52]'
                      }`}
                    >
                      {product.published ? (
                        <>
                          <Eye className="h-3.5 w-3.5 text-[#7C6035]" aria-hidden="true" />
                          <span>Publié</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Masqué</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-3 pl-3 pr-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex min-h-[32px] items-center gap-1 border border-[#746A60] bg-[#FFFFFF] px-2.5 text-[11px] font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Modifier</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteProduct(product.id);
                          onNotify(`Produit « ${product.title} » retiré du catalogue local.`);
                        }}
                        aria-label={`Supprimer ${product.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#D8D0C5] text-[#625A52] hover:border-[#24211E] hover:text-[#24211E]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-[#625A52]">
                    Aucun produit ne correspond à ces filtres.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panneau latéral d'édition / création produit */}
      <AnimatedModal
        open={Boolean(editingProduct)}
        onClose={() => setEditingProduct(null)}
        variant="right-drawer"
        ariaLabel={
          editingProduct
            ? isNewProduct
              ? 'Créer un produit'
              : `Modifier ${editingProduct.title}`
            : 'Éditeur produit'
        }
        zIndexClass="z-40"
        containerClassName="flex justify-end"
        backdropClassName="bg-[#24211E]/45 backdrop-blur-[1px]"
        panelClassName="relative z-10 flex h-full w-full max-w-[680px] flex-col border-l border-[#D8D0C5] bg-[#FAF9F6] shadow-2xl"
      >
        {editingProduct && (
          <form onSubmit={handleSaveEditor} className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-[#D8D0C5] bg-[#FFFFFF] px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                  {isNewProduct ? 'Création catalogue' : 'Édition produit'}
                </p>
                <h3 className="font-serif text-2xl font-normal text-[#24211E]">
                  {editingProduct.title || 'Nouveau produit LE PAIN BUL'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Fermer l’éditeur"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C5] text-[#24211E] hover:border-[#24211E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {formError && (
                <div
                  role="alert"
                  className="border border-[#B89D69] bg-[#F4F1EA] px-4 py-3 text-xs font-medium text-[#24211E]"
                >
                  {formError}
                </div>
              )}

              {/* Image principale + Médiathèque */}
              <div className="flex flex-wrap items-center gap-4 border border-[#D8D0C5] bg-[#FFFFFF] p-4">
                <img
                  src={editingProduct.images[0]?.url || PACK_ASSETS.officialChocolateCenter}
                  alt={editingProduct.images[0]?.alt || 'Aperçu produit'}
                  className="h-24 w-20 border border-[#D8D0C5] object-cover"
                />
                <div className="flex-1 space-y-2">
                  <p className="text-xs font-medium text-[#24211E]">Photographie principale (4:5)</p>
                  <p className="text-[11px] text-[#625A52]">
                    {editingProduct.images[0]?.alt || 'Sélectionnée depuis la médiathèque locale'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setMediaPickerOpen(true)}
                    className="inline-flex min-h-[36px] items-center gap-2 border border-[#746A60] bg-[#FAF9F6] px-3 text-xs font-medium text-[#24211E] hover:border-[#24211E]"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-[#7C6035]" aria-hidden="true" />
                    <span>Choisir dans la médiathèque</span>
                  </button>
                </div>
              </div>

              {/* Identité */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#24211E]">Nom du produit *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.title}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        title: e.target.value,
                        slug: isNewProduct ? slugify(e.target.value) : editingProduct.slug,
                      })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#24211E]">Catégorie</label>
                  <select
                    value={editingProduct.categoryId}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm"
                  >
                    {state.collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#24211E]">Disponibilité</label>
                  <select
                    value={editingProduct.availability}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        availability: e.target.value as ProductAvailability,
                      })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-xs"
                  >
                    <option value="available">Disponible</option>
                    <option value="preorder">Précommande</option>
                    <option value="unavailable">Indisponible</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#24211E]">
                    Délai préparation (heures)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={168}
                    value={editingProduct.preparationLeadHours}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        preparationLeadHours: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm tabular-price"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#24211E]">
                    Ordre d’affichage
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingProduct.sortOrder}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        sortOrder: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm tabular-price"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 border-y border-[#D8D0C5] py-3 text-xs">
                <label className="flex items-center gap-2 font-medium text-[#24211E]">
                  <input
                    type="checkbox"
                    checked={editingProduct.published}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, published: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#24211E]"
                  />
                  <span>Publié dans l’E-Shop</span>
                </label>
                <label className="flex items-center gap-2 font-medium text-[#24211E]">
                  <input
                    type="checkbox"
                    checked={editingProduct.featuredOnHome}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featuredOnHome: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#24211E]"
                  />
                  <span>Mis en avant sur l’accueil</span>
                </label>
              </div>

              {/* Descriptions */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#24211E]">
                    Accroche courte (grille)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.shortDescription}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#24211E]">
                    Description détaillée (modale produit)
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    className="mt-1 w-full border border-[#746A60] bg-[#FFFFFF] p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#24211E]">
                    Ingrédients (facultatif)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.ingredients || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, ingredients: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm"
                  />
                </div>
              </div>

              {/* Variantes & prix MAD */}
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                      Variantes & tarifs (MAD)
                    </h4>
                    <p className="text-[11px] text-[#625A52]">
                      Le prix affiché dans la grille est automatiquement le tarif le plus bas des
                      variantes actives.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="inline-flex min-h-[34px] items-center gap-1 border border-[#746A60] px-2.5 text-xs font-medium text-[#24211E] hover:bg-[#F4F1EA]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Variante</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {editingProduct.variants.map((variant, idx) => (
                    <div
                      key={variant.id}
                      className="grid grid-cols-1 gap-2 border border-[#D8D0C5] bg-[#FAF9F6] p-3 sm:grid-cols-12 sm:items-center"
                    >
                      <input
                        type="text"
                        value={variant.label}
                        onChange={(e) => {
                          const next = [...editingProduct.variants];
                          next[idx] = { ...variant, label: e.target.value };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                        placeholder="Libellé variante"
                        className="sm:col-span-5 min-h-[36px] border border-[#746A60] bg-[#FFFFFF] px-2.5 text-xs"
                      />
                      <div className="sm:col-span-3 flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={Math.round(variant.priceCents / 100)}
                          onChange={(e) => {
                            const mad = Math.max(0, Number(e.target.value) || 0);
                            const next = [...editingProduct.variants];
                            next[idx] = { ...variant, priceCents: Math.round(mad * 100) };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="min-h-[36px] w-full border border-[#746A60] bg-[#FFFFFF] px-2 text-right text-xs tabular-price"
                        />
                        <span className="text-[11px] text-[#625A52]">MAD</span>
                      </div>
                      <label className="sm:col-span-3 flex items-center gap-1.5 text-[11px] text-[#24211E]">
                        <input
                          type="checkbox"
                          checked={variant.available}
                          onChange={(e) => {
                            const next = [...editingProduct.variants];
                            next[idx] = { ...variant, available: e.target.checked };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="h-3.5 w-3.5 accent-[#24211E]"
                        />
                        <span>Active</span>
                      </label>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={editingProduct.variants.length <= 1}
                          onClick={() => {
                            setEditingProduct({
                              ...editingProduct,
                              variants: editingProduct.variants.filter((v) => v.id !== variant.id),
                            });
                          }}
                          aria-label="Retirer cette variante"
                          className="text-[#625A52] hover:text-[#24211E] disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Règles de retrait / livraison & créneaux */}
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4 space-y-3 text-xs">
                <h4 className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Compatibilité logistique
                </h4>
                <div className="flex flex-wrap gap-5">
                  <label className="flex items-center gap-2 text-[#24211E]">
                    <input
                      type="checkbox"
                      checked={editingProduct.fulfillment.modes.includes('retrait_boutique')}
                      onChange={() => toggleMode('retrait_boutique')}
                      className="h-3.5 w-3.5 accent-[#24211E]"
                    />
                    <span>Retrait boutique</span>
                  </label>
                  <label className="flex items-center gap-2 text-[#24211E]">
                    <input
                      type="checkbox"
                      checked={editingProduct.fulfillment.modes.includes('livraison_rabat')}
                      onChange={() => toggleMode('livraison_rabat')}
                      className="h-3.5 w-3.5 accent-[#24211E]"
                    />
                    <span>Livraison Rabat</span>
                  </label>
                </div>
                <div className="flex flex-wrap gap-4 pt-1">
                  {ALL_SLOTS.map((slot) => (
                    <label key={slot.id} className="flex items-center gap-1.5 text-[#24211E]">
                      <input
                        type="checkbox"
                        checked={editingProduct.fulfillment.allowedSlots.includes(slot.id)}
                        onChange={() => toggleSlot(slot.id)}
                        className="h-3.5 w-3.5 accent-[#24211E]"
                      />
                      <span>{slot.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#D8D0C5] bg-[#FFFFFF] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="min-h-[42px] border border-[#746A60] px-4 text-xs font-medium text-[#24211E] hover:bg-[#F4F1EA]"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="min-h-[42px] bg-[#24211E] px-6 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035]"
              >
                Enregistrer et publier dans le store
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>

      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={handlePickMedia}
        selectedUrl={editingProduct?.images[0]?.url}
        publicOnly
      />
    </div>
  );
};
