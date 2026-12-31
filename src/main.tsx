import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { App } from '@/app/App';
import { ThemeProvider } from '@/app/theme/ThemeProvider';
import { AuthProvider } from '@/app/auth/AuthProvider';
import '@/styles/global.css';
import { initializeLocale, isChinese } from '@/app/i18n/locale';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

function render() { createRoot(container!).render(
  <StrictMode>
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  </StrictMode>,
);
}
if (isChinese) void initializeLocale().then(render).catch((error: unknown) => {
  console.error('Unable to load the Chinese edition', error);
  render();
});
else render();
