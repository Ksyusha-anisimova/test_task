import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import { ThemeProvider } from '@app/ThemeProvider';
import { Toaster } from 'react-hot-toast';
import '@/shared/styles/index.css';
import '@/shared/styles/reset.css';
import '@/shared/styles/theme.css';

import App from '@app/App';


import { makeServer } from '@mocks/server';
if (process.env.NODE_ENV !== 'production') {
    setTimeout(() => makeServer({ environment: 'development', count: 2000 }), 0);
}


import '@shared/styles/index.css';

window.addEventListener('error', (e) => {
    console.error('[GlobalError]', e.error || e.message || e);
});
window.addEventListener('unhandledrejection', (e) => {
    console.error('[UnhandledRejection]', e.reason || e);
});

createRoot(document.getElementById('root')).render(
    <ThemeProvider>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </ThemeProvider>
);
