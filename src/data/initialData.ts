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
  SecuritySettings,
  Summons,
  VehicleRecord,
} from '../types/pnc';

export const STITCH_IMAGES = {
  pncCrest: '/assets/aistudio/Emblem_of_the_Congolese_National_Police__DR_Congo_.svg_e16f7249.png',
  pncCrestClassic: '/assets/aistudio/joomla_logo_black_25cd2282.png',
  avatarAgent:
    'https://lh3.googleusercontent.com/aida/ALJJyrAXcbNp-9Q7lV_INt_HT4fBMat48-XFXUrYAXYho1eIdj2g3CxO0IKTcPQaVES8le0P_ant3HoI6b8chx4o5rcMduPoaUn7iFj1dE_qvQD8M4JJaDjhu8PflL1teECc1oT3tnfMXCYkLmfOwChD9FNvFgo08rTGlCoq-YOIo_-Qr57UqCYpRXwgNQEf5yUkwqeZDKlXP1kDz3nguA1ChRS64wwXL5Zsjk-pCZrOMGXLrd5FF28',
  missingGrace:
    'https://lh3.googleusercontent.com/aida/ALJJyrCoOoJGrfD7y2l6etFnyRAV3yIMvfYZJBwtPAU6OWAzkQyrXs56HLMqI7FC6UOxkTwgV-woI9oMspe6IEVXNR9x3AcQIGx-Vo6iz9pZwYKfHywsPxZbp_gZpDLjaD0LB1hNoAuWNthpb0EjznfEXOC-vkgspxyr8BNsvuTu2z4KDWe73CjJLreeQ6ofR2ufO3mGFxWm9HrQlLHpoZ_xFXM5sSSk3Rce8d63ed1S1cDO9Zb0AlMYFA',
  missingMartin:
    'https://lh3.googleusercontent.com/aida/ALJJyrC9U_uInAmp6Bvu52OyTLgZlpE-G7JOLYVW6gZl13ihdbphG63urMAMj6CLA610DfjEPUkykoe61EwT3u6p1EMQ39fkAE-sqf-GnPCz9_MSIBUVyhGzJz2zTyLK6FwaDauZfOjRtgCEc4amSSXvWs2iCrgHy0ivFZqYE9WLnBiucJURbAWg6OGBZnweJX_TEUgvQwb45qcDCFTPZ2o5XcD9ZQAXsPV15cUcqh-HPi41qNVWa9oaHaqJ',
  avatarGuysn:
    'https://lh3.googleusercontent.com/aida/ALJJyrAf5wSOGwWKdVnvJ7sqa-8OgM0zRPJVZ_15nIiEYcJ7Wi1AyymOaCI4yEhfarHnp1LWSZItB03hb-sbaCFXhZySVPqbtSH3oY6Q6jF7uMIX64EfR1LoLcBP2W24AoBgjG-sqADn-cpQVv2kU15s87rImw7A_8bix6hTuSBWTjenqixdr6QSMEsvK045X4BJWAE8Hy_2zgGHJbE1Y1JObjf72g7xoax1YFRpPjH8qcCUE0C7AAVh',
};

