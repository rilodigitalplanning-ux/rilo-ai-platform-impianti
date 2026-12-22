import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Save,
  ArrowLeft,
  Upload,
  X,
  Eye,
  FileText,
  Zap,
  Sun,
  Flame,
  Network,
  Layers,
  SunMedium,
  Camera,
  Plus,
} from 'lucide-react';
import { TechnicalElement } from '../types';
import { useCapitolato } from '../context/CapitolatoContext';
import { VociCollegate } from './VociCollegate';

interface TechnicalElementFormProps {
  element?: TechnicalElement | null;
  onBack: () => void;
  onSaved?: () => void;
}

function FormSection({
  title,
  children,
  accentColor,
}: {
  title: string;
  children: React.ReactNode;
  accentColor: string;
}) {
  return (
    <div className="bg-white dark:bg-[#141414] p-6 rounded-xl border border-black/10 dark:border-white/10 space-y-4">
      <h3 className="text-[15px] font-medium">{title}</h3>
      {children}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="block text-[12px] text-black/55 dark:text-white/55">{children}</label>;
}

const INPUT_CLASS =
  'w-full bg-transparent border border-black/15 dark:border-white/15 rounded-lg px-3 py-2 text-[13px] outline-none placeholder:text-black/30 dark:placeholder:text-white/30 focus:border-black/50 dark:focus:border-white/50 transition-colors';

const TEXTAREA_CLASS = `${INPUT_CLASS} resize-none leading-relaxed`;

function getCategoryIcon(iconName: string, size = 18) {
  switch (iconName) {
    case 'Zap':
      return <Zap size={size} />;
    case 'Sun':
      return <Sun size={size} />;
    case 'Flame':
      return <Flame size={size} />;
    case 'Network':
      return <Network size={size} />;
    case 'Layers':
      return <Layers size={size} />;
    case 'SunMedium':
      return <SunMedium size={size} />;
    case 'Camera':
      return <Camera size={size} />;
    default:
      return <Plus size={size} />;
  }
}

function emptyForm(): Omit<TechnicalElement, 'id' | 'created_at' | 'updated_at'> {
  return {
    titolo: '',
    image: '',
    category_id: '',
    descrizione: '',
    caratteristiche_dimensionali: '',
    riferimenti_normativi: '',
    caratteristiche_tecniche: '',
    tipo_impiego: '',
    modalita_installazione: '',
    controlli_collaudi: '',
    documentazione: '',
    marca: '',
    termini_ricerca: [],
  };
}

export function TechnicalElementForm({ element, onBack, onSaved }: TechnicalElementFormProps) {
  const { supabase, lang, moduleTheme, t, showToast, categories, catColor, disciplina } = useCapitolato();
  const tc = t.capitolato;

  const SECTIONS = [
    { key: 'descrizione', label: tc.technicalDescription },
    { key: 'caratteristiche_dimensionali', label: tc.dimensionalCharacteristics },
    { key: 'riferimenti_normativi', label: tc.normativeReferences },
    { key: 'caratteristiche_tecniche', label: tc.technicalCharacteristics },
    { key: 'tipo_impiego', label: tc.typeOfUse },
    {
      key: 'modalita_installazione',
      label: lang === 'pt-BR' ? 'Modalidade de Instalação' : lang === 'it' ? 'Modalità di Installazione' : 'Installation Method',
    },
    { key: 'controlli_collaudi', label: tc.controlsAndTests },
    {
      key: 'documentazione',
      label: lang === 'pt-BR' ? 'Documentação' : lang === 'it' ? 'Documentazione' : 'Documentation',
    },
  ] as const;

  type SectionKey = (typeof SECTIONS)[number]['key'];
  const [form, setForm] = useState<ReturnType<typeof emptyForm>>(() => ({
    ...emptyForm(),
    ...(element || {}),
  }));
  const [isSaving, setIsSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>(element?.image || '');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const base = emptyForm();
    setForm({ ...base, ...(element || {}) });
    setImagePreview(element?.image || '');
  }, [element]);

  const updateField = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    setIsUploadingImage(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setImagePreview(base64);
      setForm((prev) => ({ ...prev, image: base64 }));
    };
    reader.readAsDataURL(file);

    try {
      const path = `technical_elements/${crypto.randomUUID()}_${file.name}`;
      const { data, error } = await supabase.storage
        .from('capitolato-assets')
        .upload(path, file, { upsert: false });

      if (!error && data) {
        const { data: urlData } = supabase.storage.from('capitolato-assets').getPublicUrl(path);
        if (urlData?.publicUrl) {
          setForm((prev) => ({ ...prev, image: urlData.publicUrl }));
          setImagePreview(urlData.publicUrl);
        }
      }
    } catch (err) {
      console.warn('Storage upload failed, using base64 fallback:', err);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!form.titolo.trim()) {
      showToast(tc.titleRequired, 'error');
      return;
    }
    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      const payload: TechnicalElement = {
        id: element?.id || crypto.randomUUID(),
        created_at: element?.created_at || now,
        updated_at: now,
        ...form,
        disciplina: element?.disciplina ?? disciplina,
        termini_ricerca: (form.termini_ricerca || []).map((t) => t.trim()).filter(Boolean),
      };

      const { error } = await supabase.schema('capitolato').from('technical_elements').upsert(payload, { onConflict: 'id' });

      if (error) {
        console.error('Supabase upsert error:', error);
        throw new Error(error.message || JSON.stringify(error));
      }

      showToast(tc.elementSaved, 'success');
      onSaved?.();
      onBack();
    } catch (err: any) {
      console.error('Save error:', err);
      showToast('Errore: ' + (err.message || 'controlla la console per dettagli'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === form.category_id);

  return (
    <motion.div
      key="element-form"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="h-[calc(100vh-56px)] flex flex-col overflow-hidden"
    >
      <div className="h-11 flex items-center justify-between px-6 border-b border-black/10 dark:border-white/10 bg-white dark:bg-[#111111] shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[13px] text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          {tc.elementsLibrary}
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPreview((p) => !p)}
            className="h-8 px-3 flex items-center gap-2 rounded-lg text-[13px] transition-colors border border-black/15 dark:border-white/15"
            style={{
              backgroundColor: showPreview ? moduleTheme.accent : 'transparent',
              color: showPreview ? 'white' : undefined,
              borderColor: showPreview ? moduleTheme.accent : undefined,
            }}
          >
            <Eye size={16} />
            {showPreview ? tc.hidePreview : tc.showPreview}
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="h-8 px-3 flex items-center gap-2 text-white rounded-lg text-[13px] hover:opacity-90 transition-opacity disabled:opacity-50"
            style={{
              background: moduleTheme.accent,
            }}
          >
            <Save size={16} />
            {isSaving ? tc.saving : 'Salva elemento'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div
          className={`flex-1 overflow-y-auto p-8 space-y-6 ${
            showPreview ? 'w-1/2 flex-none border-r border-black/10 dark:border-white/10' : ''
          }`}
        >
          <FormSection title={tc.generalInformation} accentColor={moduleTheme.accent}>
            <div className="space-y-2">
              <FieldLabel>{tc.title} *</FieldLabel>
              <input
                type="text"
                value={form.titolo}
                onChange={(e) => updateField('titolo', e.target.value)}
                placeholder={tc.examplePlaceholder}
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-3">
              <FieldLabel>
                {lang === 'pt-BR' ? 'Categoria / Disciplina' : lang === 'it' ? 'Categoria / Disciplina' : 'Category / Discipline'}
              </FieldLabel>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const on = form.category_id === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => updateField('category_id', on ? '' : cat.id)}
                      className={`h-8 px-3 inline-flex items-center gap-2 rounded-lg border text-[13px] transition-colors ${
                        on ? 'border-black/40 dark:border-white/40 bg-black/[0.05] dark:bg-white/10 font-medium' : 'border-black/15 dark:border-white/15 text-black/60 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: catColor(cat.id) }} />
                      {cat.name}
                    </button>
                  );
                })}
              </div>
              {selectedCategory && (
                <p className="text-[11px] opacity-40 ml-1">
                  {tc.selectedCategory} <span className="font-medium">{selectedCategory.name}</span>
                </p>
              )}
            </div>

            <div className="space-y-3">
              <FieldLabel>{tc.imageReference}</FieldLabel>
              <div className="flex gap-6 items-start">
                <div
                  className="w-40 h-40 bg-black/5 dark:bg-white/5 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0 relative cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Upload size={24} className="text-white" />
                      </div>
                    </>
                  ) : (
                    <div className="text-center space-y-2 opacity-30">
                      {isUploadingImage ? (
                        <div className="w-6 h-6 border-4 border-current border-t-transparent rounded-full animate-spin mx-auto" />
                      ) : (
                        <>
                          <Upload size={24} className="mx-auto" />
                          <p className="text-[11px] font-medium  ">{tc.upload}</p>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-3 flex-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingImage}
                    className="flex items-center gap-2 px-5 py-3 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded-xl font-medium text-sm transition-colors disabled:opacity-50"
                  >
                    <Upload size={16} />
                    {isUploadingImage ? tc.uploading : tc.chooseFile}
                  </button>
                  <p className="text-[11px] opacity-30 leading-relaxed">
                    {lang === 'pt-BR'
                      ? 'PNG, JPG ou WEBP. A imagem é convertida em base64 para exportação DOCX.'
                      : lang === 'it'
                        ? "PNG, JPG o WEBP. L'immagine è convertita in base64 per l'esportazione DOCX."
                        : 'PNG, JPG or WEBP. Image is converted to base64 for DOCX export.'}
                  </p>
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview('');
                        updateField('image', '');
                      }}
                      className="flex items-center gap-1 text-[11px] font-medium text-red-500 hover:text-red-600 transition-colors"
                    >
                      <X size={12} />
                      {tc.removeImage}
                    </button>
                  )}
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                  e.target.value = '';
                }}
              />
            </div>
          </FormSection>

          {SECTIONS.map(({ key, label }) => (
            <FormSection key={key} title={label} accentColor={moduleTheme.accent}>
              <textarea
                rows={5}
                value={form[key as SectionKey] || ''}
                onChange={(e) => updateField(key as SectionKey, e.target.value)}
                placeholder={`Inserisci ${label.toLowerCase()}...`}
                className={TEXTAREA_CLASS}
              />
            </FormSection>
          ))}

          <FormSection title="Voci di computo collegate" accentColor={moduleTheme.accent}>
            <VociCollegate
              elementId={element?.id}
              termini={form.termini_ricerca || []}
              onTerminiChange={(t) => setForm((prev) => ({ ...prev, termini_ricerca: t }))}
            />
          </FormSection>

          <FormSection title="Marca / Costruttore di Riferimento" accentColor={moduleTheme.accent}>
            <div className="space-y-2">
              <FieldLabel>Marca</FieldLabel>
              <input
                type="text"
                value={form.marca || ''}
                onChange={(e) => updateField('marca', e.target.value)}
                placeholder="Es. ABB, BTICINO, SCHNEIDER o equivalente approvato"
                className={INPUT_CLASS}
              />
            </div>
          </FormSection>
        </div>

        {showPreview && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-1/2 flex-none overflow-y-auto p-8 bg-[#f0f0f0] dark:bg-[#0d0d0d]"
          >
            <div className="mb-6 flex items-center gap-3">
              <FileText size={18} className="opacity-40" />
              <span className="text-[11px] font-medium   opacity-40">
                {tc.docxStructurePreview}
              </span>
            </div>

            <div className="bg-white text-black  p-10 font-serif space-y-8 rounded-xl text-sm">
              <div className="border-b-2 border-[#C00000] pb-4">
                <h2 className="text-xl font-medium  ">
                  {form.titolo || tc.elementTitlePlaceholder}
                </h2>
                {selectedCategory && (
                  <p className="text-[11px] text-gray-400 mt-1   font-medium">
                    {selectedCategory.name}
                  </p>
                )}
                {form.marca && (
                  <p className="text-xs text-gray-500 mt-1">
                    {lang === 'en' ? 'Brand:' : 'Marca:'} {form.marca}
                  </p>
                )}
              </div>

              {(imagePreview || form.descrizione) && (
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium text-gray-400  ">
                      {tc.graphicReference}
                    </p>
                    <div className="aspect-square bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                      {imagePreview ? (
                        <img src={imagePreview} alt="" className="w-full h-full object-contain" />
                      ) : (
                        <p className="text-[11px] text-gray-300">{tc.noImage}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium text-gray-400  ">
                      {tc.technicalDescription}
                    </p>
                    <p className="text-xs leading-relaxed text-justify  text-gray-600">
                      {form.descrizione || '—'}
                    </p>
                  </div>
                </div>
              )}

              {SECTIONS.filter((s) => s.key !== 'descrizione').map(({ key, label }) =>
                form[key as SectionKey] ? (
                  <div key={key} className="space-y-1 border-t border-gray-100 pt-4">
                    <p className="text-[11px] font-medium text-gray-400  ">{label}</p>
                    <p className="text-xs leading-relaxed text-gray-700 whitespace-pre-wrap">
                      {form[key as SectionKey]}
                    </p>
                  </div>
                ) : null,
              )}

              {form.marca && (
                <div className="border-t border-gray-200 pt-4">
                  <p className="text-[11px] font-medium text-gray-400  ">
                    {tc.referenceBrandFooter}
                  </p>
                  <p className="text-xs font-medium mt-1">{form.marca}</p>
                  <p className="text-[11px] text-gray-400">
                    {lang === 'pt-BR'
                      ? 'ou similar aprovado'
                      : lang === 'it'
                        ? 'o equivalente approvato'
                        : 'or approved equivalent'}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
