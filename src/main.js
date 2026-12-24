import { jsx as _jsx } from "react/jsx-runtime";
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/app.css';
const container = document.getElementById('root');
if (container) {
    createRoot(container).render(_jsx(StrictMode, { children: _jsx(App, {}) }));
}
if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
        void navigator.serviceWorker
            .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
            .catch(() => {
            /* hors connexion indisponible : le jeu reste utilisable en ligne */
        });
    });
}