export const INITIAL_REPORTS: AlertReport[] = [
  {
    id: 'rep-891',
    reference: 'SOS-2024-000891',
    typeLabel: 'Alerte discrète SOS',
    isSos: true,
    commune: 'Gombe',
    location: 'Gombe, Av. Colonel Ebeya',
    dateTime: '24/05/2024 - 14:42',
    statusKey: 'attente',
    statusLabel: 'En attente',
    priority: 'Critique',
    reporter: 'Identité protégée (Citoyen vérifié)',
    gps: '-4.3032, 15.3084 (Précision 12m)',
    nearestStation: 'Commissariat Gombe (1,1 km)',
    description:
      'Déclenchement silencieux depuis la voie publique à proximité du rond-point Forescom. Deux individus suspects signalés à moto.',
    audioDuration: '00:18 — Chiffrée E2E',
    observations: [
      {
        id: 'obs-1',
        text: 'Alerte reçue et géolocalisée automatiquement sur le secteur Gombe Nord.',
        timestamp: '14:42',
        author: 'Système PNC',
      },
    ],
  },
  {
    id: 'rep-125',
    reference: 'PNC-2024-000125',
    typeLabel: 'Braquage / Vol',
    isSos: true,
    commune: 'Kintambo',
    location: 'Kintambo, Kinshasa',
    dateTime: '24/05/2024 - 14:30',
    statusKey: 'encours',
    statusLabel: 'Patrouille en route',
    priority: 'Critique',
    reporter: 'Citoyen : Guysin Boka',
    gps: '-4.3248, 15.2741 (Précision 8m)',
    nearestStation: 'Commissariat Kintambo (0,8 km)',
    description:
      'Signalement de vol à main armée près du magasin Kintambo. La patrouille KINTAMBO-1 a été dépêchée sur zone.',
    audioDuration: '00:24 — Chiffrée E2E',
    assignedUnit: 'KINTAMBO-1',
    eta: '6 min',
    observations: [
      {
        id: 'obs-2',
        text: 'Patrouille KINTAMBO-1 dépêchée — arrivée estimée à 6 min.',
        timestamp: '14:33',
        author: 'Cmdt. Mutombo',
      },
    ],
  },
  {
    id: 'rep-124',
    reference: 'PNC-2024-000124',
    typeLabel: 'Accident',
    isSos: false,
    commune: 'Limete',
    location: 'Limete, Boul. Lumumba',
    dateTime: '24/05/2024 - 10:15',
    statusKey: 'encours',
    statusLabel: 'Reçue',
    priority: 'Élevée',
    reporter: 'Citoyen vérifié — Limete 7e Rue',
    gps: '-4.3410, 15.3390 (Précision 15m)',
    nearestStation: 'Commissariat Limete (1,4 km)',
    description:
      'Collision entre deux véhicules utilitaires bloquant la voie centrale du Boulevard Lumumba.',
    observations: [
      {
        id: 'obs-3',
        text: 'Signalement routier reçu et transmis au poste de Limete.',
        timestamp: '10:16',
        author: 'Lt. Sarah Mukendi',
      },
    ],
  },
  {
    id: 'rep-566',
    reference: 'PL-2024-000566',
    typeLabel: 'Plainte — Escroquerie',
    isSos: false,
    commune: 'Gombe',
    location: 'Gombe, Kinshasa',
    dateTime: '18/05/2024 - 09:20',
    statusKey: 'encours',
    statusLabel: "En cours d'enquête",
    priority: 'Normale',
    reporter: 'Patrick Ilunga',
    gps: '-4.3081, 15.3125 (Précision 20m)',
    nearestStation: 'Commissariat Gombe (0,6 km)',
    description:
      'Plainte déposée pour tentative de fraude par transfert Mobile Money avec usurpation d’identité.',
    observations: [
      {
        id: 'obs-4',
        text: 'Dossier ouvert par la cellule de lutte contre la cybercriminalité.',
        timestamp: '09:45',
        author: 'Cmdt. Mutombo',
      },
    ],
  },
  {
    id: 'rep-123',
    reference: 'PNC-2024-000123',
    typeLabel: 'Activité suspecte',
    isSos: false,
    commune: 'Masina',
    location: 'Masina, Av. Équateur',
    dateTime: '23/05/2024 - 16:45',
    statusKey: 'cloturee',
    statusLabel: 'Clôturée',
    priority: 'Normale',
    reporter: 'Comité de quartier Masina',
    gps: '-4.3852, 15.3941 (Précision 18m)',
    nearestStation: 'Commissariat Masina (1,9 km)',
    description:
      'Contrôle préventif effectué par la patrouille locale suite à un rassemblement nocturne signalé.',
    observations: [
      {
        id: 'obs-5',
        text: 'Zone sécurisée sans incident majeur. Dossier clôturé.',
        timestamp: '17:20',
        author: 'Lt. Sarah Mukendi',
      },
    ],
  },
];

