import React, { useMemo, useState } from 'react';
import { usePnc } from '../context/PncContext';
import type { MapMarker } from '../types/pnc';

export const CartographieView: React.FC = () => {
  const { mapMarkers, reports, patrolUnits, commissariats, navigate } = usePnc();

  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('all');
  const [communeFilter, setCommuneFilter] = useState('all');

  const filteredMarkers = useMemo(() => {
    return mapMarkers.filter((m) => {
      if (typeFilter !== 'all' && m.type !== typeFilter) return false;
      if (priorityFilter !== 'all' && m.priority !== priorityFilter) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (periodFilter !== 'all' && m.period !== periodFilter) return false;
      if (communeFilter !== 'all' && m.commune !== communeFilter) return false;
      return true;
    });
  }, [mapMarkers, typeFilter, priorityFilter, statusFilter, periodFilter, communeFilter]);

  const markerStyle = (type: MapMarker['type']) => {
    if (type === 'sos') return 'bg-sos-red text-on-sos-red hover:bg-light-error';
    if (type === 'incident') return 'bg-warning-container text-on-warning-container';
    if (type === 'commissariat') return 'bg-light-primary-container text-light-on-primary-container';
    return 'bg-info-container text-on-info-container';
  };

  const zones: Array<{ id: MapMarker['zone']; title: string }> = [
    { id: 'kintambo', title: 'Zone Kintambo / Ngaliema' },
    { id: 'gombe', title: 'Zone Gombe / Centre' },
    { id: 'limete', title: 'Zone Limete / Masina' },
  ];

  const activeSosCount = reports.filter((r) => r.statusKey === 'attente').length + 3;
  const activeIncidentsCount = 9 + reports.filter((r) => !r.isSos).length;
  const activeStationsCount = commissariats.length + 4;
  const activePatrolsCount = 21 + patrolUnits.filter((u) => u.status !== 'pause').length;

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Cartographie opérationnelle
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Visualisation des incidents, alertes SOS, commissariats et zones d&apos;intervention
          </p>
        </div>
      </header>

      <main className="p-6 flex flex-col gap-5">
        {/* Multi-Filter Bar */}
        <section
          aria-label="Filtres cartographiques"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <select
            aria-label="Type d'incident"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="min-h-10 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low text-body-sm text-light-on-surface"
          >
            <option value="all">Tous les types</option>
            <option value="sos">Alertes SOS</option>
            <option value="incident">Incidents signalés</option>
            <option value="commissariat">Commissariats</option>
            <option value="equipe">Équipes actives</option>
          </select>

          <select
            aria-label="Niveau de priorité"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="min-h-10 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low text-body-sm text-light-on-surface"
          >
            <option value="all">Toutes priorités</option>
            <option value="Critique">Critique</option>
            <option value="Élevée">Élevée</option>
            <option value="Normale">Normale</option>
          </select>

          <select
            aria-label="Statut"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-10 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low text-body-sm text-light-on-surface"
          >
            <option value="all">Tous statuts</option>
            <option value="En attente">En attente</option>
            <option value="En cours">En cours</option>
            <option value="Clôturé">Clôturé</option>
          </select>

          <select
            aria-label="Période"
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="min-h-10 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low text-body-sm text-light-on-surface"
          >
            <option value="all">Dernières 24h</option>
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
          </select>

          <select
            aria-label="Zone géographique"
            value={communeFilter}
            onChange={(e) => setCommuneFilter(e.target.value)}
            className="min-h-10 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low text-body-sm text-light-on-surface"
          >
            <option value="all">Tout Kinshasa</option>
            <option value="Gombe">Gombe</option>
            <option value="Kintambo">Kintambo</option>
            <option value="Limete">Limete</option>
            <option value="Masina">Masina</option>
          </select>
        </section>

        {/* Interactive Map Canvas + Zone Legend */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-9 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="relative w-full min-h-96 rounded-md bg-light-surface-container border border-light-outline-variant overflow-hidden p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-80">
                {zones.map((zone) => {
                  const zoneMarkers = filteredMarkers.filter((m) => m.zone === zone.id);
                  return (
                    <div
                      key={zone.id}
                      className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col justify-between gap-4"
                    >
                      <span className="font-label text-label-md text-light-on-surface-variant">
                        {zone.title}
                      </span>
                      <div className="flex flex-col gap-2">
                        {zoneMarkers.length === 0 ? (
                          <span className="font-body text-body-sm text-light-on-surface-variant/70">
                            Aucun marqueur actif
                          </span>
                        ) : (
                          zoneMarkers.map((m) =>
                            m.alertRef ? (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() =>
                                  navigate('alert-detail', { alertRef: m.alertRef })
                                }
                                className={`px-2.5 py-1 rounded-full font-label text-label-sm w-fit inline-flex items-center gap-1 transition-opacity hover:opacity-90 ${markerStyle(
                                  m.type
                                )}`}
                              >
                                <span
                                  className="material-symbols-outlined text-[14px]"
                                  aria-hidden="true"
                                >
                                  {m.icon}
                                </span>
                                {m.label}
                              </button>
                            ) : (
                              <span
                                key={m.id}
                                className={`px-2.5 py-1 rounded-full font-label text-label-sm w-fit inline-flex items-center gap-1 ${markerStyle(
                                  m.type
                                )}`}
                              >
                                <span
                                  className="material-symbols-outlined text-[14px]"
                                  aria-hidden="true"
                                >
                                  {m.icon}
                                </span>
                                {m.label}
                              </span>
                            )
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Légende &amp; Zones
            </h2>
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                  <span className="w-3 h-3 rounded-full bg-sos-red" />
                  Alertes SOS actives
                </span>
                <span className="font-mono text-mono-md tabular-nums">{activeSosCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                  <span className="w-3 h-3 rounded-full bg-warning" />
                  Incidents signalés
                </span>
                <span className="font-mono text-mono-md tabular-nums">{activeIncidentsCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                  <span className="w-3 h-3 rounded-full bg-light-primary-container" />
                  Commissariats
                </span>
                <span className="font-mono text-mono-md tabular-nums">{activeStationsCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                  <span className="w-3 h-3 rounded-full bg-info" />
                  Équipes en patrouille
                </span>
                <span className="font-mono text-mono-md tabular-nums">{activePatrolsCount}</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
