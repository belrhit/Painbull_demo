import React, { useMemo, useState } from 'react';
import { Clock, Eye, Mail, MessageSquare, Search, X } from 'lucide-react';
import { useLpbStore } from '../../store/LpbStoreContext';
import { CustomOrderRequest, CustomRequestStatus } from '../../types/lpb';
import { formatShortDate } from '../../utils/format';
import { AnimatedModal } from '../motion';

interface AdminCustomRequestsTabProps {
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

const CUSTOM_STATUSES: CustomRequestStatus[] = [
  'Nouvelle demande',
  'En étude',
  'Échange en cours',
  'Clôturée',
];

export const AdminCustomRequestsTab: React.FC<AdminCustomRequestsTabProps> = ({ onNotify }) => {
  const { state, updateCustomRequest } = useLpbStore();

  const [subTab, setSubTab] = useState<'custom' | 'contact'>('custom');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CustomRequestStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const selectedRequest: CustomOrderRequest | undefined = useMemo(
    () => state.customRequests.find((r) => r.id === selectedId),
    [state.customRequests, selectedId]
  );

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.customRequests.filter((req) => {
      if (statusFilter !== 'all' && req.status !== statusFilter) return false;
      if (!q) return true;
      return (
        req.id.toLowerCase().includes(q) ||
        req.fullName.toLowerCase().includes(q) ||
        req.eventType.toLowerCase().includes(q) ||
        req.notes.toLowerCase().includes(q)
      );
    });
  }, [state.customRequests, search, statusFilter]);

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.contactMessages;
    return state.contactMessages.filter(
      (msg) =>
        msg.id.toLowerCase().includes(q) ||
        msg.fullName.toLowerCase().includes(q) ||
        msg.subject.toLowerCase().includes(q) ||
        msg.message.toLowerCase().includes(q)
    );
  }, [state.contactMessages, search]);

  const handleAddHistoryEntry = () => {
    if (!selectedRequest || !noteInput.trim()) return;
    updateCustomRequest(selectedRequest.id, { historyNote: noteInput.trim() });
    setNoteInput('');
    onNotify(`Entrée ajoutée à l’historique local de ${selectedRequest.id}.`);
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#D8D0C5] bg-[#F4F1EA] px-4 py-3 text-xs text-[#24211E]">
        <strong>Séparation stricte :</strong> les demandes sur mesure (<code>DEMO-CRM-...</code>)
        sont totalement dissociées du panier et des commandes E-Shop. Aucune conversion automatique
        en commande ni création de devis tarifaire n’est générée ici.
      </div>

      {/* Sous-onglets Demandes sur mesure / Messages contact */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D8D0C5] bg-[#FFFFFF] p-4">
        <div className="inline-flex border border-[#746A60]">
          <button
            type="button"
            onClick={() => setSubTab('custom')}
            aria-pressed={subTab === 'custom'}
            className={`inline-flex min-h-[38px] items-center gap-2 px-4 text-xs font-medium ${
              subTab === 'custom'
                ? 'bg-[#24211E] text-[#FAF9F6]'
                : 'bg-[#FFFFFF] text-[#24211E] hover:bg-[#F4F1EA]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Demandes sur mesure ({state.customRequests.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('contact')}
            aria-pressed={subTab === 'contact'}
            className={`inline-flex min-h-[38px] items-center gap-2 border-l border-[#746A60] px-4 text-xs font-medium ${
              subTab === 'contact'
                ? 'bg-[#24211E] text-[#FAF9F6]'
                : 'bg-[#FFFFFF] text-[#24211E] hover:bg-[#F4F1EA]'
            }`}
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Messages boutique ({state.contactMessages.length})</span>
          </button>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
          <div className="relative min-w-[200px] max-w-xs flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625A52]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher…"
              className="min-h-[38px] w-full border border-[#746A60] bg-[#FAF9F6] pl-9 pr-3 text-xs"
            />
          </div>

          {subTab === 'custom' && (
            <select
              aria-label="Filtrer par statut de demande"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | CustomRequestStatus)}
              className="min-h-[38px] border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
            >
              <option value="all">Tous les statuts</option>
              {CUSTOM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Tableau Demandes sur mesure */}
      {subTab === 'custom' && (
        <div className="border border-[#D8D0C5] bg-[#FFFFFF]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D8D0C5] bg-[#F4F1EA] text-[#7C6035]">
                  <th className="py-3 pl-4 pr-3 font-semibold">Référence</th>
                  <th className="py-3 px-3 font-semibold">Demandeur</th>
                  <th className="py-3 px-3 font-semibold">Événement & convives</th>
                  <th className="py-3 px-3 font-semibold">Date souhaitée</th>
                  <th className="py-3 px-3 font-semibold">Statut</th>
                  <th className="py-3 pl-3 pr-4 text-right font-semibold">Dossier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C5]/80">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-[#FAF9F6]/70">
                    <td className="py-3 pl-4 pr-3">
                      <p className="font-semibold text-[#24211E]">{req.id}</p>
                      <p className="text-[11px] text-[#625A52]">
                        {formatShortDate(req.createdAt)}
                        {req.isSampleData ? ' · Exemple simulé' : ''}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#24211E]">{req.fullName}</p>
                      <p className="text-[11px] text-[#625A52]">{req.phone}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="text-[#24211E]">{req.eventType}</p>
                      <p className="text-[11px] text-[#625A52]">{req.guests}</p>
                    </td>
                    <td className="tabular-price py-3 px-3 text-[#24211E]">{req.eventDate}</td>
                    <td className="py-3 px-3">
                      <select
                        aria-label={`Statut de la demande ${req.id}`}
                        value={req.status}
                        onChange={(e) => {
                          updateCustomRequest(req.id, {
                            status: e.target.value as CustomRequestStatus,
                          });
                          onNotify(`Statut de ${req.id} mis à jour.`);
                        }}
                        className="min-h-[34px] border border-[#746A60] bg-[#FAF9F6] px-2.5 text-xs"
                      >
                        {CUSTOM_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(req.id)}
                        className="inline-flex min-h-[32px] items-center gap-1 border border-[#746A60] bg-[#FFFFFF] px-2.5 text-[11px] font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Consulter</span>
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[#625A52]">
                      Aucune demande sur mesure enregistrée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tableau Messages de contact boutique */}
      {subTab === 'contact' && (
        <div className="border border-[#D8D0C5] bg-[#FFFFFF]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D8D0C5] bg-[#F4F1EA] text-[#7C6035]">
                  <th className="py-3 pl-4 pr-3 font-semibold">Référence</th>
                  <th className="py-3 px-3 font-semibold">Expéditeur</th>
                  <th className="py-3 px-3 font-semibold">Objet</th>
                  <th className="py-3 pl-3 pr-4 font-semibold">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C5]/80">
                {filteredMessages.map((msg) => (
                  <tr key={msg.id}>
                    <td className="py-3 pl-4 pr-3 align-top">
                      <p className="font-semibold text-[#24211E]">{msg.id}</p>
                      <p className="text-[11px] text-[#625A52]">
                        {formatShortDate(msg.createdAt)}
                        {msg.isSampleData ? ' · Exemple' : ''}
                      </p>
                    </td>
                    <td className="py-3 px-3 align-top">
                      <p className="font-medium text-[#24211E]">{msg.fullName}</p>
                      <p className="text-[11px] text-[#625A52]">{msg.email}</p>
                      {msg.phone && <p className="text-[11px] text-[#625A52]">{msg.phone}</p>}
                    </td>
                    <td className="py-3 px-3 align-top font-medium text-[#7C6035]">{msg.subject}</td>
                    <td className="py-3 pl-3 pr-4 align-top text-[#24211E] max-w-md">
                      {msg.message}
                    </td>
                  </tr>
                ))}
                {filteredMessages.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm text-[#625A52]">
                      Aucun message de contact reçu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Drawer consultation dossier sur mesure */}
      <AnimatedModal
        open={Boolean(selectedRequest)}
        onClose={() => setSelectedId(null)}
        variant="right-drawer"
        ariaLabel={
          selectedRequest
            ? `Dossier sur mesure ${selectedRequest.id}`
            : 'Dossier sur mesure'
        }
        zIndexClass="z-40"
        containerClassName="flex justify-end"
        backdropClassName="bg-[#24211E]/45 backdrop-blur-[1px]"
        panelClassName="relative z-10 flex h-full w-full max-w-[540px] flex-col border-l border-[#D8D0C5] bg-[#FAF9F6] shadow-2xl"
      >
        {selectedRequest && (
          <aside className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-[#D8D0C5] bg-[#FFFFFF] px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                  Demande sur mesure (hors E-Shop)
                </p>
                <h3 className="font-serif text-2xl font-normal text-[#24211E]">
                  {selectedRequest.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Fermer le dossier"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C5]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-xs">
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4 space-y-2">
                <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Statut du dossier
                </p>
                <select
                  value={selectedRequest.status}
                  onChange={(e) => {
                    updateCustomRequest(selectedRequest.id, {
                      status: e.target.value as CustomRequestStatus,
                    });
                    onNotify(`Statut mis à jour pour ${selectedRequest.id}.`);
                  }}
                  className="min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
                >
                  {CUSTOM_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#625A52]">
                  Aucun devis automatique ni transformation en commande E-Shop.
                </p>
              </div>

              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4 space-y-2">
                <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Détails de la demande
                </p>
                <p className="text-sm font-medium text-[#24211E]">{selectedRequest.fullName}</p>
                <p className="text-[#625A52]">
                  {selectedRequest.phone}
                  {selectedRequest.email ? ` · ${selectedRequest.email}` : ''}
                </p>
                <p className="pt-1 text-[#24211E]">
                  <strong>Événement :</strong> {selectedRequest.eventType} · {selectedRequest.guests}
                </p>
                <p className="text-[#24211E]">
                  <strong>Date souhaitée :</strong> {selectedRequest.eventDate}
                </p>
                <p className="mt-2 border-t border-[#D8D0C5] pt-2 leading-relaxed text-[#24211E]">
                  {selectedRequest.notes}
                </p>
                {selectedRequest.referenceImageName && (
                  <div className="mt-3 border border-[#D8D0C5] bg-[#FAF9F6] p-3">
                    <p className="font-medium text-[#7C6035]">
                      Visuel d’inspiration joint : {selectedRequest.referenceImageName}
                    </p>
                    {selectedRequest.referenceImagePreview && (
                      <img
                        src={selectedRequest.referenceImagePreview}
                        alt="Visuel de référence client"
                        className="mt-2 max-h-48 border border-[#D8D0C5] object-contain"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Notes internes */}
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4 space-y-2">
                <label className="block font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Notes internes atelier
                </label>
                <textarea
                  rows={3}
                  value={selectedRequest.internalNotes || ''}
                  onChange={(e) =>
                    updateCustomRequest(selectedRequest.id, { internalNotes: e.target.value })
                  }
                  placeholder="Saveurs envisagées, contraintes de montage, créneau de rappel…"
                  className="w-full border border-[#746A60] bg-[#FAF9F6] p-3 text-xs text-[#24211E]"
                />
              </div>

              {/* Historique local */}
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4 space-y-3">
                <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Historique local ({selectedRequest.history?.length || 0})
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Consigner un échange ou une étape…"
                    className="min-h-[38px] flex-1 border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddHistoryEntry}
                    className="min-h-[38px] bg-[#24211E] px-3 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
                  >
                    Consigner
                  </button>
                </div>

                <ul className="divide-y divide-[#D8D0C5]/70">
                  {(selectedRequest.history || []).map((entry) => (
                    <li key={entry.id} className="py-2.5">
                      <p className="text-[#24211E]">{entry.note}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#625A52]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>{new Date(entry.timestamp).toLocaleString('fr-FR')}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        )}
      </AnimatedModal>
    </div>
  );
};