export const INITIAL_OFFICIAL_ALERTS: OfficialAlert[] = [
  {
    id: 'off-1',
    category: 'Sécurité',
    title: 'Alerte Kuluna',
    message: 'Activité suspecte signalée à Masina',
    publishedAt: "Aujourd'hui, 13:10",
  },
  {
    id: 'off-2',
    category: 'Avis',
    title: 'Avis de recherche',
    message: 'Recherchons ce véhicule Toyota Corolla KAA 1254 CD',
    publishedAt: "Aujourd'hui, 11:45",
  },
  {
    id: 'off-3',
    category: 'Sécurité',
    title: "Enlèvement d'enfant",
    message: 'Petite fille de 8 ans disparue à Limete',
    publishedAt: 'Hier, 18:20',
  },
  {
    id: 'off-4',
    category: 'Info',
    title: 'Route coupée',
    message: "Accident grave sur l'avenue By-Pass",
    publishedAt: 'Hier, 15:05',
  },
];

export const INITIAL_MISSING_PERSONS: MissingPerson[] = [
  {
    id: 'miss-1',
    name: 'Grâce Kalamba',
    photoUrl: STITCH_IMAGES.missingGrace,
    since: '20/05/2024',
    commune: 'Limete, Kinshasa',
    found: false,
  },
  {
    id: 'miss-2',
    name: 'Martin Tshombo',
    photoUrl: STITCH_IMAGES.missingMartin,
    since: '18/05/2024',
    commune: 'Masina, Kinshasa',
    found: false,
  },
];

export const INITIAL_VEHICLES: VehicleRecord[] = [
  { plate: 'KAA 1254 CD', model: 'Toyota Corolla', status: 'Signalé volé' },
  { plate: 'ABC 123 CD', model: 'Honda CR-V', status: 'En règle' },
  { plate: 'KN 4820 BB', model: 'Toyota Hiace', status: 'Amende impayée' },
];

export const INITIAL_COMMISSARIATS: Commissariat[] = [
  {
    id: 'com-kintambo',
    name: 'Commissariat Kintambo',
    address: 'Avenue de la Libération',
    sector: 'Kintambo',
    online: true,
  },
  {
    id: 'com-limete',
    name: 'Commissariat Limete',
    address: 'Boulevard Lumumba',
    sector: 'Limete',
    online: true,
  },
  {
    id: 'com-gombe',
    name: 'Commissariat Gombe',
    address: 'Avenue Colonel Ebeya',
    sector: 'Gombe',
    online: true,
  },
  {
    id: 'com-masina',
    name: 'Commissariat Masina',
    address: "Avenue de l'Équateur",
    sector: 'Masina',
    online: true,
  },
];

export const INITIAL_PATROL_UNITS: PatrolUnit[] = [
  {
    id: 'unit-kintambo-1',
    callsign: 'KINTAMBO-1',
    leader: 'Lt. Kabongo',
    sector: 'Kintambo',
    linkedIntervention: 'PNC-2024-000125',
    status: 'inter',
  },
  {
    id: 'unit-alpha-2',
    callsign: 'ALPHA-2',
    leader: 'Sgt. Ilunga',
    sector: 'Gombe',
    linkedIntervention: '—',
    status: 'dispo',
  },
  {
    id: 'unit-limete-1',
    callsign: 'LIMETE-1',
    leader: 'Cpt. Mbuyi',
    sector: 'Limete',
    linkedIntervention: '—',
    status: 'dispo',
  },
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'cmp-412',
    reference: 'PL-2024-0412',
    complainant: 'Chantal Mbuyi',
    reason: 'Vol à main armée — Kintambo',
    status: 'instruction',
  },
  {
    id: 'cmp-409',
    reference: 'PL-2024-0409',
    complainant: 'Patrick Ilunga',
    reason: 'Escroquerie Mobile Money — Limete',
    status: 'instruction',
  },
  {
    id: 'cmp-404',
    reference: 'PL-2024-0404',
    complainant: 'Nadine Kabongo',
    reason: 'Dégradation de bien — Gombe',
    status: 'instruction',
  },
  {
    id: 'cmp-398',
    reference: 'PL-2024-0398',
    complainant: 'Jean-Luc Tshisekedi',
    reason: 'Perte de passeport — Ngaliema',
    status: 'traitee',
  },
];

