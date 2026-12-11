import React from 'react';
import { CapitolatoMetadata } from '../types';
import { useCapitolato } from '../context/CapitolatoContext';

interface CapitolatoMetadataFormProps {
  metadata: CapitolatoMetadata;
  onChange: (field: keyof CapitolatoMetadata, value: string) => void;
  onSave?: () => void;
  isSaving?: boolean;
}

const INPUT =
  'w-full h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-[13px] outline-none placeholder:text-black/30 dark:placeholder:text-white/30 focus:border-black/50 dark:focus:border-white/50 transition-colors';

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  rows?: number;
  className?: string;
}

const Field = ({ label, value, onChange, placeholder, type = 'text', rows, className = '' }: FieldProps) => (
  <label className={`block ${className}`}>
    <span className="block mb-1.5 text-[12px] text-black/55 dark:text-white/55">{label}</span>
    {rows ? (
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${INPUT} h-auto py-2 resize-none`}
      />
    ) : (
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={INPUT} />
    )}
  </label>
);

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] p-6">
    <h4 className="text-[15px] font-medium mb-4">{title}</h4>
    <div className="grid grid-cols-2 gap-4">{children}</div>
  </section>
);

export const CapitolatoMetadataForm: React.FC<CapitolatoMetadataFormProps> = ({ metadata, onChange }) => {
  const { t } = useCapitolato();
  const tc = t.capitolato;

  return (
    <div className="space-y-6">
      <Group title={tc.projectInfo}>
        <Field className="col-span-2" label={tc.projectTitleLabel} value={metadata.project_title} onChange={(v) => onChange('project_title', v)} placeholder="Es: Ristrutturazione Hotel Roma" />
        <Field className="col-span-2" label={tc.description} value={metadata.project_description} onChange={(v) => onChange('project_description', v)} placeholder={tc.premisePlaceholder} rows={3} />
        <Field className="col-span-2" label="Indirizzo" value={metadata.project_address} onChange={(v) => onChange('project_address', v)} placeholder="Via della Repubblica, 123 - Milano (MI)" />
      </Group>

      <Group title={tc.docDetails}>
        <Field className="col-span-2" label="Titolo del documento" value={metadata.document_title} onChange={(v) => onChange('document_title', v)} placeholder="Capitolato Tecnico Prestazionale - Impianti Elettrici" />
        <Field className="col-span-2" label={tc.clientName} value={metadata.client} onChange={(v) => onChange('client', v)} placeholder={tc.clientNamePlaceholder} />
        <Field label={tc.revision} value={metadata.revisione} onChange={(v) => onChange('revisione', v)} placeholder="00" />
        <Field label={tc.date} value={metadata.data} onChange={(v) => onChange('data', v)} type="date" />
        <Field className="col-span-2" label={tc.discipline} value={metadata.disciplina} onChange={(v) => onChange('disciplina', v)} placeholder="ELE (Elettrico), MEC (Meccanico), ARC (Architettonico)" />
      </Group>

      <section className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] p-6">
        <h4 className="text-[15px] font-medium mb-4">{tc.approvalsAndSignatures}</h4>
        <div className="grid grid-cols-3 gap-4">
          <Field label={tc.executedBy} value={metadata.eseguito} onChange={(v) => onChange('eseguito', v)} placeholder="Ing. Mario Rossi" />
          <Field label={tc.verifiedBy} value={metadata.verificato} onChange={(v) => onChange('verificato', v)} placeholder="Ing. Luigi Bianchi" />
          <Field label={tc.approvedBy} value={metadata.approvato} onChange={(v) => onChange('approvato', v)} placeholder="Dott. Giovanni Verdi" />
        </div>
        <p className="mt-4 text-[12px] text-black/50 dark:text-white/50">{tc.templateKeysInfo}</p>
      </section>
    </div>
  );
};
