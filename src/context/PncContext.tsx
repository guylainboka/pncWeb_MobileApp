import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_AGENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_COMMISSARIATS,
  INITIAL_COMPLAINTS,
  INITIAL_CONVERSATIONS,
  INITIAL_FINES,
  INITIAL_MAP_MARKERS,
  INITIAL_MISSING_PERSONS,
  INITIAL_MISSIONS,
  INITIAL_OFFICIAL_ALERTS,
  INITIAL_PATROL_UNITS,
  INITIAL_REPORTS,
  INITIAL_REVIEWS,
  INITIAL_SECURITY_SETTINGS,
  INITIAL_SUMMONSES,
  INITIAL_VEHICLES,
  LIFECYCLE_STEPS,
} from '../data/initialData';
import type {
  AgentAccount,
  AlertReport,
  AuditLogEntry,
  CitizenConversation,
  CitizenReview,
  Commissariat,
  Complaint,
  FineRecord,
  MapMarker,
  MissingPerson,
  Mission,
  OfficialAlert,
  OperatorActivity,
  PatrolUnit,
  ReportStatusKey,
  ScreenId,
  SecuritySettings,
  Summons,
  UnitStatus,
  VehicleRecord,
} from '../types/pnc';

interface PncState {
  isAuthenticated: boolean;
  activeScreen: ScreenId;
  selectedAlertRef: string;
  selectedMissionId: string;
  reports: AlertReport[];
  officialAlerts: OfficialAlert[];
  missingPersons: MissingPerson[];
  vehicles: VehicleRecord[];
  commissariats: Commissariat[];
  patrolUnits: PatrolUnit[];
  complaints: Complaint[];
  summonses: Summons[];
  conversations: CitizenConversation[];
  reviews: CitizenReview[];
  fines: FineRecord[];
  mapMarkers: MapMarker[];
  missions: Mission[];
  agents: AgentAccount[];
  auditLogs: AuditLogEntry[];
  activities: OperatorActivity[];
  securitySettings: SecuritySettings;
  collectedBaseFc: number;
}

interface PncContextValue extends PncState {
  navigate: (screen: ScreenId, opts?: { alertRef?: string; missionId?: string }) => void;
  loginWithMfa: (email?: string) => void;
  logout: () => void;
  dispatchPatrolFromDashboard: (reference: string, unitLabel: string) => void;
  updateReportStatus: (reference: string, statusKey: ReportStatusKey, customLabel?: string) => void;
  qualifyAlert: (reference: string, statusLabel: string, statusKey: ReportStatusKey, logMessage: string) => void;
  addAlertObservation: (reference: string, text: string) => void;
  publishOfficialAlert: (category: OfficialAlert['category'], title: string, message: string) => void;
  removeOfficialAlert: (id: string) => void;
  markMissingPersonFound: (id: string) => void;
  updatePatrolUnitStatus: (id: string, status: UnitStatus) => void;
  updateComplaintStatus: (id: string, status: 'instruction' | 'traitee') => void;
  issueSummons: (citizen: string, placeAndDate: string) => void;
  sendChatReply: (conversationId: string, text: string) => void;
  markFinePaid: (id: string) => void;
  createMission: (alertRef: string, team: string, sector: string) => void;
  selectMission: (id: string) => void;
  advanceMissionStep: (id: string, stepIndex: number) => void;
  createAgent: (name: string, matricule: string, stationAndRole: string) => void;
  toggleAgentAccess: (id: string) => void;
  toggleSecuritySetting: (key: keyof SecuritySettings) => void;
}

const STORAGE_KEY = 'pnc_alerte_state_v1';