export const INITIAL_SUMMONSES: Summons[] = [
  {
    id: 'sum-1',
    citizen: 'Guysn Kalombo',
    placeAndDate: 'Kintambo — 27/05 à 10h00',
    status: 'Notifiée',
  },
  {
    id: 'sum-2',
    citizen: 'Chantal Mbuyi',
    placeAndDate: 'Gombe — 28/05 à 14h00',
    status: 'Confirmée',
  },
];

export const INITIAL_CONVERSATIONS: CitizenConversation[] = [
  {
    id: 'conv-guysn',
    name: 'Guysn Kalombo',
    commune: 'Commune de Kintambo',
    avatarUrl: STITCH_IMAGES.avatarGuysn,
    online: true,
    messages: [
      {
        id: 'msg-1',
        sender: 'citizen',
        text: "Bonjour, j'ai signalé un véhicule suspect avenue de la Libération. Une équipe est-elle en route ?",
        time: '14:32',
      },
      {
        id: 'msg-2',
        sender: 'operator',
        text: 'Bonjour Guysn. La patrouille Bravo-02 du commissariat de Kintambo est à 4 minutes de votre position.',
        time: '14:34 — Vous',
      },
    ],
  },
  {
    id: 'conv-benedicte',
    name: 'Bénédicte Lumbu',
    commune: 'Commune de la Gombe',
    avatarUrl: STITCH_IMAGES.missingGrace,
    online: true,
    messages: [
      {
        id: 'msg-3',
        sender: 'citizen',
        text: 'Merci pour le suivi rapide de mon dossier PL-2024-0404.',
        time: '12:18',
      },
    ],
  },
];

export const INITIAL_REVIEWS: CitizenReview[] = [
  {
    id: 'rev-1',
    citizen: 'Guysn Kalombo',
    rating: 5,
    comment: 'Intervention très rapide de la patrouille à Kintambo après mon signalement.',
  },
  {
    id: 'rev-2',
    citizen: 'Bénédicte Lumbu',
    rating: 4,
    comment: "Dépôt de plainte simple et suivi clair depuis l'application mobile.",
  },
  {
    id: 'rev-3',
    citizen: 'Serge Mwamba',
    rating: 3,
    comment: 'Bonne réactivité au chat, mais attente un peu longue au commissariat de Limete.',
  },
];

export const INITIAL_FINES: FineRecord[] = [
  {
    id: 'fin-8821',
    reference: 'AM-2024-8821',
    plate: 'KN 4821 AB',
    amountFc: 50000,
    statusLabel: 'À payer',
    paid: false,
  },
  {
    id: 'fin-8814',
    reference: 'AM-2024-8814',
    plate: 'KAA 1254 CD',
    amountFc: 120000,
    statusLabel: 'Payée (M-Pesa)',
    paid: true,
  },
  {
    id: 'fin-8807',
    reference: 'AM-2024-8807',
    plate: 'KN 9034 GH',
    amountFc: 35000,
    statusLabel: 'Payée (Airtel)',
    paid: true,
  },
];

export const INITIAL_MAP_MARKERS: MapMarker[] = [
  {
    id: 'm-1',
    zone: 'kintambo',
    type: 'incident',
    priority: 'Élevée',
    status: 'En cours',
    period: '24h',
    commune: 'Kintambo',
    label: 'Braquage — Kintambo',
    icon: 'report',
    alertRef: 'PNC-2024-000125',
  },
  {
    id: 'm-2',
    zone: 'kintambo',
    type: 'commissariat',
    priority: 'Normale',
    status: 'En cours',
    period: '30d',
    commune: 'Kintambo',
    label: 'Poste Kintambo',
    icon: 'local_police',
  },
  {
    id: 'm-3',
    zone: 'gombe',
    type: 'sos',
    priority: 'Critique',
    status: 'En attente',
    period: '24h',
    commune: 'Gombe',
    label: 'SOS-2024-000891',
    icon: 'sos',
    alertRef: 'SOS-2024-000891',
  },
  {
    id: 'm-4',
    zone: 'gombe',
    type: 'equipe',
    priority: 'Normale',
    status: 'En cours',
    period: '24h',
    commune: 'Gombe',
    label: 'Équipe Alpha-01',
    icon: 'directions_car',
  },
  {
    id: 'm-5',
    zone: 'limete',
    type: 'incident',
    priority: 'Élevée',
    status: 'En cours',
    period: '24h',
    commune: 'Limete',
    label: 'Accident — Bd. Lumumba',
    icon: 'car_crash',
    alertRef: 'PNC-2024-000124',
  },
  {
    id: 'm-6',
    zone: 'limete',
    type: 'commissariat',
    priority: 'Normale',
    status: 'En cours',
    period: '30d',
    commune: 'Limete',
    label: 'Poste Limete',
    icon: 'local_police',
  },
];

