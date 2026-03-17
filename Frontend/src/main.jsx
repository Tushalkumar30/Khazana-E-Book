import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as BrowserMode } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './Context/AuthProvider.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserMode>
)
