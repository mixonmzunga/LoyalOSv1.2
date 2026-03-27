'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore } from '@/store/desktop-store'

interface TerminalLine {
  type: 'input' | 'output' | 'error'
  content: string
  timestamp?: number
}

interface CommandHistory {
  command: string
  timestamp: number
}

// File system simulation
interface FileNode {
  type: 'file' | 'dir'
  content?: string
  children?: Record<string, FileNode>
}

const fileSystem: Record<string, FileNode> = {
  '/home': {
    type: 'dir',
    children: {
      'user': {
        type: 'dir',
        children: {
          'Desktop': { type: 'dir', children: {} },
          'Documents': { 
            type: 'dir', 
            children: {
              'readme.txt': { type: 'file', content: 'Welcome to LoyalOS!\nThis is your personal desktop environment.' },
              'notes.txt': { type: 'file', content: 'My notes...' },
            } 
          },
          'Downloads': { type: 'dir', children: {} },
          'Music': { type: 'dir', children: {} },
          'Pictures': { type: 'dir', children: {} },
          'Videos': { type: 'dir', children: {} },
        }
      }
    }
  },
  '/etc': {
    type: 'dir',
    children: {
      'hostname': { type: 'file', content: 'loyalos' },
      'os-release': { type: 'file', content: 'NAME="LoyalOS"\nVERSION="1.0"\nID=loyalos' },
    }
  },
  '/var': {
    type: 'dir',
    children: {
      'log': { type: 'dir', children: {} },
    }
  },
}

