import React, { useState, useEffect, useCallback } from 'react'
import { Menu, Sun, Moon, RotateCcw, Terminal as TerminalIcon } from 'lucide-react'
import HtmlEditor from './components/HtmlEditor'
import CssEditor from './components/CssEditor'
import JsEditor from './components/JsEditor'
import Preview from './components/Preview'
import Console from './components/Console'
import './assets/index.css'

const DEFAULT_HTML = `<h1>Hello World</h1>
<p id="demo">Clicca su questo paragrafo!</p>
<button id="btn">Click me</button>`

const DEFAULT_CSS = `body {
  font-family: Arial, sans-serif;
  padding: 20px;
}
h1 { color: #333; }
button { padding: 10px 20px; margin-top: 10px; cursor: pointer; }`

const DEFAULT_JS = `console.log("JavaScript pronto!");
document.getElementById('demo').addEventListener('click', function() {
  console.log('Paragrafo cliccato!');
});
document.getElementById('btn').addEventListener('click', function() {
  console.log('Button cliccato!');
  console.warn('Questo è un warning dal button');
});`

function App() {
  const [currentPage, setCurrentPage] = useState('html')
  const [menuOpen, setMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showConsole, setShowConsole] = useState(false)
  const [html, setHtml] = useState(DEFAULT_HTML)
  const [css, setCss] = useState(DEFAULT_CSS)
  const [js, setJs] = useState(DEFAULT_JS)

  // STATO GLOBALE DEI LOG
  const [logs, setLogs] = useState([])

  const clearLogs = useCallback(() => setLogs([]), [])

  // Ascolta i log inviati dall'iframe della Preview
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data && event.data.source === 'runtime-preview') {
        setLogs((prev) => [
          ...prev,
          {
            id: Date.now() + Math.random(),
            level: event.data.level,
            message: event.data.message,
            timestamp: new Date().toLocaleTimeString()
          }
        ])
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  const handleReset = () => {
    if (confirm('Sei sicuro di voler resettare tutto il codice?')) {
      setHtml(DEFAULT_HTML)
      setCss(DEFAULT_CSS)
      setJs(DEFAULT_JS)
      setLogs([])
      setShowConsole(false)
    }
  }

  useEffect(() => {
    if (darkMode) document.body.classList.add('dark')
    else document.body.classList.remove('dark')
  }, [darkMode])

  const pages = [
    { id: 'html', label: 'HTML' },
    { id: 'css', label: 'CSS' },
    { id: 'js', label: 'JavaScript' },
    { id: 'preview', label: 'Preview' },
    { id: 'console', label: 'Console' }
  ]

  const handlePageChange = (pageId) => {
    setCurrentPage(pageId)
    setMenuOpen(false)
    if (pageId === 'console') setShowConsole(false)
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'html':
        return <HtmlEditor html={html} setHtml={setHtml} darkMode={darkMode} />
      case 'css':
        return <CssEditor css={css} setCss={setCss} darkMode={darkMode} />
      case 'js':
        return <JsEditor js={js} setJs={setJs} darkMode={darkMode} />
      case 'preview':
        return <Preview html={html} css={css} js={js} />
      case 'console':
        return <Console logs={logs} clearLogs={clearLogs} isMinimized={false} />
      default:
        return <HtmlEditor html={html} setHtml={setHtml} darkMode={darkMode} />
    }
  }

  return (
    <div className="app">
      <div className="app-header">
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>
          <Menu size={18} />
          <span>{pages.find((p) => p.id === currentPage)?.label}</span>
        </button>

        <div className="header-actions">
          {currentPage !== 'console' && (
            <button
              className={`console-toggle ${showConsole ? 'active' : ''}`}
              onClick={() => setShowConsole(!showConsole)}
            >
              <TerminalIcon size={18} />
            </button>
          )}
          <button className="reset-button" onClick={handleReset}>
            <RotateCcw size={18} />
          </button>
          <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className={`menu-dropdown ${menuOpen ? 'open' : ''}`}>
          {pages.map((page) => (
            <div
              key={page.id}
              className={`menu-item ${currentPage === page.id ? 'active' : ''}`}
              onClick={() => handlePageChange(page.id)}
            >
              {page.label}
            </div>
          ))}
        </div>
      </div>

      <div className="app-content">
        <div className="main-content">{renderPage()}</div>
        {showConsole && currentPage !== 'console' && (
          <Console
            logs={logs}
            clearLogs={clearLogs}
            isMinimized={true}
            onClose={() => setShowConsole(false)}
          />
        )}
      </div>
    </div>
  )
}

export default App
