import React, { useMemo, useState } from 'react';
import { usePnc } from '../context/PncContext';

const WEEKLY_DATA = [
  { day: 'Lun', count: 14, heightClass: 'h-12', colorClass: 'bg-light-secondary-container' },
  { day: 'Mar', count: 18, heightClass: 'h-16', colorClass: 'bg-light-secondary-container' },
  { day: 'Mer', count: 16, heightClass: 'h-14', colorClass: 'bg-light-secondary-container' },
  { day: 'Jeu', count: 21, heightClass: 'h-20', colorClass: 'bg-light-secondary-container' },
  { day: 'Ven', count: 25, heightClass: 'h-24', colorClass: 'bg-light-secondary-container' },
  { day: 'Sam', count: 29, heightClass: 'h-28', colorClass: 'bg-light-primary-container' },
  { day: 'Dim', count: 19, heightClass: 'h-20', colorClass: 'bg-sos-red' },
];

export const DashboardView: React.FC = () => {
  const {
    reports,
    agents,
    patrolUnits,
    commissariats,
    activities,
    navigate,
    dispatchPatrolFromDashboard,
  } = usePnc();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMapPin, setSelectedMapPin] = useState<string | null>(null);

  const sosPendingCount = reports.filter((r) => r.statusKey === 'attente').length;
  const activeAlertsCount = reports.filter((r) => r.statusKey !== 'cloturee').length;
  const inProgressCount = reports.filter((r) => r.statusKey === 'encours').length;
  const completedCount = reports.filter((r) => r.statusKey === 'cloturee').length;
  const activeAgentsCount = 44 + agents.filter((a) => a.active).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matchingReports = reports
      .filter(
        (r) =>
          r.reference.toLowerCase().includes(q) ||
          r.typeLabel.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
      )
      .map((r) => ({
        id: r.id,
        title: `${r.reference} — ${r.typeLabel}`,
        subtitle: r.location,
        action: () => navigate('alert-detail', { alertRef: r.reference }),
      }));
    const matchingAgents = agents
      .filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.matricule.toLowerCase().includes(q) ||
          a.stationAndRole.toLowerCase().includes(q)
      )
      .map((a) => ({
        id: a.id,
        title: `${a.matricule} — ${a.name}`,
        subtitle: a.stationAndRole,
        action: () => navigate('agents'),
      }));
    return [...matchingReports, ...matchingAgents].slice(0, 6);
  }, [searchQuery, reports, agents, navigate]);

  const queueItems = reports.slice(0, 3);

  const getBadgeStyle = (statusLabel: string, statusKey: string) => {
    if (statusKey === 'attente') return 'bg-sos-container text-on-sos-container';
    if (statusLabel.includes('Patrouille')) return 'bg-warning-container text-on-warning-container';
    if (statusKey === 'cloturee') return 'bg-success-container text-on-success-container';
    return 'bg-info-container text-on-info-container';
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      {/* Top Bar */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Tableau de bord &amp; Dispatching
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Supervision en temps réel — Ville-Province de Kinshasa
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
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
                placeholder="Rechercher alerte, agent..."
                className="w-60 min-h-10 pl-9 pr-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            {searchQuery.trim().length > 0 && (
              <div className="absolute right-0 mt-1.5 w-80 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg z-30 overflow-hidden">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-light-outline-variant">
                    {searchResults.map((res) => (
                      <li key={res.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            res.action();
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-light-surface-container-low transition-colors"
                        >
                          <p className="font-headline text-title-sm text-light-on-surface truncate">
                            {res.title}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {res.subtitle}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3.5 py-3 font-body text-body-sm text-light-on-surface-variant">
                    Aucun résultat pour « {searchQuery} »
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('reports')}
            aria-label="Notifications"
            className="relative min-h-10 w-10 rounded-md border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              notifications
            </span>
            {sosPendingCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sos-red" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('broadcast')}
            className="min-h-10 px-4 py-2 rounded-md bg-sos-red text-on-sos-red font-headline text-label-md hover:bg-light-error transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              campaign
            </span>
            <span>Diffuser une alerte</span>
          </button>
        </div>
      </header>

      <main className="p-6 flex flex-col gap-6">
        {/* KPI Row (6 Module 1 Indicators) */}
        <section aria-label="Indicateurs clés" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Total des alertes reçues
              </span>
              <span className="w-8 h-8 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  report
                </span>
              </span>
            </div>
            <p className="font-display text-display-lg text-light-on-surface tabular-nums">
              {137 + reports.length}
            </p>
            <span className="font-body text-body-sm text-success">38 sur les dernières 24h</span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Alertes SOS prioritaires
              </span>
              <span className="w-8 h-8 rounded-full bg-sos-container text-sos-red flex items-center justify-center">
                <span
                  className="material-symbols-outlined material-symbols-filled text-[18px]"
                  aria-hidden="true"
                >
                  sos
                </span>
              </span>
            </div>
            <p className="font-display text-display-lg text-sos-red tabular-nums">
              {activeAlertsCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Priorité critique active
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                En attente de vérification
              </span>
              <span className="w-8 h-8 rounded-full bg-warning-container text-warning flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  pending_actions
                </span>
              </span>
            </div>
            <p className="font-display text-display-lg text-light-on-surface tabular-nums">
              {6 + sosPendingCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Triage opérateur requis
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Interventions en cours
              </span>
              <span className="w-8 h-8 rounded-full bg-info-container text-info flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  directions_car
                </span>
              </span>
            </div>
            <p className="font-display text-display-lg text-light-on-surface tabular-nums">
              {9 + inProgressCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Délai moyen : 7 min
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Interventions terminées
              </span>
              <span className="w-8 h-8 rounded-full bg-success-container text-success flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  task_alt
                </span>
              </span>
            </div>
            <p className="font-display text-display-lg text-light-on-surface tabular-nums">
              {118 + completedCount}
            </p>
            <span className="font-body text-body-sm text-success">92% de résolution</span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Agents actifs sur le terrain
              </span>
              <span className="w-8 h-8 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  local_police
                </span>
              </span>
            </div>
            <p className="font-display text-display-lg text-light-on-surface tabular-nums">
              {activeAgentsCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {21 + patrolUnits.filter((u) => u.status !== 'pause').length} patrouilles ·{' '}
              {commissariats.length + 4} postes
            </span>
          </article>
        </section>

        {/* Map + Live SOS Dispatch Queue */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Kinshasa Live Operations Map */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Carte opérationnelle — Kinshasa
              </h2>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-body-sm text-light-on-surface-variant">
                  <span className="w-2.5 h-2.5 rounded-full bg-sos-red" /> SOS / Braquage
                </span>
                <span className="inline-flex items-center gap-1.5 text-body-sm text-light-on-surface-variant">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-primary-container" /> Patrouille
                </span>
                <span className="inline-flex items-center gap-1.5 text-body-sm text-light-on-surface-variant">
                  <span className="w-2.5 h-2.5 rounded-full bg-warning" /> Incident
                </span>
              </div>
            </div>

            <div className="relative w-full h-[380px] rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container">
              <svg
                className="w-full h-full"
                viewBox="0 0 640 380"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <rect width="640" height="380" fill="#EAECEF" />
                <path d="M 0 75 Q 200 45 420 65 T 640 40 L 640 0 L 0 0 Z" fill="#C7DDF5" />
                <rect x="40" y="100" width="120" height="75" rx="8" fill="#D5E8D4" />
                <rect x="380" y="150" width="150" height="90" rx="8" fill="#D5E8D4" />
                <path d="M 0 185 L 640 160" stroke="#FFFFFF" strokeWidth="10" />
                <path d="M 0 185 L 640 160" stroke="#F6C978" strokeWidth="4" />
                <path d="M 220 60 L 200 380" stroke="#FFFFFF" strokeWidth="9" />
                <path d="M 450 60 L 420 380" stroke="#FFFFFF" strokeWidth="8" />
                <path d="M 0 290 L 640 270" stroke="#FFFFFF" strokeWidth="7" />
                <text
                  x="235"
                  y="135"
                  fill="#64748B"
                  fontSize="14"
                  fontFamily="Instrument Sans, sans-serif"
                  fontWeight="600"
                >
                  Gombe
                </text>
                <text
                  x="95"
                  y="235"
                  fill="#64748B"
                  fontSize="14"
                  fontFamily="Instrument Sans, sans-serif"
                  fontWeight="600"
                >
                  Kintambo
                </text>
                <text
                  x="355"
                  y="275"
                  fill="#64748B"
                  fontSize="14"
                  fontFamily="Instrument Sans, sans-serif"
                  fontWeight="600"
                >
                  Limete
                </text>
                <text
                  x="530"
                  y="210"
                  fill="#64748B"
                  fontSize="14"
                  fontFamily="Instrument Sans, sans-serif"
                  fontWeight="600"
                >
                  Masina
                </text>
                <path
                  d="M 208 260 L 214 176 L 130 180"
                  fill="none"
                  stroke="#1045B8"
                  strokeWidth="4"
                  strokeDasharray="6 4"
                />
              </svg>

              {/* Active SOS Marker */}
              <button
                type="button"
                onClick={() => navigate('alert-detail', { alertRef: 'PNC-2024-000125' })}
                className="absolute top-[42%] left-[18%] bg-light-surface-container-lowest border border-sos-red rounded-md px-3 py-1.5 shadow-md flex items-center gap-2 hover:bg-sos-container/20 transition-colors"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-sos-red" />
                <span className="font-mono text-label-sm text-light-on-surface tabular-nums">
                  PNC-2024-000125 · Kintambo
                </span>
              </button>

              {/* Patrol Marker */}
              <button
                type="button"
                onClick={() =>
                  setSelectedMapPin(
                    selectedMapPin === 'patrol' ? null : 'Unité KINTAMBO-1 · En route (ETA 6 min)'
                  )
                }
                aria-label="Patrouille KINTAMBO-1"
                className="absolute top-[64%] left-[31%] w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container border-2 border-light-surface-container-lowest shadow-md flex items-center justify-center hover:scale-105 transition-transform"
              >
                <span
                  className="material-symbols-outlined material-symbols-filled text-[16px]"
                  aria-hidden="true"
                >
                  directions_car
                </span>
              </button>

              {/* Limete Incident */}
              <button
                type="button"
                onClick={() => navigate('alert-detail', { alertRef: 'PNC-2024-000124' })}
                aria-label="Accident Limete"
                className="absolute top-[36%] left-[56%] w-7 h-7 rounded-full bg-info text-on-info border-2 border-light-surface-container-lowest shadow-md flex items-center justify-center hover:scale-105 transition-transform"
              >
                <span
                  className="material-symbols-outlined material-symbols-filled text-[15px]"
                  aria-hidden="true"
                >
                  car_crash
                </span>
              </button>

              {/* Masina Incident */}
              <button
                type="button"
                onClick={() => navigate('alert-detail', { alertRef: 'PNC-2024-000123' })}
                aria-label="Incident Masina"
                className="absolute top-[52%] left-[84%] w-7 h-7 rounded-full bg-warning text-on-warning border-2 border-light-surface-container-lowest shadow-md flex items-center justify-center hover:scale-105 transition-transform"
              >
                <span
                  className="material-symbols-outlined material-symbols-filled text-[15px]"
                  aria-hidden="true"
                >
                  warning
                </span>
              </button>

              {selectedMapPin && (
                <div className="absolute bottom-3 left-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-3 py-2 shadow-md flex items-center gap-3">
                  <span className="font-body text-body-sm text-light-on-surface">
                    {selectedMapPin}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedMapPin(null)}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Fermer
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Priority Dispatch Queue */}
          <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface">
                File d&apos;intervention prioritaire
              </h2>
              <button
                type="button"
                onClick={() => navigate('reports')}
                className="font-label text-label-md text-light-primary-container hover:underline whitespace-nowrap"
              >
                Tout voir
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {queueItems.map((item) => {
                const isWaitingSos = item.reference === 'SOS-2024-000891';
                const isAlreadyDispatched =
                  item.statusLabel.includes('Patrouille') ||
                  item.statusLabel.includes('Équipe') ||
                  item.statusKey === 'cloturee';
                const buttonTargetUnit = isWaitingSos ? 'Alpha-2' : 'Limete-1';

                return (
                  <article
                    key={item.id}
                    className={`rounded-md p-3.5 flex flex-col gap-2.5 border ${
                      item.statusKey === 'attente'
                        ? 'border-sos-red bg-sos-container/30'
                        : 'border-light-outline-variant'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => navigate('alert-detail', { alertRef: item.reference })}
                          className="font-mono text-mono-md text-light-on-surface hover:text-light-primary-container hover:underline tabular-nums text-left"
                        >
                          {item.reference}
                        </button>
                        <h3 className="font-headline text-title-sm text-light-on-surface">
                          {item.typeLabel} — {item.commune}
                        </h3>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${getBadgeStyle(
                          item.statusLabel,
                          item.statusKey
                        )}`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>

                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {item.reference === 'PNC-2024-000125'
                        ? 'Citoyen : Guysin Boka · Arrivée estimée 6 min'
                        : item.reference === 'SOS-2024-000891'
                        ? 'Position GPS vérifiée · Avenue Colonel Ebeya'
                        : 'Boulevard Lumumba · 24/05/2024 - 10:15'}
                    </p>

                    {item.reference !== 'PNC-2024-000125' && (
                      <button
                        type="button"
                        disabled={isAlreadyDispatched}
                        onClick={() =>
                          dispatchPatrolFromDashboard(item.reference, buttonTargetUnit)
                        }
                        className={`w-full min-h-10 px-4 py-2 rounded-md font-headline text-label-md transition-colors ${
                          isAlreadyDispatched
                            ? 'bg-success-container text-on-success-container cursor-default'
                            : isWaitingSos
                            ? 'bg-light-primary-container text-light-on-primary-container hover:bg-light-primary'
                            : 'bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high'
                        }`}
                      >
                        {isAlreadyDispatched
                          ? 'Patrouille assignée'
                          : `Assigner patrouille ${buttonTargetUnit}`}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Module 1 Analytics & Operator Activity */}
        <section
          aria-label="Analyses et activité récente"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          {/* Alerts per Day (7d) */}
          <article className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Alertes par jour (7 jours)
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                Moy. 20 / jour
              </span>
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-36 pt-2">
              {WEEKLY_DATA.map((d) => (
                <div
                  key={d.day}
                  title={`${d.day} : ${d.count} alertes`}
                  className="flex flex-col items-center gap-1.5 h-full justify-end group"
                >
                  <span className="font-mono text-label-sm text-light-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    {d.count}
                  </span>
                  <div className={`w-full rounded-t-sm ${d.colorClass} ${d.heightClass}`} />
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {d.day}
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* Breakdown by Category */}
          <article className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <h2 className="font-headline text-title-md text-light-on-surface">Par catégorie</h2>
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-light-on-surface">
                    Vol / Braquage
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    42%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div className="h-full bg-sos-red w-[42%] rounded-full" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-light-on-surface">
                    Accidents routiers
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    28%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div className="h-full bg-light-primary-container w-[28%] rounded-full" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-light-on-surface">
                    Troubles publics
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    19%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div className="h-full bg-warning w-[19%] rounded-full" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-light-on-surface">
                    Personnes disparues
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    11%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div className="h-full bg-info w-[11%] rounded-full" />
                </div>
              </div>
            </div>
          </article>

          {/* Recent Operator Activity */}
          <article className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Activité des opérateurs
              </h2>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="font-label text-label-sm text-light-primary-container hover:underline"
              >
                Journal
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {activities.slice(0, 3).map((act) => {
                const borderTone =
                  act.tone === 'success'
                    ? 'border-success'
                    : act.tone === 'warning'
                    ? 'border-warning'
                    : 'border-light-primary-container';
                return (
                  <div key={act.id} className={`border-l-2 ${borderTone} pl-3`}>
                    <p className="font-body text-body-sm text-light-on-surface">{act.text}</p>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {act.timeLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
};
