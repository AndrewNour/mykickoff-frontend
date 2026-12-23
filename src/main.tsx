import React from 'react';
import ReactDOM from 'react-dom/client';
import '../fontawesome-free-7.1.0-web/css/all.min.css';
import './locales/i18n';
import './index.css';
import { App } from './app/App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
