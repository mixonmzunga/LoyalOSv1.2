'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Save, Copy, Download, Settings, FileCode, FolderOpen, Search, Terminal } from 'lucide-react'

const LANGUAGES = [
  { id: 'javascript', name: 'JavaScript', extension: 'js' },
  { id: 'typescript', name: 'TypeScript', extension: 'ts' },
  { id: 'python', name: 'Python', extension: 'py' },
  { id: 'html', name: 'HTML', extension: 'html' },
  { id: 'css', name: 'CSS', extension: 'css' },
]

const SAMPLE_CODE = `// Welcome to Code Editor
function greet(name) {
  console.log(\`Hello, \${name}!\`);
  return {
    message: \`Welcome to LoyalOS\`,
    timestamp: new Date()
  };
}

// Example usage
const result = greet("Developer");
console.log(result);

// Features:
// - Syntax highlighting
// - Auto indentation
// - Multiple languages
// - Dark theme

class Editor {
  constructor() {
    this.lines = [];
    this.cursor = { line: 0, col: 0 };
  }
  
  insert(text) {
    this.lines.push(text);
  }
}

export default Editor;`

export function CodeApp() {
  const [code, setCode] = useState(SAMPLE_CODE)
  const [language, setLanguage] = useState('javascript')
  const [fontSize, setFontSize] = useState(14)
  const [showSidebar, setShowSidebar] = useState(true)

  const lines = code.split('\n')

  const getLineHighlight = (line: string) => {
    // Simple syntax highlighting
    if (line.trim().startsWith('//')) return 'text-gray-500'
    if (line.includes('function') || line.includes('class') || line.includes('const') || line.includes('let') || line.includes('var')) {
      return 'text-purple-400'
    }
    if (line.includes('return')) return 'text-pink-400'
    if (line.includes('console')) return 'text-blue-400'
    if (line.includes('"') || line.includes("'") || line.includes('`')) return 'text-green-400'
    return 'text-gray-300'
  }

  return (
    <div className="flex h-full bg-gray-900">
      {/* Sidebar */}
      {showSidebar && (
        <div className="w-56 border-r border-gray-800 flex flex-col shrink-0">
          <div className="p-3 border-b border-gray-800">
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-lg">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search files..."
                className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
              />
            </div>
          </div>

          <div className="flex-1 p-2 overflow-y-auto">
            <div className="text-xs text-gray-500 uppercase px-2 py-1">Files</div>
            <div className="space-y-1">
              {['index.js', 'app.js', 'utils.js', 'styles.css'].map((file) => (
                <motion.button
                  key={file}
                  whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-gray-300"
                >
                  <FileCode className="w-4 h-4 text-yellow-500" />
                  {file}
                </motion.button>
              ))}
            </div>

            <div className="text-xs text-gray-500 uppercase px-2 py-1 mt-4">Folders</div>
            <div className="space-y-1">
              {['src', 'components', 'lib'].map((folder) => (
                <motion.button
                  key={folder}
                  whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-gray-300"
                >
                  <FolderOpen className="w-4 h-4 text-blue-400" />
                  {folder}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="p-2 border-t border-gray-800">
            <motion.button
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-gray-300"
            >
              <Terminal className="w-4 h-4" />
              Open Terminal
            </motion.button>
          </div>
        </div>
      )}

      {/* Main editor */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-gray-800 shrink-0">
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-1.5 text-gray-400 hover:text-white rounded"
            >
              <FolderOpen className="w-4 h-4" />
            </motion.button>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-gray-800 text-gray-300 text-sm px-2 py-1 rounded border border-gray-700 outline-none"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>{lang.name}</option>
              ))}
            </select>
            <span className="text-gray-500 text-sm">index.{LANGUAGES.find(l => l.id === language)?.extension}</span>
          </div>
          <div className="flex items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-1.5 text-gray-400 hover:text-white rounded"
              title="Save"
            >
              <Save className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-1.5 text-gray-400 hover:text-white rounded"
              title="Copy"
            >
              <Copy className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-1.5 text-gray-400 hover:text-white rounded"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-1.5 text-gray-400 hover:text-white rounded"
              title="Run"
            >
              <Play className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Editor area */}
        <div className="flex-1 overflow-hidden flex">
          {/* Line numbers */}
          <div className="w-12 py-4 text-right pr-3 text-gray-600 text-sm font-mono select-none bg-gray-900/50 overflow-y-auto shrink-0">
            {lines.map((_, i) => (
              <div key={i} style={{ height: `${fontSize + 6}px`, lineHeight: `${fontSize + 6}px` }}>
                {i + 1}
              </div>
            ))}
          </div>

          {/* Code area */}
          <div className="flex-1 overflow-auto">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-full p-4 bg-transparent text-transparent caret-white outline-none resize-none font-mono"
              style={{ fontSize: `${fontSize}px`, lineHeight: `${fontSize + 6}px` }}
              spellCheck={false}
            />
            {/* Syntax highlighted overlay */}
            <div
              className="absolute inset-0 p-4 pointer-events-none font-mono whitespace-pre overflow-hidden"
              style={{ fontSize: `${fontSize}px`, lineHeight: `${fontSize + 6}px`, left: '48px' }}
            >
              {lines.map((line, i) => (
                <div key={i} className={getLineHighlight(line)}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between px-3 py-1 bg-gray-800 text-xs text-gray-400 shrink-0">
          <div className="flex items-center gap-4">
            <span>Ln 1, Col 1</span>
            <span>UTF-8</span>
            <span>{language.toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>{lines.length} lines</span>
            <span>{code.length} characters</span>
          </div>
        </div>
      </div>
    </div>
  )
}
