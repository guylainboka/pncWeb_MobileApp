export type ScreenId =
  | 'dashboard'
  | 'reports'
  | 'alert-detail'
  | 'broadcast'
  | 'verifications'
  | 'patrols'
  | 'complaints'
  | 'messaging'
  | 'fines'
  | 'map'
  | 'interventions'
  | 'agents'
  | 'settings';

export type ReportStatusKey = 'attente' | 'encours' | 'cloturee';

export interface ObservationEntry {
  id: string;
  text: string;
  timestamp: string;
  author: string;
}

export interface AlertReport {
  id: string;
  reference: string;
  typeLabel: string;
  isSos: boolean;
  commune: string;
  location: string;
  dateTime: string;
  statusKey: ReportStatusKey;
  statusLabel: string;
  priority: 'Critique' | 'Élevée' | 'Normale';
  reporter: string;
  gps: string;
  nearestStation: string;
  description: string;
  audioDuration?: string;
  assignedUnit?: string;
  eta?: string;
  observations: ObservationEntry[];
}

export interface OfficialAlert {
  id: string;
  category: 'Sécurité' | 'Avis' | 'Info';
  title: string;
  message: string;
  publishedAt: string;
}

export interface MissingPerson {
  id: string;
  name: string;
  photoUrl: string;
  since: string;
  commune: string;
  found: boolean;
}

export interface VehicleRecord {
  plate: string;
  model: string;
  status: 'Signalé volé' | 'En règle' | 'Amende impayée';
}

export interface Commissariat {
  id: string;
  name: string;
  address: string;
  sector: string;
  online: boolean;
}

export type UnitStatus = 'dispo' | 'inter' | 'pause';

export interface PatrolUnit {
  id: string;
  callsign: string;
  leader: string;
  sector: string;
  linkedIntervention: string;
  status: UnitStatus;
}

export interface Complaint {
  id: string;
  reference: string;
  complainant: string;
  reason: string;
  status: 'instruction' | 'traitee';
}

export interface Summons {
  id: string;
  citizen: string;
  placeAndDate: string;
  status: 'Notifiée' | 'Confirmée';
}

export interface ChatMessage {
  id: string;
  sender: 'citizen' | 'operator';
  text: string;
  time: string;
}

export interface CitizenConversation {
  id: string;
  name: string;
  commune: string;
  avatarUrl: string;
  online: boolean;
  messages: ChatMessage[];
}

export interface CitizenReview {
  id: string;
  citizen: string;
  rating: number;
  comment: string;
}

export interface FineRecord {
  id: string;
  reference: string;
  plate: string;
  amountFc: number;
  statusLabel: string;
  paid: boolean;
}

export interface MapMarker {
  id: string;
  zone: 'kintambo' | 'gombe' | 'limete';
  type: 'sos' | 'incident' | 'commissariat' | 'equipe';
  priority: 'Critique' | 'Élevée' | 'Normale';
  status: 'En attente' | 'En cours' | 'Clôturé';
  period: '24h' | '7d' | '30d';
  commune: 'Gombe' | 'Kintambo' | 'Limete' | 'Masina';
  label: string;
  icon: string;
  alertRef?: string;
}

export interface Mission {
  id: string;
  reference: string;
  team: string;
  sector: string;
  stepIndex: number; // 1..8
  stepLabel: string;
  alertRef?: string;
}

export interface AgentAccount {
  id: string;
  matricule: string;
  name: string;
  stationAndRole: string;
  active: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
}

export interface OperatorActivity {
  id: string;
  text: string;
  timeLabel: string;
  tone: 'primary' | 'success' | 'warning';
}

export interface SecuritySettings {
  officialBroadcastSupervisors: boolean;
  mandatoryMfa: boolean;
  exportPdfCsv: boolean;
}
