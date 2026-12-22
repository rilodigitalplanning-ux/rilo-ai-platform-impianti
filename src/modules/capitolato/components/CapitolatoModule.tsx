import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { motion, AnimatePresence } from 'motion/react';
import { saveAs } from 'file-saver';
import {
  Plus,
  Save,
  FileText,
  Download,
  Search,
  ChevronRight,
  Zap,
  Sun,
  Flame,
  Network,
  Layers,
  SunMedium,
  Camera,
  Users,
  LayoutDashboard,
  FolderOpen,
  ArrowLeft,
  CheckCircle2,
  FileDown,
  ChevronLeft,
  Check,
  Moon,
  Keyboard,
  LogOut,
  Upload,
  Library,
  Calculator,
  FilePlus,
  ChevronUp,
  ChevronDown,
  X,
  Trash2,
} from 'lucide-react';
import {
  CapitolatoMetadata,
  CapitolatoProject,
  CapitolatoUser,
  ComposerItem,
  Language,
  ModuleTheme,
  TechnicalElement,
} from '../types';
import { MATERIAL_CATEGORIES, CATEGORY_DOT } from '../constants';
import { MaterialCategory, Disciplina } from '../types';
import {
  CapitolatoProvider,
  useCapitolato,
} from '../context/CapitolatoContext';
import { ElementLibraryView } from './ElementLibraryView';
import { TechnicalElementForm } from './TechnicalElementForm';
import { CapitolatoMetadataForm } from './CapitolatoMetadataForm';
import { DocxPreview } from './DocxPreview';
import { CmeImportView } from './CmeImportView';
import { Logo } from '../../../components/Logo';
import { buildStyledDocx } from '../services/wordStyled';
import { vociDelComputo, elementiCollegati, type LinkElemento } from '../services/computoMatch';
import { loadProject as loadCmeProject } from '../../cme-generator/services/projectService';
import { ConfirmModal } from './ConfirmModal';
import { ShortcutsModal } from './ShortcutsModal';
import { Toast, ToastData } from './Toast';

export interface CapitolatoModuleProps {
  /** Authenticated user from the host application */
  user: CapitolatoUser;
  /** Initialized Supabase client from the host application */
  supabase: SupabaseClient;
  /** Base URL of the Python FastAPI backend (defaults to VITE_CAPITOLATO_API_URL || VITE_API_URL || 'http://localhost:8000') */
  apiUrl?: string;
  /** Initial language when uncontrolled (default: 'it') */
  initialLang?: Language;
  /** Controlled language */
  lang?: Language;
  onLangChange?: (lang: Language) => void;
  /** Initial dark mode state when uncontrolled (default: false) */
  initialDarkMode?: boolean;
  /** Controlled dark mode */
  darkMode?: boolean;
  onDarkModeChange?: (dark: boolean) => void;
  /** Optional color theme overrides */
  theme?: Partial<ModuleTheme>;
  /** Optional callback for the "Back to modules" button in the sidebar (button hidden if omitted) */
  onBack?: () => void;
  /** Optional custom logout handler; defaults to supabase.auth.signOut() */
  onLogout?: () => void | Promise<void>;
  /** Optional toast handler; if omitted, the module renders its own built-in Toast */
  showToast?: (msg: string, type: 'success' | 'error') => void;
}

function getDefaultApiUrl(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return env?.VITE_CAPITOLATO_API_URL || env?.VITE_API_URL || 'http://localhost:8000';
}

