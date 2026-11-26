import React, { useState } from 'react';
import { usePnc } from '../context/PncContext';

export const GestionAgentsView: React.FC = () => {
  const { agents, createAgent, toggleAgentAccess } = usePnc();
  const [name, setName] = useState('');
  const [matricule, setMatricule] = useState('');
  const [role, setRole] = useState('Gombe — Opérateur');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !matricule.trim()) return;
    createAgent(name.trim(), matricule.trim().toUpperCase(), role);
    setName('');
    setMatricule('');
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Gestion des agents &amp; équipes
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Comptes professionnels, affectations aux commissariats et contrôle des accès
          </p>
        </div>
      </header>

      <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Agents Table */}
        <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="px-4 py-3.5 border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Effectif opérationnel
            </h2>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {agents.length} agent{agents.length > 1 ? 's' : ''} affichés
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Matricule
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Agent
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Commissariat / Rôle
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                    Accès
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {agents.map((agent) => (
                  <tr key={agent.id}>
                    <td className="px-4 py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums">
                      {agent.matricule}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface">
                      {agent.name}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-sm text-light-on-surface-variant">
                      {agent.stationAndRole}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          agent.active
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-surface-container-high text-light-on-surface-variant'
                        }`}
                      >
                        {agent.active ? 'Actif' : 'Suspendu'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleAgentAccess(agent.id)}
                        className="whitespace-nowrap px-3 py-1.5 rounded-md border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors"
                      >
                        {agent.active ? 'Désactiver' : 'Activer'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Create Agent Form */}
        <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <h2 className="font-headline text-title-md text-light-on-surface">
            Créer un compte agent
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Nom complet</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Insp. David Lukusa"
                className="w-full min-h-10 px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Matricule PNC
              </span>
              <input
                type="text"
                required
                value={matricule}
                onChange={(e) => setMatricule(e.target.value)}
                placeholder="Ex. PNC-1350"
                className="w-full min-h-10 px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Commissariat &amp; Rôle
              </span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full min-h-10 px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
              >
                <option value="Gombe — Opérateur">Gombe — Opérateur</option>
                <option value="Kintambo — Chef d'équipe">Kintambo — Chef d&apos;équipe</option>
                <option value="Limete — Superviseur">Limete — Superviseur</option>
              </select>
            </label>
            <button
              type="submit"
              className="w-full min-h-10 px-4 py-2 rounded-md bg-light-primary-container text-light-on-primary-container font-headline text-label-md hover:bg-light-primary transition-colors"
            >
              Valider et créer l&apos;agent
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};