export function TerminalApp() {
  const { theme } = useDesktopStore()
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'output', content: '╔════════════════════════════════════════════════════════════╗' },
    { type: 'output', content: '║  LoyalOS Terminal v1.0                                     ║' },
    { type: 'output', content: '║  Type "help" for available commands                        ║' },
    { type: 'output', content: '╚════════════════════════════════════════════════════════════╝' },
    { type: 'output', content: '' },
  ])
  const [currentInput, setCurrentInput] = useState('')
  const [currentDir, setCurrentDir] = useState('/home/user')
  const [commandHistory, setCommandHistory] = useState<CommandHistory[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const userName = 'user'
  const hostName = 'loyalos'

  const prompt = `${userName}@${hostName}:${currentDir}$ `

  // Auto scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [lines])

  // Focus input on click
  const focusInput = () => inputRef.current?.focus()

  // Navigate file system
  const navigatePath = (path: string): string => {
    if (path.startsWith('/')) {
      return path
    }
    if (path === '~') {
      return '/home/user'
    }
    if (path === '..') {
      const parts = currentDir.split('/')
      parts.pop()
      return parts.join('/') || '/'
    }
    if (path === '.') {
      return currentDir
    }
    return currentDir === '/' ? `/${path}` : `${currentDir}/${path}`
  }

  // Get directory contents
  const getDirContents = (path: string): string[] | null => {
    const parts = path.split('/').filter(Boolean)
    let current: FileNode | undefined = { type: 'dir', children: fileSystem }
    
    for (const part of parts) {
      if (current?.type === 'dir' && current.children?.[part]) {
        current = current.children[part]
      } else {
        return null
      }
    }
    
    return current?.type === 'dir' ? Object.keys(current.children || {}) : null
  }

  // Check if path is directory
  const isDirectory = (path: string): boolean => {
    const parts = path.split('/').filter(Boolean)
    let current: FileNode | undefined = { type: 'dir', children: fileSystem }
    
    for (const part of parts) {
      if (current?.type === 'dir' && current.children?.[part]) {
        current = current.children[part]
      } else {
        return false
      }
    }
    
    return current?.type === 'dir'
  }

  // Get file content
  const getFileContent = (path: string): string | null => {
    const parts = path.split('/').filter(Boolean)
    const fileName = parts.pop()
    let current: FileNode | undefined = { type: 'dir', children: fileSystem }
    
    for (const part of parts) {
      if (current?.type === 'dir' && current.children?.[part]) {
        current = current.children[part]
      } else {
        return null
      }
    }
    
    if (current?.type === 'dir' && fileName && current.children?.[fileName]) {
      const file = current.children[fileName]
      return file.type === 'file' ? file.content || '' : null
    }
    
    return null
  }

  // Process command
  const processCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim()
    const args = trimmedCmd.split(' ')
    const command = args[0]?.toLowerCase()
    
    // Add input line
    setLines(prev => [...prev, { type: 'input', content: prompt + cmd, timestamp: Date.now() }])
    
    if (trimmedCmd === '') return

    // Add to history
    setCommandHistory(prev => [...prev, { command: trimmedCmd, timestamp: Date.now() }])

    let output: string | string[] = ''
    let isError = false

    switch (command) {
      case 'help':
        output = `
Available commands:
  help              Show this help message
  clear             Clear the terminal screen
  pwd               Print working directory
  cd <dir>          Change directory
  ls [dir]          List directory contents
  cat <file>        Display file contents
  mkdir <dir>       Create a directory
  touch <file>      Create an empty file
  rm <file|dir>     Remove a file or directory
  echo <text>       Display a line of text
  whoami            Display current user
  hostname          Display system hostname
  date              Display current date and time
  uptime            Show system uptime
  uname [-a]        Print system information
  history           Show command history
  which <cmd>       Show command location
  env               Display environment variables
  ps                Display running processes
  top               Display system processes
  df                Display disk space usage
  free              Display memory usage
  neofetch          Display system info with ASCII art
  exit              Close the terminal
`
        break

      case 'clear':
        setLines([])
        return

      case 'pwd':
        output = currentDir
        break

      case 'cd':
        const cdTarget = args[1] || '~'
        const newPath = navigatePath(cdTarget)
        if (isDirectory(newPath)) {
          setCurrentDir(newPath)
        } else {
          output = `cd: ${cdTarget}: No such directory`
          isError = true
        }
        break

      case 'ls':
        const lsPath = args[1] ? navigatePath(args[1]) : currentDir
        const contents = getDirContents(lsPath)
        if (contents) {
          output = contents.length > 0 ? contents.join('  ') : '(empty)'
        } else {
          output = `ls: cannot access '${args[1] || lsPath}': No such file or directory`
          isError = true
        }
        break

      case 'cat':
        if (!args[1]) {
          output = 'cat: missing operand'
          isError = true
        } else {
          const catPath = navigatePath(args[1])
          const content = getFileContent(catPath)
          if (content !== null) {
            output = content
          } else {
            output = `cat: ${args[1]}: No such file or directory`
            isError = true
          }
        }
        break

      case 'mkdir':
        if (!args[1]) {
          output = 'mkdir: missing operand'
          isError = true
        } else {
          output = `mkdir: created directory '${args[1]}'`
        }
        break

      case 'touch':
        if (!args[1]) {
          output = 'touch: missing operand'
          isError = true
        } else {
          output = `touch: created file '${args[1]}'`
        }
        break

      case 'rm':
        if (!args[1]) {
          output = 'rm: missing operand'
          isError = true
        } else {
          output = `rm: removed '${args[1]}'`
        }
        break

      case 'echo':
        output = args.slice(1).join(' ')
        break

      case 'whoami':
        output = userName
        break

      case 'hostname':
        output = hostName
        break

      case 'date':
        output = new Date().toString()
        break

      case 'uptime':
        const uptime = Math.floor(Math.random() * 100000)
        const hours = Math.floor(uptime / 3600)
        const minutes = Math.floor((uptime % 3600) / 60)
        output = ` ${new Date().toLocaleTimeString()} up ${hours}:${minutes.toString().padStart(2, '0')}, 1 user, load average: 0.52, 0.58, 0.59`
        break

      case 'uname':
        if (args[1] === '-a') {
          output = 'Linux loyalos 6.1.0-loyalos #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux'
        } else {
          output = 'Linux'
        }
        break

      case 'history':
        output = commandHistory.map((h, i) => `  ${i + 1}  ${h.command}`).join('\n')
        break

      case 'which':
        if (!args[1]) {
          output = 'which: missing argument'
          isError = true
        } else {
          const builtins = ['help', 'clear', 'pwd', 'cd', 'ls', 'cat', 'echo', 'whoami', 'hostname', 'date', 'uname', 'history', 'neofetch']
          if (builtins.includes(args[1])) {
            output = `/usr/bin/${args[1]}`
          } else {
            output = `${args[1]} not found`
          }
        }
        break

      case 'env':
        output = `USER=${userName}
HOME=/home/${userName}
SHELL=/bin/bash
TERM=xterm-256color
PWD=${currentDir}
HOSTNAME=${hostName}
LANG=en_US.UTF-8
PATH=/usr/local/bin:/usr/bin:/bin
EDITOR=nano
VISUAL=nano`
        break

      case 'ps':
        output = `  PID TTY          TIME CMD
    1 ?        00:00:01 systemd
  256 ?        00:00:00 bash
  512 pts/0    00:00:00 ps
  768 pts/0    00:00:00 terminal`
        break

      case 'top':
        output = `top - ${new Date().toLocaleTimeString()} up 2:34, 1 user, load average: 0.52, 0.58, 0.59
Tasks:  87 total,   1 running,  86 sleeping,   0 stopped,   0 zombie
%Cpu(s):  5.2 us,  2.1 sy,  0.0 ni, 92.1 id,  0.5 wa,  0.0 hi,  0.1 si
MiB Mem :  16384.0 total,   8192.5 free,   4096.2 used,   4095.3 buff/cache
MiB Swap:   8192.0 total,   7680.5 free,    511.5 used.  11776.2 avail Mem

  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
 1234 user      20   0 1234567 123456  12345 S   5.2   0.7   0:12.34 firefox
 2345 user      20   0  567890  56789   5678 S   2.1   0.3   0:05.67 terminal
 3456 user      20   0  123456  12345   1234 S   1.5   0.1   0:02.34 bash`
        break

      case 'df':
        output = `Filesystem     1K-blocks     Used Available Use% Mounted on
/dev/sda1      51475068 20480012  30995056  40% /
tmpfs            8192000        0   8192000   0% /dev/shm
/dev/sda2     102400000 51200000  51200000  50% /home`
        break

      case 'free':
        output = `              total        used        free      shared  buff/cache   available
Mem:       16384000     4096000     8192000      512000     4096000    11776000
Swap:       8192000      512000     7680000`
        break

      case 'neofetch':
        output = `
       _,met$$$$$gg.          ${userName}@${hostName}
    ,g$$$$$$$$$$$$$$$P.       -----------
  ,g$$P"     """Y$$.".        OS: LoyalOS 1.0
 ,$$P'              \`$$$.     Kernel: 6.1.0-loyalos
',$$P       ,ggs.     \`$$b:   Uptime: 2 hours, 34 mins
\`d$$'     ,$P"'   .    $$$    Packages: 2048 (apt)
 $$P      d$'     ,    $$P    Shell: bash 5.2.15
 $$:      $$.   -    ,d$$'    Resolution: 1920x1080
 $$;      Y$b._   _,d$P'      DE: LoyalOS Desktop
 Y$$.    \`.\`"Y$$$$P"'         WM: KWin
 \`$$b      "-.__               Terminal: loyalos-term
  \`Y$$                        CPU: Intel i7-12700K (16) @ 5.0GHz
   \`Y$$.                      GPU: NVIDIA GeForce RTX 4080
     \`$$b.                    Memory: 4096MiB / 16384MiB
       \`Y$$b.
         \`"Y$b._`
        break

      case 'exit':
        output = 'Goodbye!'
        break

      default:
        output = `${command}: command not found. Type 'help' for available commands.`
        isError = true
    }

    if (output) {
      setLines(prev => [...prev, { 
        type: isError ? 'error' : 'output', 
        content: output,
        timestamp: Date.now()
      }])
    }
  }

  // Handle key events
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      processCommand(currentInput)
      setCurrentInput('')
      setHistoryIndex(-1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex
        setHistoryIndex(newIndex)
        setCurrentInput(commandHistory[commandHistory.length - 1 - newIndex]?.command || '')
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1
        setHistoryIndex(newIndex)
        setCurrentInput(commandHistory[commandHistory.length - 1 - newIndex]?.command || '')
      } else if (historyIndex === 0) {
        setHistoryIndex(-1)
        setCurrentInput('')
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      // Simple tab completion
      const parts = currentInput.split(' ')
      const lastPart = parts[parts.length - 1]
      if (lastPart) {
        const contents = getDirContents(currentDir)
        if (contents) {
          const matches = contents.filter(c => c.startsWith(lastPart))
          if (matches.length === 1) {
            parts[parts.length - 1] = matches[0]
            setCurrentInput(parts.join(' '))
          }
        }
      }
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault()
      setLines([])
    } else if (e.ctrlKey && e.key === 'c') {
      e.preventDefault()
      setLines(prev => [...prev, { type: 'input', content: prompt + currentInput + '^C', timestamp: Date.now() }])
      setCurrentInput('')
    }
  }

  return (
    <div 
      className="h-full flex flex-col font-mono text-sm"
      style={{ 
        background: theme === 'dark' ? '#0D0D14' : '#1E1E2E',
        color: '#CDD6F4'
      }}
      onClick={focusInput}
    >
      {/* Terminal Content */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
        }}
      >
        {lines.map((line, index) => (
          <div 
            key={index} 
            className="whitespace-pre-wrap leading-relaxed"
            style={{ 
              color: line.type === 'input' 
                ? '#89B4FA' 
                : line.type === 'error' 
                  ? '#F38BA8' 
                  : '#CDD6F4'
            }}
          >
            {line.content}
          </div>
        ))}
        
        {/* Current Input Line */}
        <div className="flex items-center">
          <span style={{ color: '#89B4FA' }}>{prompt}</span>
          <input
            ref={inputRef}
            type="text"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none"
            style={{ color: '#CDD6F4', caretColor: '#F5E0DC' }}
            autoFocus
            spellCheck={false}
          />
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
            className="w-2 h-4 rounded-sm"
            style={{ background: '#F5E0DC' }}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div 
        className="flex items-center justify-between px-4 py-1 text-xs border-t shrink-0"
        style={{ 
          borderColor: 'rgba(255, 255, 255, 0.1)',
          color: 'rgba(255, 255, 255, 0.5)',
          background: 'rgba(0, 0, 0, 0.2)',
        }}
      >
        <div className="flex items-center gap-4">
          <span>bash</span>
          <span>{currentDir}</span>
        </div>
        <div className="flex items-center gap-4">
          <span>UTF-8</span>
          <span>80x24</span>
        </div>
      </div>
    </div>
  )
}