function CapitolatoShell() {
  const {
    supabase,
    user,
    lang,
    setLang,
    darkMode,
    setDarkMode,
    categories,
    catColor,
    disciplina,
    setDisciplina,
    moduleTheme,
    t,
    apiUrl,
    showToast,
    onBack,
    onLogout,
  } = useCapitolato();

  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [materials, setMaterials] = useState<TechnicalElement[]>([]);
  const [activeView, setActiveView] = useState<
    'dashboard' | 'editor' | 'projects' | 'cmeImport' | 'preview' | 'elements' | 'elementForm'
  >('dashboard');
  const [editingElement, setEditingElement] = useState<TechnicalElement | null>(null);
  const [projects, setProjects] = useState<CapitolatoProject[]>([]);
  const [selectedProject, setSelectedProject] = useState<CapitolatoProject | null>(null);
  const [selectedMaterials, setSelectedMaterials] = useState<TechnicalElement[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editorTab, setEditorTab] = useState<'elements' | 'details'>('elements');
  const [isExporting, setIsExporting] = useState(false);

  const [docTitle, setDocTitle] = useState('');
  const [docDate, setDocDate] = useState(new Date().toISOString().split('T')[0]);
  const [docIssuer, setDocIssuer] = useState(user.email);
  const [docDescription, setDocDescription] = useState('');
  const [docPremise, setDocPremise] = useState('');
  const [clientName, setClientName] = useState('');
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

  const [metadata, setMetadata] = useState<CapitolatoMetadata>({
    project_title: '',
    project_description: '',
    project_address: '',
    document_title: '',
    client: '',
    revisione: '00',
    data: new Date().toISOString().split('T')[0],
    disciplina,
    eseguito: '',
    verificato: '',
    approvato: '',
  });

  const [documentStructure, setDocumentStructure] = useState<ComposerItem[]>([]);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);

  const fetchMaterials = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .schema('capitolato').from('technical_elements')
        .select('*')
        .eq('disciplina', disciplina)
        .order('updated_at', { ascending: false });

      if (!error && data) {
        setMaterials(data as TechnicalElement[]);
      }
    } catch (err) {
      console.error('Error fetching technical elements:', err);
    }
  }, [supabase, disciplina]);

  const fetchProjects = useCallback(async () => {
    const query = supabase.schema('capitolato').from('CapitolatoProject').select('*');
    const { data, error } = await (user.isMaster ? query : query.eq('userId', user.id)).order('lastSaved', { ascending: false });

    if (!error && data) {
      const mapped = data.map((p: any) => ({
        ...p,
        selectedMaterials:
          typeof p.selectedMaterials === 'string'
            ? JSON.parse(p.selectedMaterials)
            : p.selectedMaterials || [],
        metadata: typeof p.metadata === 'string' ? JSON.parse(p.metadata) : p.metadata || null,
        ordered_elements:
          typeof p.ordered_elements === 'string'
            ? JSON.parse(p.ordered_elements)
            : p.ordered_elements || [],
      }));
      setProjects(mapped);
    } else if (error) {
      console.warn('CapitolatoProject table error or missing:', error.message);
    }
  }, [supabase, user.id, user.isMaster]);

  useEffect(() => {
    fetchProjects();
    fetchMaterials();
  }, [fetchProjects, fetchMaterials]);

  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;
    try {
      const del = supabase.schema('capitolato').from('CapitolatoProject').delete().eq('id', projectToDelete);
      const { error } = await (user.isMaster ? del : del.eq('userId', user.id));
      if (error) throw error;

      setProjects((prev) => prev.filter((p) => p.id !== projectToDelete));
      showToast(t.capitolato.projectDeleted, 'success');
    } catch (err) {
      console.error('Error deleting project:', err);
      showToast(t.capitolato.deleteError, 'error');
    } finally {
      setProjectToDelete(null);
    }
  };

  const loadTemplateFromUrl = async (url: string) => {
    try {
      const resp = await fetch(url);
      const blob = await resp.blob();
      const filename = url.split('/').pop()?.split('_').slice(1).join('_') || 'template.docx';
      const file = new File([blob], filename, {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      setTemplateFile(file);
    } catch (err) {
      console.error('Error loading template from URL:', err);
    }
  };

  const openProjectInEditor = (p: CapitolatoProject) => {
    setSelectedProject(p);
    setDocTitle(p.title);
    setDocDate(p.date);
    setDocIssuer(p.issuer);
    setDocDescription(p.description);
    setDocPremise(p.premise);
    setClientName(p.clientName || '');
    setSelectedMaterials(p.selectedMaterials || []);
    setDocumentStructure(p.ordered_elements || []);
    if (p.metadata) {
      setMetadata(p.metadata);
      // il progetto si apre con la biblioteca della sua disciplina
      setDisciplina(String(p.metadata.disciplina).toUpperCase().startsWith('M') ? 'MEC' : 'ELE');
    }
    if (p.template_url) {
      loadTemplateFromUrl(p.template_url);
    } else {
      setTemplateFile(null);
    }
    setActiveView('editor');
  };

  const handleNewProject = useCallback(() => {
    setSelectedProject(null);
    setDocTitle('');
    setDocDate(new Date().toISOString().split('T')[0]);
    setDocIssuer(user.email);
    setDocDescription('');
    setDocPremise('');
    setClientName('');
    setSelectedMaterials([]);
    setDocumentStructure([]);
    setMetadata({
      project_title: '',
      project_description: '',
      project_address: '',
      document_title: 'Capitolato Tecnico Prestazionale',
      client: '',
      revisione: '00',
      data: new Date().toISOString().split('T')[0],
      disciplina,
      eseguito: user.email.split('@')[0].toUpperCase(),
      verificato: '',
      approvato: '',
    });
    setTemplateFile(null);
    setActiveView('editor');
  }, [user.email]);

  // Nuovo capitolato dal computo del CME Generator: seleziona gli elementi della libreria
  // i cui codici di prezzario compaiono nel computo.
  const importFromCme = async (cme: { id: string; name: string }) => {
    try {
      const full = await loadCmeProject(cme.id);
      const voci = vociDelComputo(full.state.resultados);
      // il filtro .in() distingue maiuscole/minuscole e i prezzari usano codici come "025070k":
      // si cercano le varianti maiuscola e minuscola, il confronto vero è in elementiCollegati
      const list = [...new Set(voci.flatMap((v) => [v.codice, v.codice.toLowerCase()]))];
      const links: LinkElemento[] = [];
      for (let i = 0; i < list.length; i += 150) {
        const { data, error } = await supabase
          .schema('capitolato')
          .from('element_voci')
          .select('element_id, prezzario_id, prezzario_nome, codice')
          .in('codice', list.slice(i, i + 150))
          .neq('stato', 'rifiutata');
        if (error) throw error;
        links.push(...(data ?? []));
      }
      const { elementIds, senzaElemento: missing } = elementiCollegati(voci, links);
      const matched = materials.filter((m) => elementIds.has(m.id));

      handleNewProject();
      setDocTitle(cme.name);
      setMetadata((prev) => ({ ...prev, project_title: cme.name }));
      setSelectedMaterials(matched);
      setDocumentStructure(matched.map((m) => ({ id: m.id, type: 'element' as const, title: m.titolo, elementId: m.id })));
      showToast(
        matched.length > 0
          ? `${matched.length} elementi selezionati dal computo (${missing} voci del computo senza elemento in libreria).`
          : 'Nessun elemento della libreria è collegato ai codici di questo computo.',
        matched.length > 0 ? 'success' : 'error',
      );
    } catch (err: any) {
      showToast('Importazione non riuscita: ' + (err?.message || 'errore imprevisto'), 'error');
    }
  };

  const handleSaveProject = useCallback(async () => {
    if (!docTitle.trim() && !metadata.project_title.trim()) {
      setEditorTab('details');
      showToast('Inserisci un titolo per il progetto', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const projectId = selectedProject?.id || crypto.randomUUID();
      let templateUrl = selectedProject?.template_url || '';

      if (templateFile && (!selectedProject || templateFile.name !== (selectedProject as any).template_name)) {
        const fileExt = templateFile.name.split('.').pop();
        const filePath = `${user.id}/${projectId}_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('capitolato-templates')
          .upload(filePath, templateFile, { upsert: true });

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from('capitolato-templates').getPublicUrl(filePath);

        templateUrl = publicUrl;
      }

      const projectData = {
        id: projectId,
        // un progetto resta del suo autore anche quando lo salva il master
        userId: selectedProject?.userId ?? user.id,
        title: metadata.project_title || docTitle,
        date: metadata.data || docDate,
        issuer: metadata.eseguito || docIssuer,
        description: metadata.project_description || docDescription,
        premise: docPremise,
        clientName: metadata.client || clientName,
        selectedMaterials: JSON.stringify(selectedMaterials),
        metadata: JSON.stringify(metadata),
        ordered_elements: JSON.stringify(documentStructure),
        template_url: templateUrl,
        lastSaved: new Date().toISOString(),
      };

      const { error } = await supabase.schema('capitolato').from('CapitolatoProject').upsert(projectData, { onConflict: 'id' });
      if (error) throw error;

      const savedProject: CapitolatoProject = {
        ...projectData,
        selectedMaterials,
        metadata,
        ordered_elements: documentStructure,
      };

      setSelectedProject(savedProject);
      showToast(t.capitolato.projectSaved, 'success');
      await fetchProjects();
    } catch (err: any) {
      console.error('Error saving project:', err);
      showToast('Errore nel salvataggio: ' + (err.message || 'Sconosciuto'), 'error');
    } finally {
      setIsSaving(false);
    }
  }, [
    clientName,
    docDate,
    docDescription,
    docIssuer,
    docPremise,
    docTitle,
    documentStructure,
    fetchProjects,
    metadata,
    selectedMaterials,
    selectedProject,
    showToast,
    supabase,
    t.capitolato.projectSaved,
    templateFile,
    user.id,
  ]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && activeView === 'editor') {
        e.preventDefault();
        handleSaveProject();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewProject();
      } else if (e.key === 'Escape') {
        setIsShortcutsModalOpen(false);
        setProjectToDelete(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView, handleNewProject, handleSaveProject]);

  const generateDocxBlob = useCallback(async (): Promise<Blob | null> => {
    if (!templateFile) return null;

    const voci_capitolato = documentStructure.map((item) => {
      if (item.type === 'chapter') {
        return {
          includi: true,
          titolo: item.title,
        };
      }
      const mat = materials.find((m) => m.id === item.elementId);
      let parsedCarat = [{ nome: 'Dettaglio', valore: mat?.caratteristiche_tecniche || '-' }];
      try {
        if (mat?.caratteristiche_tecniche && mat.caratteristiche_tecniche.trim().startsWith('[')) {
          parsedCarat = JSON.parse(mat.caratteristiche_tecniche);
        }
      } catch {
        // Keep string fallback when caratteristiche_tecniche is plain text
      }

      return {
        includi: true,
        titolo: mat?.titolo || item.title || 'Senza Titolo',
        riferimento_normativo: mat?.riferimenti_normativi || '',
        descrizione: mat?.descrizione || '',
        caratteristiche_tecniche: parsedCarat,
        caratteristiche_dimensionali: mat?.caratteristiche_dimensionali || '',
        tipo_impiego: mat?.tipo_impiego || '',
        documentazione: mat?.documentazione || '',
        image: mat?.image || '',
        modalita_installazione: mat?.modalita_installazione || '',
        controlli_collaudi: mat?.controlli_collaudi || '',
        marche_riferimento: mat?.marca || 'o SIMILE',
      };
    });

    const injectionData = {
      nome_progetto: metadata.project_title || docTitle,
      cliente: metadata.client || clientName,
      codice_progetto: metadata.project_address || 'Cód',
      revisione: metadata.revisione || '00',
      data_revisione: metadata.data || docDate,
      sottotitolo_1: metadata.project_description || '',
      sottotitolo_2: docTitle,
      titolo_documento: metadata.document_title || 'Capitolato Tecnico',
      disciplina: metadata.disciplina || disciplina,
      eseguito: metadata.eseguito || docIssuer,
      verificato: metadata.verificato || '',
      approvato: metadata.approvato || '',
      data_generazione: new Date().toLocaleString(),
      voci_capitolato,
    };

    const formData = new FormData();
    formData.append('template', templateFile);
    formData.append('dati', JSON.stringify(injectionData));

    const response = await fetch(`${apiUrl.replace(/\/+$/, '')}/api/generate`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`API Error: ${response.status} - ${errBody}`);
    }

    return await response.blob();
  }, [clientName, docDate, docIssuer, docTitle, documentStructure, materials, metadata, templateFile, apiUrl]);

  const handleGeneratePreview = useCallback(async () => {
    if (!templateFile) return;
    setIsGeneratingPreview(true);
    try {
      const blob = await generateDocxBlob();
      setPreviewBlob(blob);
    } catch (err) {
      console.error('Error generating preview:', err);
    } finally {
      setIsGeneratingPreview(false);
    }
  }, [generateDocxBlob, templateFile]);

  useEffect(() => {
    if (activeView === 'preview') {
      handleGeneratePreview();
    }
  }, [activeView, handleGeneratePreview]);

  const handleExportStyled = async () => {
    if (documentStructure.length === 0) {
      showToast('Seleziona almeno un elemento prima di esportare.', 'error');
      return;
    }
    setIsExporting(true);
    try {
      const blob = await buildStyledDocx(documentStructure, materials, categories);
      saveAs(blob, `Capitolato_per_incolla_${metadata.project_title || 'Senza_Titolo'}.docx`);
      showToast('Documento con gli stili Rilo generato: copia e incolla nel tuo template.', 'success');
    } catch (err: any) {
      console.error('Error exporting styled DOCX:', err);
      showToast('Errore durante la generazione: ' + (err.message || 'Errore imprevisto'), 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const moveItem = (index: number, delta: -1 | 1) =>
    setDocumentStructure((prev) => {
      const next = [...prev];
      const j = index + delta;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });

  const removeItem = (elementId: string) => {
    setSelectedMaterials((prev) => prev.filter((m) => m.id !== elementId));
    setDocumentStructure((prev) => prev.filter((i) => i.elementId !== elementId));
  };

  const toggleMaterial = (element: TechnicalElement) => {
    setSelectedMaterials((prev) => {
      const exists = prev.some((m) => m.id === element.id);
      const newSelected = exists ? prev.filter((m) => m.id !== element.id) : [...prev, element];

      setDocumentStructure(
        newSelected.map((m) => ({
          id: m.id,
          type: 'element',
          title: m.titolo,
          elementId: m.id,
        })),
      );

      return newSelected;
    });
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Zap':
        return <Zap size={20} />;
      case 'Sun':
        return <Sun size={20} />;
      case 'Flame':
        return <Flame size={20} />;
      case 'Network':
        return <Network size={20} />;
      case 'Layers':
        return <Layers size={20} />;
      case 'SunMedium':
        return <SunMedium size={20} />;
      case 'Camera':
        return <Camera size={20} />;
      default:
        return <Plus size={20} />;
    }
  };

  const filteredMaterials = (materials || []).filter((m) => {
    const title = m.titolo || '';
    const brand = m.marca || '';
    const matchesSearch =
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || m.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const NAV = [
    { id: 'dashboard', icon: LayoutDashboard, label: t.capitolato.dashboard, views: ['dashboard', 'cmeImport'], onClick: () => setActiveView('dashboard') },
    { id: 'projects', icon: FolderOpen, label: t.capitolato.projects, views: ['projects', 'editor', 'preview'], onClick: () => setActiveView('projects') },
    { id: 'elements', icon: Library, label: t.capitolato.elementsLibrary, views: ['elements', 'elementForm'], onClick: () => { setEditingElement(null); setActiveView('elements'); } },
  ] as { id: string; icon: typeof Library; label: string; views: string[]; onClick: () => void }[];

  const viewTitle =
    activeView === 'dashboard' ? t.capitolato.dashboard
    : activeView === 'editor' ? (docTitle || metadata.project_title || t.capitolato.newCapitolato)
    : activeView === 'cmeImport' ? 'Importa dal CME Generator'
    : activeView === 'projects' ? t.capitolato.existingProjects
    : activeView === 'elements' ? t.capitolato.technicalElementsLibrary
    : activeView === 'elementForm' ? (editingElement ? t.capitolato.editElement : t.capitolato.newElement)
    : t.capitolato.preview;

  return (
    <div className={`${darkMode ? 'dark' : ''} flex h-screen bg-[#f0f0f0] dark:bg-[#0a0a0a] text-[#141414] dark:text-white overflow-hidden`}>
      <aside className="w-60 shrink-0 flex flex-col bg-white dark:bg-[#111111] border-r border-black/10 dark:border-white/10">
        <div className="h-14 px-5 flex items-center gap-3 border-b border-black/10 dark:border-white/10">
          <Logo className="h-4 w-auto" riColor={darkMode ? '#ffffff' : '#141414'} />
          <span className="h-4 w-px bg-black/10 dark:bg-white/15" />
          <span className="text-[13px] font-medium truncate">Capitolato</span>
        </div>

        <div className="px-3 pt-3">
          <div
            role="group"
            aria-label="Disciplina"
            title={['editor', 'preview', 'elementForm'].includes(activeView) ? 'Chiudi il documento per cambiare disciplina' : 'Disciplina della libreria'}
            className="grid grid-cols-2 gap-0.5 p-0.5 rounded-lg bg-black/[0.06] dark:bg-white/10"
          >
            {([['ELE', 'Elettrico'], ['MEC', 'Meccanico']] as const).map(([id, label]) => {
              const on = disciplina === id;
              const locked = ['editor', 'preview', 'elementForm'].includes(activeView);
              return (
                <button
                  key={id}
                  type="button"
                  disabled={locked && !on}
                  aria-pressed={on}
                  onClick={() => {
                    if (!on) {
                      setDisciplina(id);
                      setMetadata((m) => ({ ...m, disciplina: id }));
                    }
                  }}
                  className={`h-7 rounded-md text-[12px] transition-colors disabled:opacity-40 ${
                    on ? 'bg-white dark:bg-[#1c1c1c] text-black dark:text-white font-medium shadow-sm' : 'text-black/55 dark:text-white/55 hover:text-black dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 overflow-y-auto">
          {onBack && (
            <button
              onClick={onBack}
              className="w-full h-9 flex items-center gap-2.5 px-3 rounded-lg text-[13px] text-black/60 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <ChevronLeft size={16} className="shrink-0" />
              {t.capitolato.back}
            </button>
          )}
          <div className="my-2 h-px bg-black/10 dark:bg-white/10" />
          {NAV.map(({ id, icon: Icon, label, views, onClick }) => {
            const on = views.includes(activeView);
            return (
              <button
                key={id}
                onClick={onClick}
                className={`w-full h-9 mb-0.5 flex items-center gap-2.5 px-3 rounded-lg text-[13px] transition-colors ${
                  on ? 'bg-black/[0.07] dark:bg-white/10 text-black dark:text-white font-medium' : 'text-black/60 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="px-3 py-3 border-t border-black/10 dark:border-white/10">
          <div className="flex items-center gap-2.5 px-1">
            <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[12px] text-white" style={{ backgroundColor: moduleTheme.accent }}>
              {(user?.email?.charAt(0) || 'U').toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] leading-tight truncate">{user?.email?.split('@')[0] || 'Utente'}</p>
              <p className="text-[11px] text-black/50 dark:text-white/50 truncate">{user?.isMaster ? 'Master' : user?.email}</p>
            </div>
            <button onClick={() => setIsShortcutsModalOpen(true)} className="p-2 rounded-lg text-black/40 dark:text-white/40 hover:bg-black/5 dark:hover:bg-white/10 hover:text-black dark:hover:text-white transition-colors" title="Scorciatoie" aria-label="Scorciatoie">
              <Keyboard size={16} />
            </button>
            <button onClick={onLogout} className="p-2 rounded-lg text-black/40 dark:text-white/40 hover:bg-black/5 dark:hover:bg-white/10 hover:text-black dark:hover:text-white transition-colors" title={t.auth.logout} aria-label={t.auth.logout}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden relative bg-[#f5f5f5] dark:bg-[#0a0a0a]">
        <header className="h-14 shrink-0 flex items-center justify-between gap-4 px-6 bg-white dark:bg-[#111111] border-b border-black/10 dark:border-white/10 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="text-[15px] font-medium truncate">{viewTitle}</h2>
            {['dashboard', 'projects', 'cmeImport', 'elements'].includes(activeView) && (
              <span
                className="shrink-0 h-5 px-2 inline-flex items-center rounded-full text-[11px] border"
                style={{ borderColor: disciplina === 'MEC' ? '#1F7AB8' : '#2B4A81', color: disciplina === 'MEC' ? '#1F7AB8' : '#2B4A81' }}
              >
                {disciplina === 'MEC' ? 'Meccanico' : 'Elettrico'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeView === 'editor' && (
              <>
                <button onClick={handleSaveProject} disabled={isSaving} className="h-8 px-3 inline-flex items-center gap-2 rounded-lg border border-black/15 dark:border-white/15 text-[13px] hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50">
                  <Save size={16} />
                  {isSaving ? t.capitolato.saving : t.preview.saveProject}
                </button>
                <button onClick={() => setActiveView('preview')} className="h-8 px-3 inline-flex items-center gap-2 rounded-lg border border-black/15 dark:border-white/15 text-[13px] hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50">
                  <FileText size={16} />
                  {t.capitolato.preview}
                </button>
                <button
                  onClick={handleExportStyled}
                  disabled={isExporting}
                  className="h-8 px-3 inline-flex items-center gap-2 rounded-lg text-[13px] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                  style={{ backgroundColor: moduleTheme.accent }}
                >
                  <FileDown size={16} />
                  {isExporting ? t.capitolato.exporting : t.capitolato.exportToWord}
                </button>
              </>
            )}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-black/50 dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              title={darkMode ? t.header.lightMode : t.header.darkMode}
              aria-label={darkMode ? t.header.lightMode : t.header.darkMode}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="max-w-6xl mx-auto p-8 space-y-8"
              >
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { key: 'new', icon: FilePlus, title: 'Crea da zero', text: 'Documento vuoto: scegli gli elementi a mano.', onClick: handleNewProject },
                    { key: 'open', icon: FolderOpen, title: 'Apri esistente', text: `${projects.length} ${projects.length === 1 ? 'capitolato salvato' : 'capitolati salvati'}.`, onClick: () => setActiveView('projects') },
                    { key: 'cme', icon: Calculator, title: 'Importa dal CME Generator', text: 'Parti da un computo salvato.', onClick: () => setActiveView('cmeImport') },
                  ].map(({ key, icon: Icon, title, text, onClick }) => (
                    <button
                      key={key}
                      onClick={onClick}
                      className="h-36 p-5 flex flex-col justify-between text-left rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] hover:border-black/25 dark:hover:border-white/25 transition-colors"
                    >
                      <Icon size={20} style={{ color: moduleTheme.accent }} />
                      <div>
                        <h3 className="text-[15px] font-medium mb-1">{title}</h3>
                        <p className="text-[13px] text-black/55 dark:text-white/55">{text}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[13px] text-black/55 dark:text-white/55">{t.capitolato.recentProjects}</h4>
                    <button onClick={() => setActiveView('projects')} className="text-[13px] hover:underline" style={{ color: moduleTheme.accent }}>
                      {t.capitolato.viewAll}
                    </button>
                  </div>
                  <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] overflow-hidden">
                    {projects.slice(0, 5).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => openProjectInEditor(p)}
                        className="w-full h-12 px-4 flex items-center gap-3 text-left border-b last:border-b-0 border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/5 transition-colors"
                      >
                        <FileText size={16} className="shrink-0 text-black/45 dark:text-white/45" />
                        <span className="flex-1 min-w-0 truncate text-[13px]">{p.title}</span>
                        <span className="text-[12px] tabular-nums text-black/45 dark:text-white/45">{p.date}</span>
                        <ChevronRight size={16} className="text-black/30 dark:text-white/30" />
                      </button>
                    ))}
                    {projects.length === 0 && (
                      <div className="py-10 text-center text-[13px] text-black/45 dark:text-white/45">{t.capitolato.noRecentProjects}</div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeView === 'editor' && (
              <motion.div
                key="editor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="h-[calc(100vh-56px)] flex flex-col"
              >
                <div className="h-10 shrink-0 px-6 flex items-end gap-1 border-b border-black/10 dark:border-white/10 bg-white dark:bg-[#111111]">
                  {([['elements', 'Elementi'], ['details', 'Dati del documento']] as const).map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setEditorTab(id)}
                      className={`h-9 px-3 text-[13px] border-b-2 transition-colors ${
                        editorTab === id ? 'border-current font-medium' : 'border-transparent text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white'
                      }`}
                      style={editorTab === id ? { color: moduleTheme.accent } : {}}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {editorTab === 'details' && (
                  <div className="flex-1 overflow-y-auto">
                    <div className="max-w-4xl mx-auto p-8 space-y-6">
                      <CapitolatoMetadataForm
                        metadata={metadata}
                        onChange={(field, val) => {
                          setMetadata((prev) => ({ ...prev, [field]: val }));
                          if (field === 'project_title') setDocTitle(val);
                        }}
                        onSave={handleSaveProject}
                        isSaving={isSaving}
                      />

                      <section className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] p-6 space-y-4">
                        <div>
                          <h3 className="text-[15px] font-medium">Modello Word</h3>
                          <p className="text-[13px] text-black/55 dark:text-white/55 mt-1">
                            Il file .docx è la base del documento: i dati vengono inseriti nei segnaposto del modello, per esempio {'{{nome_progetto}}'}.
                          </p>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-black/[0.03] dark:bg-white/5">
                          <FileText size={18} className="shrink-0 text-black/50 dark:text-white/50" />
                          <p className="flex-1 min-w-0 truncate text-[13px]">
                            {templateFile ? templateFile.name : selectedProject?.template_url ? 'Modello già salvato' : t.capitolato.noTemplate}
                          </p>
                          {!templateFile && selectedProject?.template_url && (
                            <span className="inline-flex items-center gap-1 text-[12px] text-black/50 dark:text-white/50">
                              <CheckCircle2 size={14} className="text-green-600" /> nel database
                            </span>
                          )}
                          <input
                            type="file"
                            id="doc-template-upload"
                            accept=".docx"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) setTemplateFile(file);
                            }}
                            className="hidden"
                          />
                          <label
                            htmlFor="doc-template-upload"
                            className="h-8 px-3 inline-flex items-center gap-2 rounded-lg border border-black/15 dark:border-white/15 text-[13px] cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                          >
                            <Upload size={16} />
                            Scegli file
                          </label>
                        </div>
                      </section>
                    </div>
                  </div>
                )}

                {editorTab === 'elements' && (
                  <div className="flex-1 min-h-0 flex">
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="shrink-0 px-4 py-3 flex flex-wrap items-center gap-1 border-b border-black/10 dark:border-white/10 bg-white dark:bg-[#111111]">
                        <button
                          onClick={() => setSelectedCategory(null)}
                          className={`h-7 px-2.5 rounded-md text-[13px] transition-colors ${selectedCategory === null ? 'bg-black/[0.07] dark:bg-white/10 font-medium' : 'text-black/55 dark:text-white/55 hover:bg-black/5 dark:hover:bg-white/5'}`}
                        >
                          Tutte <span className="text-black/40 dark:text-white/40 tabular-nums">{materials.length}</span>
                        </button>
                        {categories.map((cat) => {
                          const n = materials.filter((m) => m.category_id === cat.id).length;
                          return (
                            <button
                              key={cat.id}
                              onClick={() => setSelectedCategory((prev) => (prev === cat.id ? null : cat.id))}
                              className={`h-7 px-2.5 inline-flex items-center gap-1.5 rounded-md text-[13px] transition-colors ${selectedCategory === cat.id ? 'bg-black/[0.07] dark:bg-white/10 font-medium' : 'text-black/55 dark:text-white/55 hover:bg-black/5 dark:hover:bg-white/5'}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: catColor(cat.id) }} />
                              {cat.name} <span className="text-black/40 dark:text-white/40 tabular-nums">{n}</span>
                            </button>
                          );
                        })}
                        <div className="relative ml-auto">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-black/35 dark:text-white/35" size={14} />
                          <input
                            type="text"
                            placeholder="Cerca"
                            aria-label="Cerca nella libreria"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-56 h-8 pl-8 pr-3 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-[13px] outline-none focus:border-black/40 dark:focus:border-white/40"
                          />
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto bg-white dark:bg-[#0f0f0f]">
                        {filteredMaterials.map((element) => {
                          const isSelected = selectedMaterials.some((m) => m.id === element.id);
                          return (
                            <button
                              key={element.id}
                              onClick={() => toggleMaterial(element)}
                              className={`w-full h-11 px-4 flex items-center gap-3 text-left border-b border-black/10 dark:border-white/10 transition-colors ${isSelected ? 'bg-black/[0.04] dark:bg-white/[0.06]' : 'hover:bg-black/[0.03] dark:hover:bg-white/5'}`}
                            >
                              <span
                                className={`w-4 h-4 rounded shrink-0 border flex items-center justify-center text-white ${isSelected ? 'border-transparent' : 'border-black/25 dark:border-white/25'}`}
                                style={isSelected ? { backgroundColor: moduleTheme.accent } : {}}
                              >
                                {isSelected && <Check size={12} />}
                              </span>
                              <span className="flex-1 min-w-0 truncate text-[13px]">{element.titolo}</span>
                              <span className="text-[12px] text-black/45 dark:text-white/45 truncate max-w-[40%]">{element.marca || ''}</span>
                            </button>
                          );
                        })}
                        {filteredMaterials.length === 0 && (
                          <div className="py-16 text-center text-[13px] text-black/45 dark:text-white/45">{t.capitolato.noElements}</div>
                        )}
                      </div>
                    </div>

                    <aside className="w-[380px] shrink-0 flex flex-col border-l border-black/10 dark:border-white/10 bg-white dark:bg-[#111111]">
                      <div className="h-11 shrink-0 px-4 flex items-center justify-between border-b border-black/10 dark:border-white/10">
                        <h3 className="text-[13px] font-medium">Struttura del documento</h3>
                        <span className="text-[12px] text-black/45 dark:text-white/45 tabular-nums">{documentStructure.length} elementi</span>
                      </div>
                      <div className="flex-1 overflow-y-auto">
                        {documentStructure.map((item, i) => (
                          <div key={item.id} className="group h-11 px-4 flex items-center gap-3 border-b border-black/10 dark:border-white/10">
                            <span className="w-10 shrink-0 font-mono text-[12px] tabular-nums text-black/45 dark:text-white/45">3.2.{i + 1}</span>
                            <span className="flex-1 min-w-0 truncate text-[13px]">{item.title}</span>
                            <button
                              onClick={() => moveItem(i, -1)}
                              disabled={i === 0}
                              aria-label="Sposta su"
                              className="p-1 rounded text-black/35 dark:text-white/35 hover:text-black dark:hover:text-white disabled:opacity-20 transition-colors"
                            >
                              <ChevronUp size={14} />
                            </button>
                            <button
                              onClick={() => moveItem(i, 1)}
                              disabled={i === documentStructure.length - 1}
                              aria-label="Sposta giù"
                              className="p-1 rounded text-black/35 dark:text-white/35 hover:text-black dark:hover:text-white disabled:opacity-20 transition-colors"
                            >
                              <ChevronDown size={14} />
                            </button>
                            <button
                              onClick={() => item.elementId && removeItem(item.elementId)}
                              aria-label="Rimuovi"
                              className="p-1 rounded text-black/35 dark:text-white/35 hover:text-red-600 transition-colors"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                        {documentStructure.length === 0 && (
                          <div className="py-16 px-6 text-center text-[13px] text-black/45 dark:text-white/45">
                            Seleziona gli elementi dalla libreria: compariranno qui nell'ordine del documento.
                          </div>
                        )}
                      </div>
                    </aside>
                  </div>
                )}
              </motion.div>
            )}

            {activeView === 'preview' && (
              <motion.div
                key="preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="h-[calc(100vh-56px)] flex flex-col overflow-hidden"
              >
                <div className="h-11 shrink-0 px-6 flex items-center justify-between border-b border-black/10 dark:border-white/10 bg-white dark:bg-[#111111]">
                  <button
                    onClick={() => setActiveView('editor')}
                    className="flex items-center gap-2 text-[13px] text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Torna all'editor
                  </button>
                  <div className="flex items-center gap-4">
                    <span className="text-[12px] tabular-nums text-black/45 dark:text-white/45">{selectedMaterials.length} elementi selezionati</span>
                    <button
                      onClick={handleExportStyled}
                      disabled={isExporting}
                      className="h-8 px-3 inline-flex items-center gap-2 rounded-lg text-[13px] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                      style={{ backgroundColor: moduleTheme.accent }}
                    >
                      {isExporting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download size={16} />}
                      Scarica Word
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 bg-[#e6e6e6] dark:bg-[#0a0a0a]">
                  <div className="max-w-5xl mx-auto h-full">
                    {!templateFile ? (
                      <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
                        <FileText size={32} className="text-black/30 dark:text-white/30" />
                        <h3 className="text-[15px] font-medium">Modello Word non caricato</h3>
                        <p className="text-[13px] max-w-sm text-black/55 dark:text-white/55">
                          Per vedere l'anteprima reale carica un file .docx nei dati del documento: i dati del progetto vengono inseriti nel tuo modello.
                        </p>
                        <button
                          onClick={() => { setEditorTab('details'); setActiveView('editor'); }}
                          className="h-8 px-3 rounded-lg text-[13px] text-white hover:opacity-90 transition-opacity"
                          style={{ backgroundColor: moduleTheme.accent }}
                        >
                          Vai ai dati del documento
                        </button>
                      </div>
                    ) : isGeneratingPreview ? (
                      <div className="h-full flex flex-col items-center justify-center gap-3">
                        <div className="w-8 h-8 rounded-full animate-spin border-2 border-black/10 dark:border-white/10" style={{ borderTopColor: moduleTheme.accent }} />
                        <p className="text-[13px] text-black/55 dark:text-white/55">Genero l'anteprima…</p>
                      </div>
                    ) : (
                      <DocxPreview blob={previewBlob} />
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeView === 'cmeImport' && (
              <motion.div key="cmeImport" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: 'easeOut' }}>
                <CmeImportView onPick={importFromCme} onBack={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {activeView === 'projects' && (
              <motion.div
                key="projects"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="max-w-6xl mx-auto p-8 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[13px] text-black/55 dark:text-white/55 tabular-nums">
                    {projects.length} {projects.length === 1 ? 'capitolato' : 'capitolati'}
                  </p>
                  <button
                    onClick={handleNewProject}
                    className="h-8 px-3 inline-flex items-center gap-2 rounded-lg text-[13px] text-white hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: moduleTheme.accent }}
                  >
                    <Plus size={16} />
                    Nuovo capitolato
                  </button>
                </div>

                <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] overflow-hidden">
                  <div className="h-9 px-4 flex items-center gap-4 text-[12px] text-black/50 dark:text-white/50 border-b border-black/10 dark:border-white/10">
                    <span className="flex-1">Titolo</span>
                    <span className="w-48 hidden md:block">Autore</span>
                    <span className="w-24">Data</span>
                    <span className="w-20 text-right">Elementi</span>
                    <span className="w-24" />
                  </div>
                  {projects.map((p) => (
                    <div key={p.id} className="group h-12 px-4 flex items-center gap-4 border-b last:border-b-0 border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/5 transition-colors">
                      <button onClick={() => openProjectInEditor(p)} className="flex-1 min-w-0 flex items-center gap-3 text-left">
                        <FileText size={16} className="shrink-0 text-black/45 dark:text-white/45" />
                        <span className="truncate text-[13px]">{p.title}</span>
                      </button>
                      <span className="w-48 hidden md:block truncate text-[12px] text-black/55 dark:text-white/55">{p.issuer}</span>
                      <span className="w-24 text-[12px] tabular-nums text-black/55 dark:text-white/55">{p.date}</span>
                      <span className="w-20 text-right text-[12px] tabular-nums text-black/55 dark:text-white/55">{(p.selectedMaterials || []).length}</span>
                      <div className="w-24 flex items-center justify-end gap-1">
                        <button onClick={() => openProjectInEditor(p)} className="h-7 px-2.5 rounded-md border border-black/15 dark:border-white/15 text-[12px] hover:bg-black/5 dark:hover:bg-white/10 transition-colors">Apri</button>
                        <button onClick={() => setProjectToDelete(p.id)} aria-label="Elimina capitolato" title="Elimina capitolato" className="p-1.5 rounded-md text-black/35 dark:text-white/35 hover:text-red-600 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <div className="py-14 text-center text-[13px] text-black/45 dark:text-white/45">{t.capitolato.noProjects}</div>
                  )}
                </div>
              </motion.div>
            )}

            {activeView === 'elements' && (
              <ElementLibraryView
                key="elements"
                onNew={() => {
                  setEditingElement(null);
                  setActiveView('elementForm');
                }}
                onEdit={(el) => {
                  setEditingElement(el);
                  setActiveView('elementForm');
                }}
                onChanged={fetchMaterials}
              />
            )}

            {activeView === 'elementForm' && (
              <TechnicalElementForm
                key={editingElement?.id || 'new-element'}
                element={editingElement}
                onBack={() => setActiveView('elements')}
                onSaved={fetchMaterials}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      <ShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />

      <ConfirmModal
        isOpen={!!projectToDelete}
        title="Elimina Progetto"
        message="Sei sicuro di voler eliminare questo progetto?"
        confirmText="Elimina"
        cancelText="Annulla"
        onConfirm={confirmDeleteProject}
        onCancel={() => setProjectToDelete(null)}
      />
    </div>
  );
}

export function CapitolatoModule({
  user,
  supabase,
  apiUrl,
  initialLang = 'it',
  lang: controlledLang,
  onLangChange,
  initialDarkMode = false,
  darkMode: controlledDarkMode,
  onDarkModeChange,
  theme,
  onBack,
  onLogout,
  showToast: externalShowToast,
}: CapitolatoModuleProps) {
  const [internalLang, setInternalLang] = useState<Language>(initialLang);
  const [internalDarkMode, setInternalDarkMode] = useState<boolean>(initialDarkMode);
  const [internalToast, setInternalToast] = useState<ToastData | null>(null);
  const [allCategories, setAllCategories] = useState<MaterialCategory[]>(() =>
    MATERIAL_CATEGORIES.map((c, i) => ({ ...c, color: CATEGORY_DOT[c.id], sort_order: i })),
  );
  const [disciplina, setDisciplinaState] = useState<Disciplina>(() => {
    try {
      return localStorage.getItem('capitolato_disciplina') === 'MEC' ? 'MEC' : 'ELE';
    } catch {
      return 'ELE';
    }
  });
  const setDisciplina = useCallback((d: Disciplina) => {
    setDisciplinaState(d);
    try {
      localStorage.setItem('capitolato_disciplina', d);
    } catch {
      /* storage non disponibile */
    }
  }, []);
  // categorie della disciplina attiva (senza campo = Elettrico)
  const categories = useMemo(() => allCategories.filter((c) => (c.disciplina ?? 'ELE') === disciplina), [allCategories, disciplina]);
  const reloadCategories = useCallback(async () => {
    const { data, error } = await supabase
      .schema('capitolato')
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });
    // Se la tabella non esiste ancora restano le categorie di base
    if (!error && data && data.length > 0) setAllCategories(data as MaterialCategory[]);
  }, [supabase]);
  useEffect(() => {
    reloadCategories();
  }, [reloadCategories]);

  const lang = controlledLang ?? internalLang;
  const setLang = (next: Language) => {
    setInternalLang(next);
    onLangChange?.(next);
  };

  const darkMode = controlledDarkMode ?? internalDarkMode;
  const setDarkMode = (next: boolean) => {
    setInternalDarkMode(next);
    onDarkModeChange?.(next);
  };

  // Le varianti dark: di Tailwind seguono la classe su <html>: va tenuta allineata alla scelta.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const showToast = useCallback(
    (msg: string, type: 'success' | 'error' = 'success') => {
      if (externalShowToast) {
        externalShowToast(msg, type);
        return;
      }
      setInternalToast({ message: msg, type });
      setTimeout(() => setInternalToast(null), 3000);
    },
    [externalShowToast],
  );

  const handleLogout = useCallback(async () => {
    if (onLogout) {
      await onLogout();
      return;
    }
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore auth signOut errors
    }
  }, [onLogout, supabase]);

  return (
    <CapitolatoProvider
      value={{
        supabase,
        user,
        lang,
        setLang,
        darkMode,
        setDarkMode,
        disciplina,
        setDisciplina,
        categories,
        reloadCategories,
        theme,
        apiUrl: apiUrl ?? getDefaultApiUrl(),
        showToast,
        onBack,
        onLogout: handleLogout,
      }}
    >
      <CapitolatoShell />
      {!externalShowToast && <Toast data={internalToast} />}
    </CapitolatoProvider>
  );
}
