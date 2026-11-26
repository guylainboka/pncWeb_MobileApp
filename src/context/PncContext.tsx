import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DRC_26_PROVINCES } from '../data/drcGeoCatalog';
import { DEFAULT_SECURITY_SETTINGS, LIFECYCLE_STEPS } from '../data/initialData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type {
  AgentAccount,
  AlertReport,
  AuditLogEntry,
  CitizenConversation,
  CitizenReview,
  Commissariat,
  Complaint,
  DuplicateCandidate,
  FineRecord,
  GeoFacility,
  ImportBatchSummary,
  MapMarker,
  MissingPerson,
  Mission,
  OfficialAlert,
  OperatorActivity,
  OperatorClearance,
  OperatorRole,
  PatrolUnit,
  ReportStatusKey,
  ScreenId,
  SecuritySettings,
  Summons,
  UnitStatus,
  ValidationAuditLog,
  VehicleRecord,
  VerificationStatus,
} from '../types/pnc';
import { detectDuplicatesAgainstExisting } from '../utils/geoImportEngine';

interface PncState {
  activeScreen: ScreenId;
  selectedAlertRef: string;
  selectedMissionId: string;
  reports: AlertReport[];
  officialAlerts: OfficialAlert[];
  missingPersons: MissingPerson[];
  vehicles: VehicleRecord[];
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
  securitySettings: SecuritySettings;
  geoFacilities: GeoFacility[];
  importBatches: ImportBatchSummary[];
  duplicateCandidates: DuplicateCandidate[];
  validationLogs: ValidationAuditLog[];
}

export interface CreateReportInput {
  typeLabel: string;
  isSos: boolean;
  provinceCode: string;
  commune: string;
  location: string;
  priority: 'Critique' | 'Élevée' | 'Normale';
  reporter: string;
  gps: string;
  nearestStation: string;
  description: string;
}

export interface CreateFineInput {
  plate: string;
  offense: string;
  amountFc: number;
}

interface PncContextValue extends PncState {
  isAuthenticated: boolean;
  firebaseUser: User | null;
  authReady: boolean;
  authError: string | null;
  cloudSyncActive: boolean;
  isAdminUser: boolean;
  activeClearance: OperatorClearance;
  commissariats: Commissariat[];
  activities: OperatorActivity[];
  collectedBaseFc: number;
  signInWithGoogle: () => Promise<void>;
  signOutCloud: () => Promise<void>;
  logout: () => Promise<void>;
  navigate: (screen: ScreenId, opts?: { alertRef?: string; missionId?: string }) => void;
  // Real Firestore Operational Actions
  createReport: (input: CreateReportInput) => Promise<void>;
  dispatchPatrolFromDashboard: (reference: string, unitLabel: string) => Promise<void>;
  updateReportStatus: (reference: string, statusKey: ReportStatusKey, customLabel?: string) => Promise<void>;
  qualifyAlert: (reference: string, statusLabel: string, statusKey: ReportStatusKey, logMessage: string) => Promise<void>;
  addAlertObservation: (reference: string, text: string) => void;
  publishOfficialAlert: (category: OfficialAlert['category'], title: string, message: string) => Promise<void>;
  removeOfficialAlert: (id: string) => Promise<void>;
  createMissingPerson: (name: string, commune: string, since: string, photoUrl?: string) => Promise<void>;
  markMissingPersonFound: (id: string) => Promise<void>;
  createVehicleRecord: (plate: string, model: string, status: VehicleRecord['status']) => Promise<void>;
  createPatrolUnit: (callsign: string, leader: string, sector: string) => Promise<void>;
  updatePatrolUnitStatus: (id: string, status: UnitStatus) => Promise<void>;
  createComplaint: (complainant: string, reason: string) => Promise<void>;
  updateComplaintStatus: (id: string, status: 'instruction' | 'traitee') => Promise<void>;
  issueSummons: (citizen: string, placeAndDate: string) => Promise<void>;
  sendChatReply: (conversationId: string, text: string) => void;
  createFine: (input: CreateFineInput) => Promise<void>;
  markFinePaid: (id: string) => Promise<void>;
  createMission: (alertRef: string, team: string, sector: string) => Promise<void>;
  selectMission: (id: string) => void;
  advanceMissionStep: (id: string, stepIndex: number) => Promise<void>;
  updateOperatorAccess: (
    uid: string,
    updates: Partial<Pick<AgentAccount, 'role' | 'provinceCode' | 'communeName' | 'active'>>
  ) => Promise<void>;
  toggleSecuritySetting: (key: keyof SecuritySettings) => void;
  // National Geospatial Repository Actions
  ingestGeoBatch: (
    batch: ImportBatchSummary,
    incomingFacilities: GeoFacility[],
    incomingDuplicates: DuplicateCandidate[]
  ) => Promise<void>;
  validateGeoFacility: (
    facilityId: string,
    nextStatus: VerificationStatus,
    isOfficialPnc: boolean,
    reason: string,
    updates?: Partial<
      Pick<
        GeoFacility,
        | 'name'
        | 'address'
        | 'communeOrSector'
        | 'quarterOrVillage'
        | 'cityOrTerritory'
        | 'latitude'
        | 'longitude'
        | 'phoneNumber'
      >
    >
  ) => Promise<void>;
  resolveDuplicateCandidate: (
    duplicateId: string,
    action: 'merge' | 'distinct',
    keepFacilityId?: string
  ) => Promise<void>;
}

