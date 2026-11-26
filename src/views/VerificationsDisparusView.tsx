import React from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { usePnc } from '../context/PncContext';

export const VerificationsDisparusView: React.FC = () => {
  const { missingPersons, vehicles, markMissingPersonFound } = usePnc();

  const vehicleBadgeClass = (status: string) => {
    if (status === 'Signalé volé') return 'bg-sos-container text-on-sos-container';
    if (status === 'En règle') return 'bg-success-container text-on-success-container';
    return 'bg-warning-container text-on-warning-container';
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Vérifications &amp; Personnes disparues
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Base des véhicules signalés volés, avis de disparition et validation des documents
          </p>
        </div>
      </header>

      <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Missing Persons Moderation */}
        <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <h2 className="font-headline text-title-md text-light-on-surface">
            Avis de personnes disparues
          </h2>

          {missingPersons.map((person) => (
            <article
              key={person.id}
              className="border border-light-outline-variant rounded-md p-4 flex items-start gap-4"
            >
              <ResilientImage
                src={person.photoUrl}
                alt={person.name}
                fallbackText={person.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
                className="w-16 h-20 rounded-sm object-cover shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-headline text-title-sm text-light-on-surface">
                    {person.name}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${
                      person.found
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-sos-container text-on-sos-container'
                    }`}
                  >
                    {person.found ? 'Retrouvé(e)' : 'Recherche active'}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {person.name.startsWith('Grâce') ? 'Disparue' : 'Disparu'} depuis le {person.since}{' '}
                  à {person.commune}
                </p>
                {!person.found && (
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => markMissingPersonFound(person.id)}
                      className="px-3 py-1.5 rounded-md bg-success-container text-on-success-container font-label text-label-sm hover:bg-success hover:text-on-success transition-colors"
                    >
                      {person.name.startsWith('Grâce') ? 'Marquer retrouvée' : 'Marquer retrouvé'}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>

        {/* Right: Stolen Vehicle Registry */}
        <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <h2 className="font-headline text-title-md text-light-on-surface">
            Registre des véhicules &amp; contrôles
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-3 py-2.5 font-label text-label-md text-light-on-surface-variant">
                    Plaque
                  </th>
                  <th className="px-3 py-2.5 font-label text-label-md text-light-on-surface-variant">
                    Modèle
                  </th>
                  <th className="px-3 py-2.5 font-label text-label-md text-light-on-surface-variant">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {vehicles.map((v) => (
                  <tr key={v.plate}>
                    <td className="px-3 py-3 font-mono text-mono-md text-light-on-surface tabular-nums">
                      {v.plate}
                    </td>
                    <td className="px-3 py-3 font-body text-body-md text-light-on-surface-variant">
                      {v.model}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${vehicleBadgeClass(
                          v.status
                        )}`}
                      >
                        {v.status}
                      </span>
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