export const LIFECYCLE_STEPS = [
  '1. Nouvelle',
  '2. Vérifiée',
  '3. Affectée',
  '4. Acceptée',
  '5. Départ',
  '6. En cours',
  '7. Rapport',
  '8. Clôture',
];

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'mis-094',
    reference: 'INT-2024-094',
    team: 'Unité Alpha-01',
    sector: 'Gombe — Av. Ebeya',
    stepIndex: 5,
    stepLabel: 'Départ vers le lieu',
    alertRef: 'SOS-2024-000891',
  },
  {
    id: 'mis-093',
    reference: 'INT-2024-093',
    team: 'Patrouille Bravo-02',
    sector: 'Kintambo — Libération',
    stepIndex: 6,
    stepLabel: 'Intervention en cours',
    alertRef: 'PNC-2024-000125',
  },
  {
    id: 'mis-091',
    reference: 'INT-2024-091',
    team: 'Brigade Delta-04',
    sector: 'Limete — Bd. Lumumba',
    stepIndex: 8,
    stepLabel: 'Clôturée',
    alertRef: 'PNC-2024-000124',
  },
];

export const INITIAL_AGENTS: AgentAccount[] = [
  {
    id: 'ag-1042',
    matricule: 'PNC-1042',
    name: 'Cmdt. Jean Mutombo',
    stationAndRole: 'Gombe — Superviseur',
    active: true,
  },
  {
    id: 'ag-1188',
    matricule: 'PNC-1188',
    name: 'Lt. Sarah Mukendi',
    stationAndRole: 'Kintambo — Opérateur',
    active: true,
  },
  {
    id: 'ag-1204',
    matricule: 'PNC-1204',
    name: 'Sgt. Thierry Kabila',
    stationAndRole: "Limete — Chef d'équipe",
    active: true,
  },
  {
    id: 'ag-1095',
    matricule: 'PNC-1095',
    name: 'Adj. Paulin Nzuzi',
    stationAndRole: 'Masina — Patrouilleur',
    active: false,
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: '14:43:12',
    operator: 'Cmdt. Mutombo',
    action: 'Affectation Unité Alpha-01 sur SOS-2024-000891',
  },
  {
    id: 'aud-2',
    timestamp: '14:15:04',
    operator: 'Lt. Sarah Mukendi',
    action: 'Publication alerte officielle « Avis de recherche »',
  },
  {
    id: 'aud-3',
    timestamp: '13:50:29',
    operator: 'Cmdt. Mutombo',
    action: 'Connexion MFA validée (IP 197.242.11.4)',
  },
];

export const INITIAL_ACTIVITIES: OperatorActivity[] = [
  {
    id: 'act-1',
    text: 'Cmdt. Mutombo a assigné Alpha-01 à SOS-2024-000891',
    timeLabel: 'Il y a 2 min',
    tone: 'primary',
  },
  {
    id: 'act-2',
    text: 'Lt. Mukendi a clôturé le dossier PNC-2024-000118',
    timeLabel: 'Il y a 14 min',
    tone: 'success',
  },
  {
    id: 'act-3',
    text: 'Sgt. Kabila a publié un avis de recherche véhicule',
    timeLabel: 'Il y a 29 min',
    tone: 'warning',
  },
];

export const INITIAL_SECURITY_SETTINGS: SecuritySettings = {
  officialBroadcastSupervisors: true,
  mandatoryMfa: true,
  exportPdfCsv: true,
};
