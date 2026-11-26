import React, { useState } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useLpbStore } from '../../store/LpbStoreContext';

interface AdminSettingsTabProps {
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({ onNotify }) => {
  const { state, updateSettings, toggleSectionVisibility } = useLpbStore();
  const { fulfillment, boutique, announcementBar } = state.settings;
  const [newBlockedDate, setNewBlockedDate] = useState('');

  const handleAddBlockedDate = () => {
    const trimmed = newBlockedDate.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return;
    if (fulfillment.blockedDates.includes(trimmed)) {
      setNewBlockedDate('');
      return;
    }
    updateSettings((prev) => ({
      ...prev,
      fulfillment: {
        ...prev.fulfillment,
        blockedDates: [...prev.fulfillment.blockedDates, trimmed].sort(),
      },
    }));
    setNewBlockedDate('');
    onNotify(`Date ${trimmed} bloquée dans le checkout.`);
  };

  return (
    <div className="space-y-8">
      {/* Services actifs, créneaux, zones & frais */}
      <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 space-y-6">
        <div className="border-b border-[#D8D0C5] pb-4">
          <h2 className="font-serif text-2xl font-normal text-[#24211E]">
            Services actifs, retrait, livraison & créneaux
          </h2>
          <p className="mt-1 text-xs text-[#625A52]">
            Le site public (checkout, panier, FAQ et boutique) n’affiche que les services activés
            ici. Les créneaux sont indépendants des horaires d’ouverture affichés ({boutique.hoursPrimary}).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                Modes de réception
              </h3>
              <div className="mt-3 space-y-3">
                <label className="flex items-center gap-3 text-sm font-medium text-[#24211E]">
                  <input
                    type="checkbox"
                    checked={fulfillment.pickupEnabled}
                    onChange={(e) => {
                      updateSettings((prev) => ({
                        ...prev,
                        fulfillment: { ...prev.fulfillment, pickupEnabled: e.target.checked },
                      }));
                      onNotify(
                        e.target.checked
                          ? 'Retrait en boutique activé.'
                          : 'Retrait en boutique désactivé.'
                      );
                    }}
                    className="h-4 w-4 accent-[#24211E]"
                  />
                  <span>Activer le retrait en boutique</span>
                </label>

                <label className="flex items-center gap-3 text-sm font-medium text-[#24211E]">
                  <input
                    type="checkbox"
                    checked={fulfillment.deliveryEnabled}
                    onChange={(e) => {
                      updateSettings((prev) => ({
                        ...prev,
                        fulfillment: { ...prev.fulfillment, deliveryEnabled: e.target.checked },
                      }));
                      onNotify(
                        e.target.checked
                          ? 'Livraison à Rabat activée.'
                          : 'Livraison à Rabat désactivée (masquée sur le site public).'
                      );
                    }}
                    className="h-4 w-4 accent-[#24211E]"
                  />
                  <span>Activer la livraison à Rabat</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="set-pickup-fee" className="block text-xs font-medium text-[#24211E]">
                Frais de préparation retrait (MAD)
              </label>
              <input
                id="set-pickup-fee"
                type="number"
                min={0}
                value={Math.round(fulfillment.pickupFeeCents / 100)}
                onChange={(e) => {
                  const mad = Math.max(0, Number(e.target.value) || 0);
                  updateSettings((prev) => ({
                    ...prev,
                    fulfillment: { ...prev.fulfillment, pickupFeeCents: Math.round(mad * 100) },
                  }));
                }}
                className="mt-1.5 min-h-[40px] w-36 border border-[#746A60] bg-[#FAF9F6] px-3 text-sm tabular-price"
              />
            </div>

            <div className="border-t border-[#D8D0C5] pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                Dates bloquées
              </h3>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="date"
                  aria-label="Date à bloquer"
                  value={newBlockedDate}
                  onChange={(e) => setNewBlockedDate(e.target.value)}
                  className="min-h-[38px] flex-1 border border-[#746A60] bg-[#FAF9F6] px-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddBlockedDate}
                  className="inline-flex min-h-[38px] items-center gap-1 bg-[#24211E] px-3 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bloquer</span>
                </button>
              </div>
              {fulfillment.blockedDates.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {fulfillment.blockedDates.map((iso) => (
                    <li
                      key={iso}
                      className="flex items-center justify-between border border-[#D8D0C5] bg-[#FAF9F6] px-3 py-1.5 text-xs"
                    >
                      <span className="tabular-price">{iso}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettings((prev) => ({
                            ...prev,
                            fulfillment: {
                              ...prev.fulfillment,
                              blockedDates: prev.fulfillment.blockedDates.filter((d) => d !== iso),
                            },
                          }))
                        }
                        aria-label={`Débloquer ${iso}`}
                        className="text-[#625A52] hover:text-[#24211E]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                Créneaux de retrait dédiés
              </h3>
              <ul className="mt-2.5 space-y-2">
                {fulfillment.pickupSlots.map((slot) => (
                  <li
                    key={slot.id}
                    className="flex items-center justify-between border border-[#D8D0C5] bg-[#FAF9F6] px-3 py-2 text-xs"
                  >
                    <label className="flex items-center gap-2 text-[#24211E]">
                      <input
                        type="checkbox"
                        checked={slot.enabled}
                        onChange={(e) =>
                          updateSettings((prev) => ({
                            ...prev,
                            fulfillment: {
                              ...prev.fulfillment,
                              pickupSlots: prev.fulfillment.pickupSlots.map((s) =>
                                s.id === slot.id ? { ...s, enabled: e.target.checked } : s
                              ),
                            },
                          }))
                        }
                        className="h-3.5 w-3.5 accent-[#24211E]"
                      />
                      <span className="font-medium">{slot.label}</span>
                    </label>
                    <span className="tabular-price text-[#625A52]">{slot.range}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                Créneaux de livraison dédiés
              </h3>
              <ul className="mt-2.5 space-y-2">
                {fulfillment.deliverySlots.map((slot) => (
                  <li
                    key={slot.id}
                    className="flex items-center justify-between border border-[#D8D0C5] bg-[#FAF9F6] px-3 py-2 text-xs"
                  >
                    <label className="flex items-center gap-2 text-[#24211E]">
                      <input
                        type="checkbox"
                        checked={slot.enabled}
                        onChange={(e) =>
                          updateSettings((prev) => ({
                            ...prev,
                            fulfillment: {
                              ...prev.fulfillment,
                              deliverySlots: prev.fulfillment.deliverySlots.map((s) =>
                                s.id === slot.id ? { ...s, enabled: e.target.checked } : s
                              ),
                            },
                          }))
                        }
                        className="h-3.5 w-3.5 accent-[#24211E]"
                      />
                      <span className="font-medium">{slot.label}</span>
                    </label>
                    <span className="tabular-price text-[#625A52]">{slot.range}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
              Zones de livraison & frais (MAD)
            </h3>
            <ul className="mt-2.5 space-y-2.5">
              {fulfillment.deliveryZones.map((zone) => (
                <li
                  key={zone.id}
                  className="border border-[#D8D0C5] bg-[#FAF9F6] p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 font-medium text-[#24211E]">
                      <input
                        type="checkbox"
                        checked={zone.enabled}
                        onChange={(e) =>
                          updateSettings((prev) => ({
                            ...prev,
                            fulfillment: {
                              ...prev.fulfillment,
                              deliveryZones: prev.fulfillment.deliveryZones.map((z) =>
                                z.id === zone.id ? { ...z, enabled: e.target.checked } : z
                              ),
                            },
                          }))
                        }
                        className="h-3.5 w-3.5 accent-[#24211E]"
                      />
                      <span>{zone.name}</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        step={5}
                        aria-label={`Frais en MAD pour ${zone.name}`}
                        value={Math.round(zone.feeCents / 100)}
                        onChange={(e) => {
                          const mad = Math.max(0, Number(e.target.value) || 0);
                          updateSettings((prev) => ({
                            ...prev,
                            fulfillment: {
                              ...prev.fulfillment,
                              deliveryZones: prev.fulfillment.deliveryZones.map((z) =>
                                z.id === zone.id ? { ...z, feeCents: Math.round(mad * 100) } : z
                              ),
                            },
                          }));
                        }}
                        className="w-16 border border-[#746A60] bg-[#FFFFFF] px-2 py-1 text-right tabular-price"
                      />
                      <span className="text-[#625A52]">MAD</span>
                    </div>
                  </div>
                  {zone.note && <p className="text-[11px] text-[#625A52]">{zone.note}</p>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Coordonnées officielles, horaires, barre d'annonce & visibilité sections accueil */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-6 border border-[#D8D0C5] bg-[#FFFFFF] p-6 space-y-4">
          <h2 className="font-serif text-2xl font-normal text-[#24211E]">
            Coordonnées officielles & horaires affichés
          </h2>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[#24211E]">Adresse principale</label>
              <input
                type="text"
                value={boutique.addressLine1}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    boutique: { ...prev.boutique, addressLine1: e.target.value },
                  }))
                }
                className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block font-medium text-[#24211E]">Ville / Pays</label>
              <input
                type="text"
                value={boutique.addressLine2}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    boutique: { ...prev.boutique, addressLine2: e.target.value },
                  }))
                }
                className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-medium text-[#24211E]">Horaires de référence</label>
                <input
                  type="text"
                  value={boutique.hoursPrimary}
                  onChange={(e) =>
                    updateSettings((prev) => ({
                      ...prev,
                      boutique: { ...prev.boutique, hoursPrimary: e.target.value },
                    }))
                  }
                  className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block font-medium text-[#24211E]">Téléphone</label>
                <input
                  type="text"
                  value={boutique.phone}
                  onChange={(e) =>
                    updateSettings((prev) => ({
                      ...prev,
                      boutique: { ...prev.boutique, phone: e.target.value },
                    }))
                  }
                  className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-[#24211E]">
                Mention de validation des horaires
              </label>
              <input
                type="text"
                value={boutique.hoursValidationNote}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    boutique: { ...prev.boutique, hoursValidationNote: e.target.value },
                  }))
                }
                className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
              />
            </div>
            <div>
              <label className="block font-medium text-[#24211E]">
                Numéro WhatsApp officiel (vide = bouton masqué sur tout le site)
              </label>
              <input
                type="text"
                value={boutique.whatsappNumber}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    boutique: { ...prev.boutique, whatsappNumber: e.target.value },
                  }))
                }
                placeholder="Laisser vide pour masquer WhatsApp"
                className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
              />
            </div>
          </div>
        </section>

        <div className="lg:col-span-6 space-y-6">
          <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 space-y-4">
            <h2 className="font-serif text-2xl font-normal text-[#24211E]">
              Message d’annonce globale
            </h2>
            <label className="flex items-center gap-3 text-sm font-medium text-[#24211E]">
              <input
                type="checkbox"
                checked={announcementBar.enabled}
                onChange={(e) => {
                  updateSettings((prev) => ({
                    ...prev,
                    announcementBar: { ...prev.announcementBar, enabled: e.target.checked },
                  }));
                  onNotify(
                    e.target.checked
                      ? 'Barre d’annonce affichée sur le site public.'
                      : 'Barre d’annonce masquée.'
                  );
                }}
                className="h-4 w-4 accent-[#24211E]"
              />
              <span>Afficher la barre d’annonce en haut du site</span>
            </label>
            <input
              type="text"
              value={announcementBar.message}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  announcementBar: { ...prev.announcementBar, message: e.target.value },
                }))
              }
              className="min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-sm"
            />
          </section>

          <section className="border border-[#D8D0C5] bg-[#FFFFFF] p-6">
            <h2 className="font-serif text-2xl font-normal text-[#24211E]">
              Visibilité rapide des sections Accueil
            </h2>
            <ul className="mt-3 divide-y divide-[#D8D0C5]/70 text-xs">
              {[...state.sections]
                .sort((a, b) => a.order - b.order)
                .map((sec) => (
                  <li key={sec.id} className="flex items-center justify-between py-2.5">
                    <span className="font-medium text-[#24211E]">{sec.label}</span>
                    <button
                      type="button"
                      onClick={() => {
                        toggleSectionVisibility(sec.id);
                        onNotify(`Visibilité de « ${sec.label} » mise à jour.`);
                      }}
                      className={`inline-flex min-h-[30px] items-center gap-1.5 border px-2.5 text-[11px] font-medium ${
                        sec.visible
                          ? 'border-[#746A60] bg-[#FAF9F6] text-[#24211E]'
                          : 'border-[#D8D0C5] bg-[#F4F1EA] text-[#625A52]'
                      }`}
                    >
                      {sec.visible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Masquée</span>
                        </>
                      )}
                    </button>
                  </li>
                ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
