import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ModuleSelector } from './launcher/ModuleSelector';
import { CableFillApp } from './modules/cablefill/CableFillApp';
import { LoadAnalysisApp } from './modules/load-analysis/LoadAnalysisApp';
import { PanelScheduleApp } from './modules/panel-schedule/PanelScheduleApp';
import { CMEEditorApp } from './modules/cme-editor/CMEEditorApp';
import { PdfDxfApp } from './modules/pdf-dxf/PdfDxfApp';
import { ImpiantoFvApp } from './modules/impianto-fv/ImpiantoFvApp';
import { CmeGeneratorApp } from './modules/cme-generator/CmeGeneratorApp';
import { CapitolatoApp } from './modules/capitolato/CapitolatoApp';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth } from './auth/RequireAuth';
import { LoginPage } from './auth/LoginPage';
import { ResetPasswordPage } from './auth/ResetPasswordPage';
import { UsersPage } from './auth/UsersPage';
import { RequireModule } from './auth/RequireModule';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/" element={<ModuleSelector />} />
            <Route path="/utenti" element={<UsersPage />} />
            <Route path="/cablefill/*" element={<RequireModule id="cablefill"><CableFillApp /></RequireModule>} />
            <Route path="/load-analysis/*" element={<RequireModule id="load-analysis"><LoadAnalysisApp /></RequireModule>} />
            <Route path="/panel-schedule/*" element={<RequireModule id="panel-schedule"><PanelScheduleApp /></RequireModule>} />
            <Route path="/cme-editor/*" element={<RequireModule id="cme-editor"><CMEEditorApp /></RequireModule>} />
            <Route path="/pdf-dxf/*" element={<RequireModule id="pdf-dxf"><PdfDxfApp /></RequireModule>} />
            <Route path="/impianto-fv/*" element={<RequireModule id="impianto-fv"><ImpiantoFvApp /></RequireModule>} />
            <Route path="/cme-generator/*" element={<RequireModule id="cme-generator"><CmeGeneratorApp /></RequireModule>} />
            <Route path="/capitolato/*" element={<RequireModule id="capitolato"><CapitolatoApp /></RequireModule>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
