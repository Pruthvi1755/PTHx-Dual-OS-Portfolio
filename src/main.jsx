import React from 'react'
import ReactDOM from 'react-dom/client'
import PruthviOSRoot from './PruthviOSRoot.jsx'
import { ErrorBoundary } from './components/ErrorBoundary'

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <PruthviOSRoot />
  </ErrorBoundary>,
)
