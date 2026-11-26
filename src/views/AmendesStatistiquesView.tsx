import React from 'react';
import { usePnc } from '../context/PncContext';

function formatFc(amount: number): string {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FC';
}

export const AmendesStatistiquesView: React.FC = () => {
  const { fines, collectedBaseFc, markFinePaid } = usePnc();

  const unpaidCount = 18 + fines.filter((f) => !f.paid).length;

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Amendes &amp; Statistiques
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Encaissements Mobile Money et indicateurs de sécurité par commune
          </p>
        </div>
      </header>

      <main className="p-6 flex flex-col gap-6">
        {/* Summary Metrics */}
        <section
          aria-label="Indicateurs financiers et statistiques"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Amendes encaissées (mois)
            </span>
            <p className="font-display text-display-lg text-light-on-surface tabular-nums">
              {formatFc(collectedBaseFc)}
            </p>
            <span className="font-body text-body-sm text-success">
              M-Pesa, Airtel Money &amp; Orange Money
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Contraventions en attente
            </span>
            <p className="font-display text-display-lg text-sos-red tabular-nums">
              {unpaidCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Relances automatiques activées
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Taux de résolution (Kinshasa)
            </span>
            <p className="font-display text-display-lg text-light-on-surface tabular-nums">
              88 %
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Sur les 30 derniers jours
            </span>
          </article>
        </section>

        {/* Bottom Grid: Fines Table + Commune Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="px-4 py-3.5 border-b border-light-outline-variant">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Suivi des contraventions routières
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      N° Amende
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Plaque
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Montant
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Statut
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">
                      Validation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {fines.map((fine) => (
                    <tr key={fine.id}>
                      <td className="px-4 py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums">
                        {fine.reference}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-md text-light-on-surface">
                        {fine.plate}
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface tabular-nums">
                        {formatFc(fine.amountFc)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${
                            fine.paid
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {fine.statusLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {fine.paid ? (
                          <span className="font-label text-label-sm text-light-on-surface-variant">
                            Confirmée
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => markFinePaid(fine.id)}
                            className="whitespace-nowrap px-3 py-1.5 rounded-md bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary transition-colors"
                          >
                            Marquer payée
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Incidents par commune
            </h2>
            <div className="flex flex-col gap-3">
              {[
                { name: 'Kintambo', count: 14, width: 'w-4/5' },
                { name: 'Gombe', count: 11, width: 'w-3/5' },
                { name: 'Limete', count: 8, width: 'w-2/5' },
                { name: 'Masina', count: 5, width: 'w-1/4' },
              ].map((comm) => (
                <div key={comm.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">
                      {comm.name}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                      {comm.count}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                    <div className={`h-full bg-light-primary-container ${comm.width} rounded-full`} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
