import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/theme.css'
import App from './App.jsx'
import './index.css'
import { initPageviewTracking } from './lib/analytics.js'

// Google Tag Manager: report in-app route changes as virtual pageviews.
// Called once, outside React, so StrictMode can't double-register it.
initPageviewTracking()


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
