import React, { useMemo, useState } from 'react';
import { usePnc } from '../context/PncContext';
import type { ReportStatusKey } from '../types/pnc';

type FilterTab = 'all' | ReportStatusKey;

export const SignalementsSosView: React.FC = () => {
  const { reports, navigate, updateReportStatus } = usePnc();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReports = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return reports.filter((r) => {
      const matchesStatus = activeTab === 'all' || r.statusKey === activeTab;
      const matchesQuery =
        !q ||
        r.reference.toLowerCase().includes(q) ||
        r.typeLabel.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.statusLabel.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [reports, activeTab, searchQuery]);

  const badgeClassFor = (statusKey: ReportStatusKey, label: string) => {
    if (statusKey === 'attente') return 'bg-sos-container text-on-sos-container';
    if (statusKey === 'cloturee') return 'bg-success-container text-on-success-container';
    if (label.includes('Patrouille') || label.includes('Équipe')) {
      return 'bg-warning-container text-on-warning-container';
    }
    return 'bg-info-container text-on-info-container';
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Gestion des Signalements &amp; SOS
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Suivi, qualification et affectation des patrouilles
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher N°, lieu, type..."
              className="w-72 min-h-10 pl-9 pr-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>
      </header>

      <main className="p-6 flex flex-col gap-5">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filtrer par statut">
          {(
            [
              { key: 'all', label: `Tous (${reports.length})` },
              { key: 'attente', label: 'En attente' },
              { key: 'encours', label: 'En cours' },
              { key: 'cloturee', label: 'Clôturés' },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-full font-label text-label-md transition-colors whitespace-nowrap ${
                  selected
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Data Table */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Référence
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Type d&apos;incident
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Commune / Lieu
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Date &amp; Heure
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Statut
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Contrôle
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredReports.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center font-body text-body-md text-light-on-surface-variant"
                    >
                      Aucun signalement ne correspond aux critères actuels.
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((row) => (
                    <tr key={row.id} className="hover:bg-light-surface-container-low/50">
                      <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums">
                        <button
                          type="button"
                          onClick={() => navigate('alert-detail', { alertRef: row.reference })}
                          className="text-light-primary underline hover:text-light-primary-container"
                        >
                          {row.reference}
                        </button>
                      </td>
                      <td
                        className={`px-4 py-3.5 font-body text-body-md ${
                          row.isSos && row.statusKey === 'attente'
                            ? 'text-sos-red font-semibold'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {row.typeLabel}
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface">
                        {row.location}
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {row.dateTime}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${badgeClassFor(
                            row.statusKey,
                            row.statusLabel
                          )}`}
                        >
                          {row.statusLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <select
                          aria-label={`Changer le statut de ${row.reference}`}
                          value={row.statusKey}
                          onChange={(e) =>
                            updateReportStatus(row.reference, e.target.value as ReportStatusKey)
                          }
                          className="rounded-md border border-light-outline-variant text-body-sm py-1.5 px-2.5 bg-light-surface-container-lowest text-light-on-surface"
                        >
                          <option value="attente">En attente</option>
                          <option value="encours">
                            {row.statusKey === 'encours' && row.statusLabel !== 'Patrouille en route'
                              ? row.statusLabel
                              : 'Patrouille en route'}
                          </option>
                          <option value="cloturee">Clôturée</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