function nowTimeString(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function nowShortTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getDefaultState(): PncState {
  return {
    isAuthenticated: true,
    activeScreen: 'dashboard',
    selectedAlertRef: 'SOS-2024-000891',
    selectedMissionId: 'mis-094',
    reports: INITIAL_REPORTS,
    officialAlerts: INITIAL_OFFICIAL_ALERTS,
    missingPersons: INITIAL_MISSING_PERSONS,
    vehicles: INITIAL_VEHICLES,
    commissariats: INITIAL_COMMISSARIATS,
    patrolUnits: INITIAL_PATROL_UNITS,
    complaints: INITIAL_COMPLAINTS,
    summonses: INITIAL_SUMMONSES,
    conversations: INITIAL_CONVERSATIONS,
    reviews: INITIAL_REVIEWS,
    fines: INITIAL_FINES,
    mapMarkers: INITIAL_MAP_MARKERS,
    missions: INITIAL_MISSIONS,
    agents: INITIAL_AGENTS,
    auditLogs: INITIAL_AUDIT_LOGS,
    activities: INITIAL_ACTIVITIES,
    securitySettings: INITIAL_SECURITY_SETTINGS,
    collectedBaseFc: 4850000,
  };
}

const PncContext = createContext<PncContextValue | null>(null);

export const PncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PncState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PncState>;
        return { ...getDefaultState(), ...parsed };
      }
    } catch {
      // Ignore storage errors
    }
    return getDefaultState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const appendAuditAndActivity = (
    prev: PncState,
    auditAction: string,
    activityText?: string,
    tone: OperatorActivity['tone'] = 'primary'
  ): { auditLogs: AuditLogEntry[]; activities: OperatorActivity[] } => {
    const newAudit: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: nowTimeString(),
      operator: 'Cmdt. Mutombo',
      action: auditAction,
    };
    const nextActivities = activityText
      ? [
          {
            id: `act-${Date.now()}`,
            text: activityText,
            timeLabel: "À l'instant",
            tone,
          },
          ...prev.activities,
        ].slice(0, 6)
      : prev.activities;
    return {
      auditLogs: [newAudit, ...prev.auditLogs].slice(0, 12),
      activities: nextActivities,
    };
  };

  const navigate = (screen: ScreenId, opts?: { alertRef?: string; missionId?: string }) => {
    setState((prev) => ({
      ...prev,
      activeScreen: screen,
      selectedAlertRef: opts?.alertRef ?? prev.selectedAlertRef,
      selectedMissionId: opts?.missionId ?? prev.selectedMissionId,
    }));
  };

  const loginWithMfa = () => {
    setState((prev) => {
      const logs = appendAuditAndActivity(prev, 'Connexion MFA validée (Poste Dispatching #01)');
      return {
        ...prev,
        isAuthenticated: true,
        activeScreen: 'dashboard',
        ...logs,
      };
    });
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  };

  const dispatchPatrolFromDashboard = (reference: string, unitLabel: string) => {
    setState((prev) => {
      const nextReports = prev.reports.map((r) =>
        r.reference === reference
          ? {
              ...r,
              statusKey: 'encours' as ReportStatusKey,
              statusLabel: 'Patrouille en route',
              assignedUnit: unitLabel,
              eta: '5 min',
              observations: [
                {
                  id: `obs-${Date.now()}`,
                  text: `Patrouille ${unitLabel} assignée depuis le tableau de bord.`,
                  timestamp: nowShortTime(),
                  author: 'Cmdt. Mutombo',
                },
                ...r.observations,
              ],
            }
          : r
      );
      const logs = appendAuditAndActivity(
        prev,
        `Affectation ${unitLabel} sur ${reference}`,
        `Cmdt. Mutombo a assigné ${unitLabel} à ${reference}`,
        'primary'
      );
      return { ...prev, reports: nextReports, ...logs };
    });
  };

  const updateReportStatus = (reference: string, statusKey: ReportStatusKey, customLabel?: string) => {
    const labelMap: Record<ReportStatusKey, string> = {
      attente: 'En attente',
      encours: 'Patrouille en route',
      cloturee: 'Clôturée',
    };
    const nextLabel = customLabel ?? labelMap[statusKey];
    setState((prev) => {
      const nextReports = prev.reports.map((r) =>
        r.reference === reference
          ? {
              ...r,
              statusKey,
              statusLabel: nextLabel,
            }
          : r
      );
      const logs = appendAuditAndActivity(
        prev,
        `Statut ${reference} modifié en « ${nextLabel} »`,
        statusKey === 'cloturee' ? `Cmdt. Mutombo a clôturé le dossier ${reference}` : undefined,
        statusKey === 'cloturee' ? 'success' : 'primary'
      );
      return { ...prev, reports: nextReports, ...logs };
    });
  };

  const qualifyAlert = (
    reference: string,
    statusLabel: string,
    statusKey: ReportStatusKey,
    logMessage: string
  ) => {
    setState((prev) => {
      const nextReports = prev.reports.map((r) =>
        r.reference === reference
          ? {
              ...r,
              statusKey,
              statusLabel,
              observations: [
                {
                  id: `obs-${Date.now()}`,
                  text: logMessage,
                  timestamp: "À l'instant",
                  author: 'Cmdt. Mutombo',
                },
                ...r.observations,
              ],
            }
          : r
      );
      const logs = appendAuditAndActivity(
        prev,
        `${reference} : ${logMessage}`,
        `Cmdt. Mutombo — ${reference} (${statusLabel})`,
        statusKey === 'cloturee' ? 'success' : 'primary'
      );
      return { ...prev, reports: nextReports, ...logs };
    });
  };

  const addAlertObservation = (reference: string, text: string) => {
    setState((prev) => {
      const nextReports = prev.reports.map((r) =>
        r.reference === reference
          ? {
              ...r,
              observations: [
                {
                  id: `obs-${Date.now()}`,
                  text,
                  timestamp: "À l'instant",
                  author: 'Cmdt. Mutombo',
                },
                ...r.observations,
              ],
            }
          : r
      );
      return { ...prev, reports: nextReports };
    });
  };

  const publishOfficialAlert = (category: OfficialAlert['category'], title: string, message: string) => {
    setState((prev) => {
      const newAlert: OfficialAlert = {
        id: `off-${Date.now()}`,
        category,
        title,
        message,
        publishedAt: "À l'instant",
      };
      const logs = appendAuditAndActivity(
        prev,
        `Publication alerte officielle « ${title} »`,
        `Cmdt. Mutombo a diffusé « ${title} »`,
        'warning'
      );
      return {
        ...prev,
        officialAlerts: [newAlert, ...prev.officialAlerts],
        ...logs,
      };
    });
  };

  const removeOfficialAlert = (id: string) => {
    setState((prev) => ({
      ...prev,
      officialAlerts: prev.officialAlerts.filter((a) => a.id !== id),
    }));
  };

  const markMissingPersonFound = (id: string) => {
    setState((prev) => {
      const person = prev.missingPersons.find((m) => m.id === id);
      const logs = appendAuditAndActivity(
        prev,
        `Avis de disparition clôturé : ${person?.name ?? id}`,
        person ? `${person.name} marqué(e) retrouvé(e)` : undefined,
        'success'
      );
      return {
        ...prev,
        missingPersons: prev.missingPersons.map((m) => (m.id === id ? { ...m, found: true } : m)),
        ...logs,
      };
    });
  };

  const updatePatrolUnitStatus = (id: string, status: UnitStatus) => {
    setState((prev) => {
      const unit = prev.patrolUnits.find((u) => u.id === id);
      const statusText = status === 'dispo' ? 'Disponible' : status === 'inter' ? 'En intervention' : 'Hors service';
      const logs = appendAuditAndActivity(
        prev,
        `Unité ${unit?.callsign ?? id} passée en statut « ${statusText} »`
      );
      return {
        ...prev,
        patrolUnits: prev.patrolUnits.map((u) => (u.id === id ? { ...u, status } : u)),
        ...logs,
      };
    });
  };

  const updateComplaintStatus = (id: string, status: 'instruction' | 'traitee') => {
    setState((prev) => {
      const complaint = prev.complaints.find((c) => c.id === id);
      const logs = appendAuditAndActivity(
        prev,
        `Plainte ${complaint?.reference ?? id} marquée « ${status === 'traitee' ? 'Traitée' : 'En instruction'} »`
      );
      return {
        ...prev,
        complaints: prev.complaints.map((c) => (c.id === id ? { ...c, status } : c)),
        ...logs,
      };
    });
  };

  const issueSummons = (citizen: string, placeAndDate: string) => {
    setState((prev) => {
      const newSummons: Summons = {
        id: `sum-${Date.now()}`,
        citizen,
        placeAndDate,
        status: 'Notifiée',
      };
      const logs = appendAuditAndActivity(
        prev,
        `Convocation émise pour ${citizen} (${placeAndDate})`
      );
      return {
        ...prev,
        summonses: [newSummons, ...prev.summonses],
        ...logs,
      };
    });
  };

  const sendChatReply = (conversationId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              messages: [
                ...conv.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'operator',
                  text,
                  time: "À l'instant — Vous",
                },
              ],
            }
          : conv
      ),
    }));
  };

  const markFinePaid = (id: string) => {
    setState((prev) => {
      const target = prev.fines.find((f) => f.id === id);
      if (!target || target.paid) return prev;
      const logs = appendAuditAndActivity(
        prev,
        `Contravention ${target.reference} (${target.plate}) encaissée`,
        `Amende ${target.reference} validée`,
        'success'
      );
      return {
        ...prev,
        collectedBaseFc: prev.collectedBaseFc + target.amountFc,
        fines: prev.fines.map((f) =>
          f.id === id ? { ...f, paid: true, statusLabel: 'Payée (Manuel)' } : f
        ),
        ...logs,
      };
    });
  };

  const createMission = (alertRef: string, team: string, sector: string) => {
    setState((prev) => {
      const nextNum = 95 + Math.max(0, prev.missions.length - 3);
      const ref = `INT-2024-0${nextNum}`;
      const newMission: Mission = {
        id: `mis-${Date.now()}`,
        reference: ref,
        team,
        sector: sector || 'Kinshasa',
        stepIndex: 3,
        stepLabel: 'Affectée',
        alertRef,
      };
      const logs = appendAuditAndActivity(
        prev,
        `Mission ${ref} créée pour ${team} (${sector})`,
        `Cmdt. Mutombo a assigné ${team} à ${alertRef}`,
        'primary'
      );
      return {
        ...prev,
        missions: [newMission, ...prev.missions],
        selectedMissionId: newMission.id,
        ...logs,
      };
    });
  };

  const selectMission = (id: string) => {
    setState((prev) => ({ ...prev, selectedMissionId: id }));
  };

  const advanceMissionStep = (id: string, stepIndex: number) => {
    const stepLabels: Record<number, string> = {
      1: 'Nouvelle',
      2: 'Vérifiée',
      3: 'Affectée',
      4: 'Acceptée',
      5: 'Départ vers le lieu',
      6: 'Intervention en cours',
      7: 'Rapport déposé',
      8: 'Clôturée',
    };
    setState((prev) => {
      const m = prev.missions.find((item) => item.id === id);
      const label = stepLabels[stepIndex] ?? LIFECYCLE_STEPS[stepIndex - 1] ?? 'En cours';
      const logs = appendAuditAndActivity(
        prev,
        `Mission ${m?.reference ?? id} passée à l'étape ${stepIndex}. ${label}`
      );
      return {
        ...prev,
        missions: prev.missions.map((item) =>
          item.id === id ? { ...item, stepIndex, stepLabel: label } : item
        ),
        ...logs,
      };
    });
  };

  const createAgent = (name: string, matricule: string, stationAndRole: string) => {
    setState((prev) => {
      const newAgent: AgentAccount = {
        id: `ag-${Date.now()}`,
        matricule,
        name,
        stationAndRole,
        active: true,
      };
      const logs = appendAuditAndActivity(
        prev,
        `Création du compte agent ${matricule} (${name})`,
        `Nouveau compte créé : ${name}`,
        'success'
      );
      return {
        ...prev,
        agents: [newAgent, ...prev.agents],
        ...logs,
      };
    });
  };

  const toggleAgentAccess = (id: string) => {
    setState((prev) => {
      const target = prev.agents.find((a) => a.id === id);
      const nextActive = target ? !target.active : true;
      const logs = appendAuditAndActivity(
        prev,
        `Accès ${target?.matricule ?? id} ${nextActive ? 'activé' : 'suspendu'}`
      );
      return {
        ...prev,
        agents: prev.agents.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
        ...logs,
      };
    });
  };

  const toggleSecuritySetting = (key: keyof SecuritySettings) => {
    setState((prev) => {
      const nextVal = !prev.securitySettings[key];
      const logs = appendAuditAndActivity(
        prev,
        `Paramètre de sécurité « ${key} » ${nextVal ? 'activé' : 'désactivé'}`
      );
      return {
        ...prev,
        securitySettings: {
          ...prev.securitySettings,
          [key]: nextVal,
        },
        ...logs,
      };
    });
  };

  return (
    <PncContext.Provider
      value={{
        ...state,
        navigate,
        loginWithMfa,
        logout,
        dispatchPatrolFromDashboard,
        updateReportStatus,
        qualifyAlert,
        addAlertObservation,
        publishOfficialAlert,
        removeOfficialAlert,
        markMissingPersonFound,
        updatePatrolUnitStatus,
        updateComplaintStatus,
        issueSummons,
        sendChatReply,
        markFinePaid,
        createMission,
        selectMission,
        advanceMissionStep,
        createAgent,
        toggleAgentAccess,
        toggleSecuritySetting,
      }}
    >
      {children}
    </PncContext.Provider>
  );
};

export function usePnc(): PncContextValue {
  const ctx = useContext(PncContext);
  if (!ctx) throw new Error('usePnc must be used within PncProvider');
  return ctx;
}
