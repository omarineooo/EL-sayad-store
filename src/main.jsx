import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { CatalogProvider } from './data/catalog.jsx'
import { LangProvider } from './i18n/LangContext.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LangProvider>
        <CatalogProvider><App /></CatalogProvider>
      </LangProvider>
    </BrowserRouter>
  </React.StrictMode>
)
