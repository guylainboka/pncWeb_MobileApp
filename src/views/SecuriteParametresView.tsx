import React from 'react';
import { usePnc } from '../context/PncContext';

export const SecuriteParametresView: React.FC = () => {
  const { auditLogs, securitySettings, toggleSecuritySetting } = usePnc();

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Sécurité, Audit &amp; Paramètres
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Journal d&apos;audit, sessions actives, permissions RBAC et configuration du système
          </p>
        </div>
      </header>

      <main className="p-6 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Audit Log */}
          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="px-4 py-3.5 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Journal d&apos;activité &amp; Audit
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-label-sm">
                Chiffré
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Horodatage
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Opérateur
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                        {log.timestamp}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface whitespace-nowrap">
                        {log.operator}
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
                        {log.action}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Permissions & Active Sessions */}
          <section className="lg:col-span-5 flex flex-col gap-5">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Permissions &amp; Rôles
              </h2>
              <div className="flex flex-col gap-2.5">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="font-body text-body-sm text-light-on-surface">
                    Diffusion d&apos;alertes officielles (Superviseurs)
                  </span>
                  <input
                    type="checkbox"
                    checked={securitySettings.officialBroadcastSupervisors}
                    onChange={() => toggleSecuritySetting('officialBroadcastSupervisors')}
                    className="rounded border-light-outline-variant text-light-primary-container focus:ring-light-primary"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="font-body text-body-sm text-light-on-surface">
                    Validation MFA obligatoire sur chaque session
                  </span>
                  <input
                    type="checkbox"
                    checked={securitySettings.mandatoryMfa}
                    onChange={() => toggleSecuritySetting('mandatoryMfa')}
                    className="rounded border-light-outline-variant text-light-primary-container focus:ring-light-primary"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="font-body text-body-sm text-light-on-surface">
                    Exportation des rapports PDF/CSV
                  </span>
                  <input
                    type="checkbox"
                    checked={securitySettings.exportPdfCsv}
                    onChange={() => toggleSecuritySetting('exportPdfCsv')}
                    className="rounded border-light-outline-variant text-light-primary-container focus:ring-light-primary"
                  />
                </label>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Sessions actives
              </h2>
              <div className="flex flex-col gap-2">
                <div className="border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-headline text-title-sm text-light-on-surface">
                      Poste Dispatching #01 — Gombe
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Session actuelle — MFA vérifiée
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0">
                    Active
                  </span>
                </div>
              </div>
            </article>
          </section>
        </div>
      </main>
    </div>
  );
};