const BOOTSTRAPPED_ADMIN_EMAIL = 'guyteka12@gmail.com';

function nowTimeString(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function nowDateTimeLabel(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} - ${hh}:${min}`;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '-');
}

function getInitialEmptyState(): PncState {
  return {
    activeScreen: 'dashboard',
    selectedAlertRef: '',
    selectedMissionId: '',
    reports: [],
    officialAlerts: [],
    missingPersons: [],
    vehicles: [],
    patrolUnits: [],
    complaints: [],
    summonses: [],
    conversations: [],
    reviews: [],
    fines: [],
    mapMarkers: [],
    missions: [],
    agents: [],
    auditLogs: [],
    securitySettings: DEFAULT_SECURITY_SETTINGS,
    geoFacilities: [],
    importBatches: [],
    duplicateCandidates: [],
    validationLogs: [],
  };
}

const PncContext = createContext<PncContextValue | null>(null);

export const PncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PncState>(getInitialEmptyState);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setState(getInitialEmptyState());
      }
    });
    return () => unsub();
  }, []);

  const isAuthenticated = Boolean(authReady && firebaseUser && firebaseUser.emailVerified);
  const isAdminUser = Boolean(
    firebaseUser && firebaseUser.emailVerified && firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL
  );

  // Sync real user profile + all Firestore operational collections ONLY when verified & signed in
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;

    const uid = firebaseUser.uid;
    const isAdminEmail = firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
    const operatorRef = doc(db, 'operators', uid);

    // 1. Register / update real authenticated operator document
    void (async () => {
      try {
        const snap = await getDoc(operatorRef);
        if (!snap.exists()) {
          await setDoc(operatorRef, {
            uid,
            email: (firebaseUser.email ?? 'utilisateur@pnc.cd').slice(0, 160),
            displayName: (firebaseUser.displayName || firebaseUser.email || 'Opérateur PNC').slice(0, 120),
            role: isAdminEmail ? 'superviseur_national' : 'operateur_communal',
            provinceCode: isAdminEmail ? 'ALL' : 'CD10',
            communeName: isAdminEmail ? 'ALL' : 'Gombe',
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(operatorRef, {
            displayName: (firebaseUser.displayName || firebaseUser.email || 'Opérateur PNC').slice(0, 120),
            updatedAt: serverTimestamp(),
          });
        }
      } catch {
        // Admin-locked fields remain preserved
      }
    })();

    const scopedQuery = (colName: string, ownerField = 'createdByUid') => {
      const ref = collection(db, colName);
      return isAdminEmail ? query(ref) : query(ref, where(ownerField, '==', uid));
    };

    // 2. Real authenticated users (/operators)
    const unsubOperators = onSnapshot(
      scopedQuery('operators', 'uid'),
      (snap) => {
        const users: AgentAccount[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          const role = (data.role as OperatorRole) ?? 'operateur_communal';
          const provCode = String(data.provinceCode ?? 'CD10');
          const provName =
            provCode === 'ALL'
              ? 'National (26 provinces)'
              : DRC_26_PROVINCES.find((p) => p.pcode === provCode)?.name ?? provCode;
          const roleLabel =
            role === 'superviseur_national'
              ? 'Superviseur National'
              : role === 'commandement_provincial'
              ? 'Commandement Provincial'
              : 'Opérateur Communal';
          return {
            id: String(data.uid ?? d.id),
            matricule: String(data.email ?? d.id),
            name: String(data.displayName ?? 'Opérateur'),
            email: String(data.email ?? ''),
            role,
            provinceCode: provCode,
            communeName: String(data.communeName ?? ''),
            stationAndRole: `${provName} — ${roleLabel}`,
            active: data.active !== false,
          };
        });
        setState((prev) => ({ ...prev, agents: users }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'operators')
    );

    // 3. Facilities + Duplicates
    const unsubFacilities = onSnapshot(
      scopedQuery('facilities'),
      (snap) => {
        const items: GeoFacility[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            externalSourceId: String(data.externalSourceId ?? ''),
            name: String(data.name ?? ''),
            category: (data.category as GeoFacility['category']) ?? 'batiment_administratif',
            subType: String(data.subType ?? ''),
            provinceCode: String(data.provinceCode ?? 'CD10'),
            provinceName: String(data.provinceName ?? 'Kinshasa'),
            cityOrTerritory: String(data.cityOrTerritory ?? ''),
            communeOrSector: String(data.communeOrSector ?? ''),
            quarterOrVillage: String(data.quarterOrVillage ?? ''),
            address: String(data.address ?? ''),
            latitude: Number(data.latitude ?? -4.32),
            longitude: Number(data.longitude ?? 15.31),
            sourceCode: String(data.sourceCode ?? 'OSM_GEOFABRIK'),
            importBatchId: String(data.importBatchId ?? ''),
            originType: (data.originType as GeoFacility['originType']) ?? 'communautaire_osm',
            isOfficialPnc: Boolean(data.isOfficialPnc),
            verificationStatus: (data.verificationStatus as VerificationStatus) ?? 'a_verifier',
            phoneNumber: String(data.phoneNumber ?? ''),
            lastVerifiedAt: String(data.verifiedByUid ? new Date().toISOString().slice(0, 10) : ''),
            verifiedBy: String(data.verifiedByUid ?? ''),
          };
        });
        const dups = detectDuplicatesAgainstExisting([], items);
        setState((prev) => ({ ...prev, geoFacilities: items, duplicateCandidates: dups }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'facilities')
    );

    // 4. Import Batches
    const unsubBatches = onSnapshot(
      scopedQuery('import_batches'),
      (snap) => {
        const items: ImportBatchSummary[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            sourceCode: String(data.sourceCode ?? ''),
            fileName: String(data.fileName ?? ''),
            fileFormat: (data.fileFormat as ImportBatchSummary['fileFormat']) ?? 'GeoJSON',
            importedAt: new Date().toISOString(),
            importedBy: String(data.createdByUid ?? ''),
            recordsRead: Number(data.recordsRead ?? 0),
            recordsInserted: Number(data.recordsInserted ?? 0),
            recordsRejected: Number(data.recordsRejected ?? 0),
            recordsDuplicate: Number(data.recordsDuplicate ?? 0),
            warnings: [],
          };
        });
        setState((prev) => ({ ...prev, importBatches: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'import_batches')
    );

    // 5. Validation Logs
    const unsubValLogs = onSnapshot(
      scopedQuery('facility_validation_logs'),
      (snap) => {
        const items: ValidationAuditLog[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            facilityId: String(data.facilityId ?? ''),
            facilityName: String(data.facilityId ?? ''),
            previousStatus: (data.previousStatus as VerificationStatus) ?? 'a_verifier',
            newStatus: (data.newStatus as VerificationStatus) ?? 'a_verifier',
            reason: String(data.reason ?? ''),
            reviewer: String(data.createdByUid ?? ''),
            reviewedAt: new Date().toISOString(),
          };
        });
        setState((prev) => ({ ...prev, validationLogs: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'facility_validation_logs')
    );

    // 6. Reports
    const unsubReports = onSnapshot(
      scopedQuery('reports'),
      (snap) => {
        const items: AlertReport[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            reference: String(data.reference ?? ''),
            typeLabel: String(data.typeLabel ?? ''),
            isSos: Boolean(data.isSos),
            provinceCode: String(data.provinceCode ?? 'CD10'),
            commune: String(data.commune ?? ''),
            location: String(data.location ?? ''),
            dateTime: String(data.dateTime ?? ''),
            statusKey: (data.statusKey as ReportStatusKey) ?? 'attente',
            statusLabel: String(data.statusLabel ?? 'En attente'),
            priority: (data.priority as AlertReport['priority']) ?? 'Normale',
            reporter: String(data.reporter ?? ''),
            gps: String(data.gps ?? ''),
            nearestStation: String(data.nearestStation ?? ''),
            description: String(data.description ?? ''),
            assignedUnit: String(data.assignedUnit ?? '') || undefined,
            eta: String(data.eta ?? '') || undefined,
            observations: [],
          };
        });
        setState((prev) => ({
          ...prev,
          reports: items,
          selectedAlertRef:
            prev.selectedAlertRef && items.some((r) => r.reference === prev.selectedAlertRef)
              ? prev.selectedAlertRef
              : items[0]?.reference ?? '',
        }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
    );

    // 7. Official Alerts
    const unsubOfficial = onSnapshot(
      scopedQuery('official_alerts'),
      (snap) => {
        const items: OfficialAlert[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            category: (data.category as OfficialAlert['category']) ?? 'Info',
            title: String(data.title ?? ''),
            message: String(data.message ?? ''),
            publishedAt: String(data.publishedAt ?? ''),
          };
        });
        setState((prev) => ({ ...prev, officialAlerts: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'official_alerts')
    );

    // 8. Patrol Units
    const unsubPatrols = onSnapshot(
      scopedQuery('patrol_units'),
      (snap) => {
        const items: PatrolUnit[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            callsign: String(data.callsign ?? ''),
            leader: String(data.leader ?? ''),
            sector: String(data.sector ?? ''),
            linkedIntervention: String(data.missionRef ?? '-'),
            status: (data.status as UnitStatus) ?? 'dispo',
          };
        });
        setState((prev) => ({ ...prev, patrolUnits: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'patrol_units')
    );

    // 9. Missions
    const unsubMissions = onSnapshot(
      scopedQuery('missions'),
      (snap) => {
        const items: Mission[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            reference: String(data.reference ?? ''),
            team: String(data.team ?? ''),
            sector: String(data.sector ?? ''),
            stepIndex: Number(data.stepIndex ?? 1),
            stepLabel: String(data.stepLabel ?? 'Nouvelle'),
            alertRef: String(data.alertRef ?? ''),
          };
        });
        setState((prev) => ({
          ...prev,
          missions: items,
          selectedMissionId:
            prev.selectedMissionId && items.some((m) => m.id === prev.selectedMissionId)
              ? prev.selectedMissionId
              : items[0]?.id ?? '',
        }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'missions')
    );

    // 10. Complaints & Summonses
    const unsubComplaints = onSnapshot(
      scopedQuery('complaints'),
      (snap) => {
        const items: Complaint[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            reference: String(data.reference ?? ''),
            complainant: String(data.citizen ?? ''),
            reason: String(data.subject ?? ''),
            status: (data.status as Complaint['status']) ?? 'instruction',
          };
        });
        setState((prev) => ({ ...prev, complaints: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'complaints')
    );

    const unsubSummons = onSnapshot(
      scopedQuery('summonses'),
      (snap) => {
        const items: Summons[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            citizen: String(data.citizen ?? ''),
            placeAndDate: String(data.placeAndDate ?? ''),
            status: (data.status as Summons['status']) ?? 'Notifiée',
          };
        });
        setState((prev) => ({ ...prev, summonses: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'summonses')
    );

    // 11. Fines
    const unsubFines = onSnapshot(
      scopedQuery('fines'),
      (snap) => {
        const items: FineRecord[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            reference: String(data.reference ?? ''),
            plate: String(data.plate ?? ''),
            offense: String(data.offense ?? ''),
            amountFc: Number(data.amountFc ?? 0),
            paid: Boolean(data.paid),
            statusLabel: String(data.statusLabel ?? 'En attente'),
          };
        });
        setState((prev) => ({ ...prev, fines: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'fines')
    );

    // 12. Missing Persons & Vehicles
    const unsubMissing = onSnapshot(
      scopedQuery('missing_persons'),
      (snap) => {
        const items: MissingPerson[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          const details = String(data.details ?? '');
          const [sincePart, communePart] = details.split(' · ');
          return {
            id: String(data.id ?? d.id),
            name: String(data.name ?? ''),
            photoUrl: '',
            since: sincePart || '-',
            commune: communePart || '-',
            found: Boolean(data.found),
          };
        });
        setState((prev) => ({ ...prev, missingPersons: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'missing_persons')
    );

    const unsubVehicles = onSnapshot(
      scopedQuery('vehicles'),
      (snap) => {
        const items: VehicleRecord[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: String(data.id ?? d.id),
            plate: String(data.plate ?? ''),
            model: String(data.model ?? ''),
            status: (data.statusLabel as VehicleRecord['status']) ?? 'Signalé volé',
          };
        });
        setState((prev) => ({ ...prev, vehicles: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'vehicles')
    );

    // 13. Audit Logs
    const unsubAudits = onSnapshot(
      scopedQuery('audit_logs'),
      (snap) => {
        const items: AuditLogEntry[] = snap.docs
          .map((d) => {
            const data = d.data() as Record<string, unknown>;
            return {
              id: String(data.id ?? d.id),
              timestamp: String(data.timestamp ?? ''),
              operator: String(data.operator ?? ''),
              action: String(data.action ?? ''),
            };
          })
          .sort((a, b) => b.id.localeCompare(a.id));
        setState((prev) => ({ ...prev, auditLogs: items }));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'audit_logs')
    );

    return () => {
      unsubOperators();
      unsubFacilities();
      unsubBatches();
      unsubValLogs();
      unsubReports();
      unsubOfficial();
      unsubPatrols();
      unsubMissions();
      unsubComplaints();
      unsubSummons();
      unsubFines();
      unsubMissing();
      unsubVehicles();
      unsubAudits();
    };
  }, [authReady, firebaseUser]);

  const writeAuditLog = async (action: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const logId = makeDocId('aud');
    const operatorName = (firebaseUser.displayName || firebaseUser.email || 'Opérateur').slice(0, 160);
    try {
      await setDoc(doc(db, 'audit_logs', logId), {
        id: logId,
        timestamp: nowTimeString(),
        operator: operatorName,
        action: action.slice(0, 300),
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `audit_logs/${logId}`);
    }
  };

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified) {
        setAuthError("Votre adresse e-mail Google n'est pas vérifiée.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Échec de l'authentification Google.";
      setAuthError(msg);
      throw err;
    }
  };

  const signOutCloud = async () => {
    await signOut(auth);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const navigate = (screen: ScreenId, opts?: { alertRef?: string; missionId?: string }) => {
    setState((prev) => ({
      ...prev,
      activeScreen: screen,
      selectedAlertRef: opts?.alertRef ?? prev.selectedAlertRef,
      selectedMissionId: opts?.missionId ?? prev.selectedMissionId,
    }));
  };

  const createReport = async (input: CreateReportInput) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('rep');
    const reference = `SOS-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    try {
      await setDoc(doc(db, 'reports', id), {
        id,
        reference,
        typeLabel: input.typeLabel.slice(0, 120),
        isSos: input.isSos,
        commune: input.commune.slice(0, 100),
        provinceCode: input.provinceCode.slice(0, 16),
        location: input.location.slice(0, 200),
        dateTime: nowDateTimeLabel(),
        statusKey: 'attente',
        statusLabel: 'En attente',
        priority: input.priority,
        reporter: input.reporter.slice(0, 160),
        gps: input.gps.slice(0, 120),
        nearestStation: input.nearestStation.slice(0, 160),
        description: input.description.slice(0, 1500),
        assignedUnit: '',
        eta: '',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Enregistrement signalement ${reference} (${input.typeLabel})`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reports/${id}`);
    }
  };

  const dispatchPatrolFromDashboard = async (reference: string, unitLabel: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const target = state.reports.find((r) => r.reference === reference);
    if (!target) return;
    try {
      await updateDoc(doc(db, 'reports', target.id), {
        statusKey: 'encours',
        statusLabel: 'Patrouille en route',
        assignedUnit: unitLabel.slice(0, 100),
        eta: 'En route',
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Affectation ${unitLabel} sur ${reference}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reports/${target.id}`);
    }
  };

  const updateReportStatus = async (
    reference: string,
    statusKey: ReportStatusKey,
    customLabel?: string
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const target = state.reports.find((r) => r.reference === reference);
    if (!target) return;
    const labelMap: Record<ReportStatusKey, string> = {
      attente: 'En attente',
      encours: 'Patrouille en route',
      cloturee: 'Clôturée',
    };
    const nextLabel = (customLabel ?? labelMap[statusKey]).slice(0, 80);
    try {
      await updateDoc(doc(db, 'reports', target.id), {
        statusKey,
        statusLabel: nextLabel,
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Statut ${reference} modifié en « ${nextLabel} »`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reports/${target.id}`);
    }
  };

  const qualifyAlert = async (
    reference: string,
    statusLabel: string,
    statusKey: ReportStatusKey,
    logMessage: string
  ) => {
    await updateReportStatus(reference, statusKey, statusLabel);
    await writeAuditLog(`${reference} : ${logMessage}`);
  };

  const addAlertObservation = (reference: string, text: string) => {
    const author = firebaseUser?.displayName || firebaseUser?.email || 'Opérateur';
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.reference === reference
          ? {
              ...r,
              observations: [
                { id: makeDocId('obs'), text, timestamp: nowTimeString(), author },
                ...r.observations,
              ],
            }
          : r
      ),
    }));
    void writeAuditLog(`Observation sur ${reference} : ${text}`);
  };

  const publishOfficialAlert = async (
    category: OfficialAlert['category'],
    title: string,
    message: string
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('off');
    try {
      await setDoc(doc(db, 'official_alerts', id), {
        id,
        category,
        title: title.slice(0, 180),
        message: message.slice(0, 1000),
        publishedAt: nowDateTimeLabel(),
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
      await writeAuditLog(`Publication alerte officielle « ${title} »`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `official_alerts/${id}`);
    }
  };

  const removeOfficialAlert = async (id: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    try {
      await deleteDoc(doc(db, 'official_alerts', id));
      await writeAuditLog(`Suppression alerte officielle ${id}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `official_alerts/${id}`);
    }
  };

  const createMissingPerson = async (name: string, commune: string, since: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('mp');
    try {
      await setDoc(doc(db, 'missing_persons', id), {
        id,
        name: name.slice(0, 140),
        details: `${since} · ${commune}`.slice(0, 300),
        found: false,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Enregistrement avis de disparition : ${name}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `missing_persons/${id}`);
    }
  };

  const markMissingPersonFound = async (id: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    try {
      await updateDoc(doc(db, 'missing_persons', id), {
        found: true,
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Avis de disparition clôturé (${id})`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `missing_persons/${id}`);
    }
  };

  const createVehicleRecord = async (
    plate: string,
    model: string,
    status: VehicleRecord['status']
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('veh');
    try {
      await setDoc(doc(db, 'vehicles', id), {
        id,
        plate: plate.toUpperCase().slice(0, 40),
        model: model.slice(0, 120),
        statusLabel: status.slice(0, 80),
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
      await writeAuditLog(`Véhicule enregistré : ${plate.toUpperCase()} (${status})`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `vehicles/${id}`);
    }
  };

  const createPatrolUnit = async (callsign: string, leader: string, sector: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('unit');
    try {
      await setDoc(doc(db, 'patrol_units', id), {
        id,
        callsign: callsign.toUpperCase().slice(0, 64),
        leader: leader.slice(0, 120),
        sector: sector.slice(0, 100),
        missionRef: '-',
        status: 'dispo',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Création unité de patrouille ${callsign.toUpperCase()}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `patrol_units/${id}`);
    }
  };

  const updatePatrolUnitStatus = async (id: string, status: UnitStatus) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    try {
      await updateDoc(doc(db, 'patrol_units', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Statut unité ${id} -> ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `patrol_units/${id}`);
    }
  };

  const createComplaint = async (complainant: string, reason: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('cmp');
    const reference = `PL-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
    try {
      await setDoc(doc(db, 'complaints', id), {
        id,
        reference,
        citizen: complainant.slice(0, 140),
        subject: reason.slice(0, 240),
        status: 'instruction',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Enregistrement plainte ${reference}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `complaints/${id}`);
    }
  };

  const updateComplaintStatus = async (id: string, status: 'instruction' | 'traitee') => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    try {
      await updateDoc(doc(db, 'complaints', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Plainte ${id} -> ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `complaints/${id}`);
    }
  };

  const issueSummons = async (citizen: string, placeAndDate: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('sum');
    try {
      await setDoc(doc(db, 'summonses', id), {
        id,
        citizen: citizen.slice(0, 140),
        placeAndDate: placeAndDate.slice(0, 160),
        status: 'Notifiée',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
      await writeAuditLog(`Convocation émise pour ${citizen}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `summonses/${id}`);
    }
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
                { id: makeDocId('msg'), sender: 'operator', text, time: nowTimeString() },
              ],
            }
          : conv
      ),
    }));
  };

  const createFine = async (input: CreateFineInput) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('fine');
    const reference = `AM-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
    try {
      await setDoc(doc(db, 'fines', id), {
        id,
        reference,
        plate: input.plate.toUpperCase().slice(0, 40),
        offense: input.offense.slice(0, 200),
        amountFc: Math.max(0, Math.floor(input.amountFc)),
        paid: false,
        statusLabel: 'En attente',
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Contravention ${reference} enregistrée (${input.plate.toUpperCase()})`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `fines/${id}`);
    }
  };

  const markFinePaid = async (id: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    try {
      await updateDoc(doc(db, 'fines', id), {
        paid: true,
        statusLabel: 'Payée',
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Contravention ${id} marquée payée`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `fines/${id}`);
    }
  };

  const createMission = async (alertRef: string, team: string, sector: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const id = makeDocId('mis');
    const ref = `INT-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
    try {
      await setDoc(doc(db, 'missions', id), {
        id,
        reference: ref,
        team: team.slice(0, 120),
        sector: (sector || 'Kinshasa').slice(0, 120),
        stepIndex: 3,
        stepLabel: 'Affectée',
        alertRef: alertRef.slice(0, 64),
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Mission ${ref} créée (${team})`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `missions/${id}`);
    }
  };

  const selectMission = (id: string) => {
    setState((prev) => ({ ...prev, selectedMissionId: id }));
  };

  const advanceMissionStep = async (id: string, stepIndex: number) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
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
    const label = (stepLabels[stepIndex] ?? LIFECYCLE_STEPS[stepIndex - 1] ?? 'En cours').slice(0, 80);
    try {
      await updateDoc(doc(db, 'missions', id), {
        stepIndex,
        stepLabel: label,
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Mission ${id} -> étape ${stepIndex} (${label})`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `missions/${id}`);
    }
  };

  const updateOperatorAccess = async (
    uid: string,
    updates: Partial<Pick<AgentAccount, 'role' | 'provinceCode' | 'communeName' | 'active'>>
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    try {
      await updateDoc(doc(db, 'operators', uid), {
        ...(updates.role ? { role: updates.role } : {}),
        ...(updates.provinceCode ? { provinceCode: updates.provinceCode.slice(0, 16) } : {}),
        ...(updates.communeName !== undefined
          ? { communeName: updates.communeName.slice(0, 100) }
          : {}),
        ...(updates.active !== undefined ? { active: updates.active } : {}),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`Habilitation utilisateur mise à jour (${uid})`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `operators/${uid}`);
    }
  };

  const toggleSecuritySetting = (key: keyof SecuritySettings) => {
    setState((prev) => ({
      ...prev,
      securitySettings: { ...prev.securitySettings, [key]: !prev.securitySettings[key] },
    }));
  };

  const ingestGeoBatch = async (
    batch: ImportBatchSummary,
    incomingFacilities: GeoFacility[],
    _incomingDuplicates: DuplicateCandidate[]
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const safeBatchId = batch.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
    try {
      await setDoc(doc(db, 'import_batches', safeBatchId), {
        id: safeBatchId,
        sourceCode: batch.sourceCode.slice(0, 64),
        fileName: batch.fileName.slice(0, 200),
        fileFormat: batch.fileFormat,
        recordsRead: Math.max(0, Math.floor(batch.recordsRead)),
        recordsInserted: Math.max(0, Math.floor(batch.recordsInserted)),
        recordsRejected: Math.max(0, Math.floor(batch.recordsRejected)),
        recordsDuplicate: Math.max(0, Math.floor(batch.recordsDuplicate)),
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });

      const wb = writeBatch(db);
      for (const f of incomingFacilities.slice(0, 50)) {
        const safeId = f.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
        const safeStatus: VerificationStatus = isAdminUser ? f.verificationStatus : 'a_verifier';
        const safeOfficial = isAdminUser ? f.isOfficialPnc : false;
        wb.set(doc(db, 'facilities', safeId), {
          id: safeId,
          externalSourceId: f.externalSourceId.slice(0, 128),
          name: f.name.slice(0, 200),
          category: f.category,
          subType: f.subType.slice(0, 100),
          provinceCode: f.provinceCode.slice(0, 16),
          provinceName: f.provinceName.slice(0, 100),
          cityOrTerritory: f.cityOrTerritory.slice(0, 120),
          communeOrSector: f.communeOrSector.slice(0, 120),
          quarterOrVillage: f.quarterOrVillage.slice(0, 120),
          address: f.address.slice(0, 240),
          latitude: f.latitude,
          longitude: f.longitude,
          sourceCode: f.sourceCode.slice(0, 64),
          importBatchId: safeBatchId,
          originType: f.originType,
          isOfficialPnc:
            f.originType === 'communautaire_osm' && safeStatus === 'a_verifier'
              ? false
              : safeOfficial,
          verificationStatus: safeStatus,
          phoneNumber: f.phoneNumber.slice(0, 64),
          createdByUid: firebaseUser.uid,
          verifiedByUid: safeOfficial ? firebaseUser.uid : '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await wb.commit();
      await writeAuditLog(`Import géographique ${batch.fileName} (${incomingFacilities.length} entités)`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'facilities');
    }
  };

  const validateGeoFacility = async (
    facilityId: string,
    nextStatus: VerificationStatus,
    isOfficialPnc: boolean,
    reason: string,
    updates?: Partial<
      Pick<
        GeoFacility,
        | 'name'
        | 'address'
        | 'communeOrSector'
        | 'quarterOrVillage'
        | 'cityOrTerritory'
        | 'latitude'
        | 'longitude'
        | 'phoneNumber'
      >
    >
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const target = state.geoFacilities.find((f) => f.id === facilityId);
    if (!target) return;

    const enforcedOfficial =
      target.originType === 'communautaire_osm' && nextStatus === 'a_verifier'
        ? false
        : nextStatus === 'desactive'
        ? false
        : isOfficialPnc;

    const safeId = facilityId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
    const logId = makeDocId('vlog');
    try {
      await updateDoc(doc(db, 'facilities', safeId), {
        ...(updates?.name ? { name: updates.name.slice(0, 200) } : {}),
        ...(updates?.address ? { address: updates.address.slice(0, 240) } : {}),
        ...(updates?.communeOrSector !== undefined
          ? { communeOrSector: updates.communeOrSector.slice(0, 120) }
          : {}),
        ...(updates?.quarterOrVillage !== undefined
          ? { quarterOrVillage: updates.quarterOrVillage.slice(0, 120) }
          : {}),
        ...(updates?.cityOrTerritory !== undefined
          ? { cityOrTerritory: updates.cityOrTerritory.slice(0, 120) }
          : {}),
        ...(updates?.latitude !== undefined ? { latitude: updates.latitude } : {}),
        ...(updates?.longitude !== undefined ? { longitude: updates.longitude } : {}),
        ...(updates?.phoneNumber !== undefined
          ? { phoneNumber: updates.phoneNumber.slice(0, 64) }
          : {}),
        verificationStatus: nextStatus,
        isOfficialPnc: enforcedOfficial,
        verifiedByUid: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'facility_validation_logs', logId), {
        id: logId,
        facilityId: safeId,
        previousStatus: target.verificationStatus,
        newStatus: nextStatus,
        reason: (reason || `Statut modifié en ${nextStatus}`).slice(0, 300),
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
      await writeAuditLog(`Validation infrastructure « ${target.name} » -> ${nextStatus}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `facilities/${safeId}`);
    }
  };

  const resolveDuplicateCandidate = async (
    duplicateId: string,
    action: 'merge' | 'distinct',
    keepFacilityId?: string
  ) => {
    const dup = state.duplicateCandidates.find((d) => d.id === duplicateId);
    if (!dup) return;

    if (action === 'merge') {
      const dropId = keepFacilityId === dup.facilityBId ? dup.facilityAId : dup.facilityBId;
      await validateGeoFacility(dropId, 'desactive', false, `Fusion doublon (${duplicateId})`);
    }
    setState((prev) => ({
      ...prev,
      duplicateCandidates: prev.duplicateCandidates.map((d) =>
        d.id === duplicateId
          ? { ...d, resolutionStatus: action === 'merge' ? 'merged' : 'distinct' }
          : d
      ),
    }));
  };

  // Real derived values (zero hardcoded demo numbers)
  const activeClearance = useMemo<OperatorClearance>(() => {
    const myProfile = state.agents.find((a) => a.id === firebaseUser?.uid);
    if (isAdminUser || myProfile?.role === 'superviseur_national') {
      return {
        id: myProfile?.id ?? 'national',
        label: 'Superviseur National PNC (26 provinces)',
        role: 'superviseur_national',
        provinceCode: 'ALL',
        communeName: 'ALL',
        canValidateFacilities: true,
      };
    }
    const role: OperatorRole = myProfile?.role ?? 'operateur_communal';
    const provCode = myProfile?.provinceCode || 'CD10';
    const provName = DRC_26_PROVINCES.find((p) => p.pcode === provCode)?.name ?? provCode;
    return {
      id: firebaseUser?.uid ?? 'operator',
      label:
        role === 'commandement_provincial'
          ? `Commandement Provincial — ${provName} (${provCode})`
          : `Opérateur — ${myProfile?.communeName || provName}`,
      role,
      provinceCode: provCode,
      communeName: role === 'commandement_provincial' ? 'ALL' : myProfile?.communeName || 'ALL',
      canValidateFacilities: role === 'commandement_provincial',
    };
  }, [state.agents, firebaseUser, isAdminUser]);

  const commissariats = useMemo<Commissariat[]>(() => {
    return state.geoFacilities
      .filter((f) => f.category === 'commissariat_police' && f.verificationStatus === 'verifie')
      .map((f) => ({
        id: f.id,
        name: f.name,
        address: f.address,
        sector: f.communeOrSector || f.cityOrTerritory || f.provinceName,
        online: true,
      }));
  }, [state.geoFacilities]);

  const activities = useMemo<OperatorActivity[]>(() => {
    return state.auditLogs.slice(0, 6).map((log) => ({
      id: log.id,
      text: `${log.operator} — ${log.action}`,
      timeLabel: log.timestamp,
      tone: 'primary' as const,
    }));
  }, [state.auditLogs]);

  const collectedBaseFc = useMemo<number>(() => {
    return state.fines.filter((f) => f.paid).reduce((sum, f) => sum + f.amountFc, 0);
  }, [state.fines]);

  return (
    <PncContext.Provider
      value={{
        ...state,
        isAuthenticated,
        firebaseUser,
        authReady,
        authError,
        cloudSyncActive: isAuthenticated,
        isAdminUser,
        activeClearance,
        commissariats,
        activities,
        collectedBaseFc,
        signInWithGoogle,
        signOutCloud,
        logout,
        navigate,
        createReport,
        dispatchPatrolFromDashboard,
        updateReportStatus,
        qualifyAlert,
        addAlertObservation,
        publishOfficialAlert,
        removeOfficialAlert,
        createMissingPerson,
        markMissingPersonFound,
        createVehicleRecord,
        createPatrolUnit,
        updatePatrolUnitStatus,
        createComplaint,
        updateComplaintStatus,
        issueSummons,
        sendChatReply,
        createFine,
        markFinePaid,
        createMission,
        selectMission,
        advanceMissionStep,
        updateOperatorAccess,
        toggleSecuritySetting,
        ingestGeoBatch,
        validateGeoFacility,
        resolveDuplicateCandidate,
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
