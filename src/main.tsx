import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './i18n';
import './styles.css';
import { Layout } from './components/Layout';
import { InputPage } from './pages/InputPage';
import { SajuPage } from './pages/SajuPage';
import { OhaengPage } from './pages/OhaengPage';
import { FortunePage } from './pages/FortunePage';
import { LuckyPage } from './pages/LuckyPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<InputPage />} />
          <Route path="saju" element={<SajuPage />} />
          <Route path="ohaeng" element={<OhaengPage />} />
          <Route path="fortune" element={<FortunePage />} />
          <Route path="lucky" element={<LuckyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
