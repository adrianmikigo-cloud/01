import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import '../src/styles/globals.css';
import { installSpaApiAndRedirectInterceptor } from './browserApiEngine';
import { SpaApp } from './SpaApp';

installSpaApiAndRedirectInterceptor();

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <SpaApp />
    </React.StrictMode>
  );
}
