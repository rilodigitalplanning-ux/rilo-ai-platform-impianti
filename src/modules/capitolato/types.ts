export type Language = 'pt-BR' | 'en' | 'it';

export interface CapitolatoUser {
  id: string;
  email: string;
  role: string;
  /** L'utente master vede e gestisce i capitolati di tutti; gli altri solo i propri */
  isMaster?: boolean;
}

export interface ModuleTheme {
  primary: string;
  dark: string;
  accent: string;
  accentHover: string;
}

export interface ModuleOption {
  id: string;
  shortLabel: string;
  label: string;
}

/** Disciplina della libreria: Elettrico o Meccanico */
export type Disciplina = 'ELE' | 'MEC';

export interface MaterialCategory {
  id: string;
  name: string;
  icon: string;
  color?: string;
  sort_order?: number;
  disciplina?: Disciplina;
}

export interface CapitolatoMetadata {
  project_title: string;
  project_description: string;
  project_address: string;
  document_title: string;
  client: string;
  revisione: string;
  data: string;
  disciplina: string;
  eseguito: string;
  verificato: string;
  approvato: string;
}

export type ComposerItemType = 'element' | 'chapter';

export interface ComposerItem {
  id: string;
  type: ComposerItemType;
  title: string;
  metadata?: unknown;
  elementId?: string;
  children?: ComposerItem[];
}

export interface TechnicalElement {
  id: string;
  titolo: string;
  /** Disciplina della libreria (assente = Elettrico) */
  disciplina?: Disciplina;
  image?: string;
  category_id?: string;
  descrizione?: string;
  caratteristiche_dimensionali?: string;
  riferimenti_normativi?: string;
  caratteristiche_tecniche?: string;
  tipo_impiego?: string;
  modalita_installazione?: string;
  controlli_collaudi?: string;
  documentazione?: string;
  marca?: string;
  /** Codici di prezzario collegati: servono al collegamento con il CME Generator */
  codici_prezzario?: string[];
  /** Termini con cui cercare le voci compatibili nei prezzari (vedi services/prezzariLink.ts) */
  termini_ricerca?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface CapitolatoProject {
  id: string;
  userId?: string;
  title: string;
  date: string;
  issuer: string;
  description: string;
  premise: string;
  clientName?: string;
  selectedMaterials: TechnicalElement[];
  ordered_elements?: ComposerItem[];
  metadata?: CapitolatoMetadata;
  template_url?: string;
  lastSaved?: string;
}

export interface CapitolatoTranslation {
  header: {
    lightMode: string;
    darkMode: string;
  };
  preview: {
    saveProject: string;
  };
  management: {
    save: string;
    cancel: string;
    edit: string;
  };
  auth: {
    logout: string;
  };
  misc: {
    saveProjectShortcut: string;
    newProjectShortcut: string;
    closeModalsShortcut: string;
  };
  userManagement: {
    title: string;
    users: string;
    approve: string;
    delete: string;
    status: string;
    approved: string;
    pending: string;
    role: string;
    confirmDelete: string;
    createError: string;
    fetchError: string;
    approveError: string;
    updateError: string;
    deleteError: string;
    unknownError: string;
    userCreated: string;
    userApproved: string;
    userDeleted: string;
    changesSaved: string;
    newUser: string;
    searchPlaceholder: string;
    allRoles: string;
    createNewUser: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    passwordRequired: string;
    accessLevel: string;
    accessibleModules: string;
    cancel: string;
    creating: string;
    createUser: string;
    nameHeader: string;
    emailHeader: string;
    levelHeader: string;
    modulesHeader: string;
    statusHeader: string;
    actionsHeader: string;
    noUsersFound: string;
    adjustFilters: string;
    dbColumns: string;
    masterAdminDeleteError: string;
    adminRole: string;
    userRole: string;
    cableFillPro: string;
    capitolatoPro: string;
    cabineMT: string;
    management: string;
  };
  capitolato: {
    moduleTitle: string;
    back: string;
    newCapitolato: string;
    docSettings: string;
    projectTitle: string;
    docDate: string;
    issuer: string;
    premise: string;
    selectCategories: string;
    totalItems: string;
    estimatedPages: string;
    generatePreview: string;
    exportWord: string;
    materialsLibrary: string;
    existingProjects: string;
    noProjects: string;
    productCode: string;
    technicalSpecs: string;
    description: string;
    relatedDocs: string;
    personalize: string;
    technicalSheet: string;
    projectTitleLabel: string;
    clientName: string;
    clientNamePlaceholder: string;
    docDateLabel: string;
    issuerLabel: string;
    issuerPlaceholder: string;
    premiseLabel: string;
    premisePlaceholder: string;
    selectItemsByDiscipline: string;
    searchItems: string;
    selectedItems: string;
    code: string;
    itemDescription: string;
    referenceBrand: string;
    pages: string;
    searchMaterials: string;
    items: string;
    revision: string;
    date: string;
    discipline: string;
    executed: string;
    verified: string;
    approved: string;
    categories: {
      power: string;
      lighting: string;
      fire: string;
      data: string;
      trays: string;
      solar: string;
      cctv: string;
      custom: string;
    };
    projectDeleted: string;
    deleteError: string;
    saveError: string;
    projectSaved: string;
    noRecentProjects: string;
    noElements: string;
    noTemplate: string;
    imageNotAvailable: string;
    referenceBrandLabel: string;
    approvedEquivalent: string;
    principal: string;
    dashboard: string;
    projects: string;
    elementsLibrary: string;
    userManagementNav: string;
    savedProjects: string;
    recentProjects: string;
    viewAll: string;
    technicalElementsLibrary: string;
    editElement: string;
    newElement: string;
    preview: string;
    exportToWord: string;
    exporting: string;
    saving: string;
    blueprintPreview: string;
    createNewCapitolato: string;
    startNewDocument: string;
    searchElements: string;
    all: string;
    elementsCount: string;
    element_singular: string;
    element_plural: string;
    noElementsMatchFilters: string;
    noElementsYet: string;
    img: string;
    title: string;
    category: string;
    brand: string;
    updated: string;
    actions: string;
    edit: string;
    duplicate: string;
    delete: string;
    deleteElementTitle: string;
    deleteElementMessage: string;
    duplicateError: string;
    elementDuplicated: string;
    deleteErrorElement: string;
    elementDeleted: string;
    technicalDescription: string;
    dimensionalCharacteristics: string;
    normativeReferences: string;
    technicalCharacteristics: string;
    typeOfUse: string;
    controlsAndTests: string;
    titleRequired: string;
    elementSaved: string;
    hidePreview: string;
    showPreview: string;
    generalInformation: string;
    examplePlaceholder: string;
    selectedCategory: string;
    imageReference: string;
    upload: string;
    uploading: string;
    chooseFile: string;
    removeImage: string;
    docxStructurePreview: string;
    elementTitlePlaceholder: string;
    graphicReference: string;
    noImage: string;
    referenceBrandFooter: string;
    projectMetadata: string;
    docxTemplate: string;
    projectInfo: string;
    docDetails: string;
    approvalsAndSignatures: string;
    executedBy: string;
    verifiedBy: string;
    approvedBy: string;
    importantNote: string;
    templateKeysInfo: string;
  };
}
