import React from 'react';
import { usePnc } from '../context/PncContext';
import type { UnitStatus } from '../types/pnc';

export const PatrouillesPostesView: React.FC = () => {
  const { commissariats, patrolUnits, updatePatrolUnitStatus } = usePnc();

  const basePatrolCounts: Record<string, number> = {
    Kintambo: 5,
    Limete: 6,
    Gombe: 5,
    Masina: 5,
  };

  const getActivePatrolsCount = (sector: string) => {
    const dynamicActive = patrolUnits.filter(
      (u) => u.sector === sector && u.status !== 'pause'
    ).length;
    return (basePatrolCounts[sector] ?? 4) + dynamicActive;
  };

  const unitBadgeStyle = (status: UnitStatus) => {
    if (status === 'dispo') return 'bg-success-container text-on-success-container';
    if (status === 'inter') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-surface-container text-light-on-surface-variant';
  };

  const unitBadgeLabel = (status: UnitStatus) => {
    if (status === 'dispo') return 'Disponible';
    if (status === 'inter') return 'En intervention';
    return 'Hors service';
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Patrouilles &amp; Commissariats
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Disponibilité des unités mobiles et couverture territoriale à Kinshasa
          </p>
        </div>
      </header>

      <main className="p-6 flex flex-col gap-6">
        {/* Commissariats Grid */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-title-md text-light-on-surface">
            Commissariats connectés
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {commissariats.map((com) => (
              <article
                key={com.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center">
                    <span
                      className="material-symbols-outlined material-symbols-filled text-[18px]"
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                    En ligne
                  </span>
                </div>
                <h3 className="font-headline text-title-sm text-light-on-surface">{com.name}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {com.address}
                </p>
                <p className="font-label text-label-md text-light-primary-container tabular-nums">
                  {getActivePatrolsCount(com.sector)} patrouilles actives
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Patrol Units Table */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="px-4 py-3.5 border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Unités de patrouille sur le terrain
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Unité
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Chef de bord
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Secteur
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Intervention liée
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    État
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {patrolUnits.map((unit) => (
                  <tr key={unit.id}>
                    <td className="px-4 py-3.5 font-mono text-mono-md text-light-on-surface">
                      {unit.callsign}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface">
                      {unit.leader}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant">
                      {unit.sector}
                    </td>
                    <td
                      className={`px-4 py-3.5 font-mono text-body-sm tabular-nums ${
                        unit.linkedIntervention !== '—'
                          ? 'text-light-primary-container'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {unit.linkedIntervention}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${unitBadgeStyle(
                          unit.status
                        )}`}
                      >
                        {unitBadgeLabel(unit.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <select
                        aria-label={`Changer l'état de l'unité ${unit.callsign}`}
                        value={unit.status}
                        onChange={(e) =>
                          updatePatrolUnitStatus(unit.id, e.target.value as UnitStatus)
                        }
                        className="rounded-md border border-light-outline-variant text-body-sm py-1.5 px-2.5 bg-light-surface-container-lowest text-light-on-surface"
                      >
                        <option value="dispo">Disponible</option>
                        <option value="inter">En intervention</option>
                        <option value="pause">Hors service</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
