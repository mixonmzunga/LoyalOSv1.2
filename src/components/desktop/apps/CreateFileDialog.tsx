'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore } from '@/store/desktop-store'
import {
  File,
  FileText,
  FileCode,
  FileSpreadsheet,
  FileArchive,
  Image,
  Film,
  Music,
  FilePlus,
  FolderPlus,
  X,
  Check,
  Folder,
  FileType,
  Braces,
  FileJson,
  FileCog,
  FileSymlink,
  Presentation,
  BookOpen,
  Palette,
  Layout,
  PenTool,
} from 'lucide-react'

export interface FileTemplate {
  id: string
  name: string
  extension: string
  icon: React.ElementType
  color: string
  category: string
  description: string
  defaultContent?: string
}

export const FILE_TEMPLATES: FileTemplate[] = [
  // Documents
  {
    id: 'txt',
    name: 'Text File',
    extension: 'txt',
    icon: FileText,
    color: '#6B7280',
    category: 'Documents',
    description: 'Plain text file',
    defaultContent: '',
  },
  {
    id: 'md',
    name: 'Markdown File',
    extension: 'md',
    icon: BookOpen,
    color: '#3B82F6',
    category: 'Documents',
    description: 'Markdown document',
    defaultContent: '# Untitled\n\n',
  },
  {
    id: 'pdf',
    name: 'PDF Document',
    extension: 'pdf',
    icon: FileText,
    color: '#EF4444',
    category: 'Documents',
    description: 'PDF document (placeholder)',
  },
  {
    id: 'doc',
    name: 'Word Document',
    extension: 'docx',
    icon: FileType,
    color: '#2563EB',
    category: 'Documents',
    description: 'Microsoft Word document',
  },
  {
    id: 'ppt',
    name: 'PowerPoint',
    extension: 'pptx',
    icon: Presentation,
    color: '#F97316',
    category: 'Documents',
    description: 'Microsoft PowerPoint presentation',
  },

  // Code Files
  {
    id: 'html',
    name: 'HTML File',
    extension: 'html',
    icon: FileCode,
    color: '#E34F26',
    category: 'Code',
    description: 'HTML web page',
    defaultContent: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Document</title>\n</head>\n<body>\n  \n</body>\n</html>',
  },
  {
    id: 'css',
    name: 'CSS File',
    extension: 'css',
    icon: Palette,
    color: '#1572B6',
    category: 'Code',
    description: 'CSS stylesheet',
    defaultContent: '/* Styles */\n',
  },
  {
    id: 'js',
    name: 'JavaScript',
    extension: 'js',
    icon: Braces,
    color: '#F7DF1E',
    category: 'Code',
    description: 'JavaScript file',
    defaultContent: '// JavaScript\n',
  },
  {
    id: 'ts',
    name: 'TypeScript',
    extension: 'ts',
    icon: FileCode,
    color: '#3178C6',
    category: 'Code',
    description: 'TypeScript file',
    defaultContent: '// TypeScript\n',
  },
  {
    id: 'jsx',
    name: 'React Component',
    extension: 'jsx',
    icon: Braces,
    color: '#61DAFB',
    category: 'Code',
    description: 'React JSX component',
    defaultContent: "import React from 'react';\n\nexport default function Component() {\n  return (\n    <div>\n      \n    </div>\n  );\n}\n",
  },
  {
    id: 'tsx',
    name: 'React TS Component',
    extension: 'tsx',
    icon: FileCode,
    color: '#3178C6',
    category: 'Code',
    description: 'React TypeScript component',
    defaultContent: "import React from 'react';\n\nexport default function Component() {\n  return (\n    <div>\n      \n    </div>\n  );\n}\n",
  },
  {
    id: 'json',
    name: 'JSON File',
    extension: 'json',
    icon: FileJson,
    color: '#000000',
    category: 'Code',
    description: 'JSON data file',
    defaultContent: '{\n  \n}\n',
  },
  {
    id: 'py',
    name: 'Python File',
    extension: 'py',
    icon: FileCode,
    color: '#3776AB',
    category: 'Code',
    description: 'Python script',
    defaultContent: '# Python\n\nif __name__ == "__main__":\n    pass\n',
  },
  {
    id: 'java',
    name: 'Java File',
    extension: 'java',
    icon: Braces,
    color: '#007396',
    category: 'Code',
    description: 'Java source file',
    defaultContent: 'public class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n',
  },
  {
    id: 'c',
    name: 'C File',
    extension: 'c',
    icon: FileCode,
    color: '#A8B9CC',
    category: 'Code',
    description: 'C source file',
    defaultContent: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}\n',
  },
  {
    id: 'cpp',
    name: 'C++ File',
    extension: 'cpp',
    icon: FileCode,
    color: '#00599C',
    category: 'Code',
    description: 'C++ source file',
    defaultContent: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}\n',
  },
  {
    id: 'php',
    name: 'PHP File',
    extension: 'php',
    icon: FileCode,
    color: '#777BB4',
    category: 'Code',
    description: 'PHP script',
    defaultContent: '<?php\n\n',
  },
  {
    id: 'rb',
    name: 'Ruby File',
    extension: 'rb',
    icon: FileCode,
    color: '#CC342D',
    category: 'Code',
    description: 'Ruby script',
    defaultContent: '# Ruby\n',
  },
  {
    id: 'go',
    name: 'Go File',
    extension: 'go',
    icon: FileCode,
    color: '#00ADD8',
    category: 'Code',
    description: 'Go source file',
    defaultContent: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}\n',
  },
  {
    id: 'rs',
    name: 'Rust File',
    extension: 'rs',
    icon: FileCode,
    color: '#000000',
    category: 'Code',
    description: 'Rust source file',
    defaultContent: 'fn main() {\n    println!("Hello, World!");\n}\n',
  },
  {
    id: 'sh',
    name: 'Shell Script',
    extension: 'sh',
    icon: FileCog,
    color: '#4EAA25',
    category: 'Code',
    description: 'Bash shell script',
    defaultContent: '#!/bin/bash\n\n',
  },
  {
    id: 'xml',
    name: 'XML File',
    extension: 'xml',
    icon: FileCode,
    color: '#0060AC',
    category: 'Code',
    description: 'XML document',
    defaultContent: '<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  \n</root>\n',
  },
  {
    id: 'sql',
    name: 'SQL File',
    extension: 'sql',
    icon: FileCog,
    color: '#336791',
    category: 'Code',
    description: 'SQL database script',
    defaultContent: '-- SQL\n\n',
  },
  {
    id: 'yaml',
    name: 'YAML File',
    extension: 'yaml',
    icon: FileCode,
    color: '#CB171E',
    category: 'Code',
    description: 'YAML configuration',
    defaultContent: '# YAML\n',
  },
  {
    id: 'vue',
    name: 'Vue Component',
    extension: 'vue',
    icon: FileCode,
    color: '#4FC08D',
    category: 'Code',
    description: 'Vue.js component',
    defaultContent: '<template>\n  <div>\n    \n  </div>\n</template>\n\n<script>\nexport default {\n  name: "Component"\n}\n</script>\n\n<style scoped>\n</style>\n',
  },
  {
    id: 'svg',
    name: 'SVG File',
    extension: 'svg',
    icon: PenTool,
    color: '#FFB13B',
    category: 'Code',
    description: 'Scalable Vector Graphics',
    defaultContent: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">\n  \n</svg>\n',
  },

  // Spreadsheets
  {
    id: 'csv',
    name: 'CSV File',
    extension: 'csv',
    icon: FileSpreadsheet,
    color: '#22C55E',
    category: 'Data',
    description: 'Comma-separated values',
    defaultContent: 'column1,column2,column3\n',
  },
  {
    id: 'xlsx',
    name: 'Excel Spreadsheet',
    extension: 'xlsx',
    icon: FileSpreadsheet,
    color: '#217346',
    category: 'Data',
    description: 'Microsoft Excel file',
  },

  // Archives
  {
    id: 'zip',
    name: 'ZIP Archive',
    extension: 'zip',
    icon: FileArchive,
    color: '#F97316',
    category: 'Archives',
    description: 'Compressed archive',
  },
  {
    id: 'tar',
    name: 'TAR Archive',
    extension: 'tar',
    icon: FileArchive,
    color: '#F97316',
    category: 'Archives',
    description: 'Tape archive',
  },
  {
    id: 'gz',
    name: 'GZIP Archive',
    extension: 'gz',
    icon: FileArchive,
    color: '#F97316',
    category: 'Archives',
    description: 'GZIP compressed file',
  },

  // Design Files
  {
    id: 'fig',
    name: 'Figma File',
    extension: 'fig',
    icon: Layout,
    color: '#F24E1E',
    category: 'Design',
    description: 'Figma design file (placeholder)',
  },
  {
    id: 'sketch',
    name: 'Sketch File',
    extension: 'sketch',
    icon: Palette,
    color: '#F7B500',
    category: 'Design',
    description: 'Sketch design file (placeholder)',
  },

  // Media (placeholders)
  {
    id: 'png',
    name: 'PNG Image',
    extension: 'png',
    icon: Image,
    color: '#10B981',
    category: 'Media',
    description: 'PNG image (placeholder)',
  },
  {
    id: 'jpg',
    name: 'JPEG Image',
    extension: 'jpg',
    icon: Image,
    color: '#10B981',
    category: 'Media',
    description: 'JPEG image (placeholder)',
  },
  {
    id: 'gif',
    name: 'GIF Image',
    extension: 'gif',
    icon: Image,
    color: '#10B981',
    category: 'Media',
    description: 'GIF animation (placeholder)',
  },
  {
    id: 'mp3',
    name: 'MP3 Audio',
    extension: 'mp3',
    icon: Music,
    color: '#8B5CF6',
    category: 'Media',
    description: 'MP3 audio file (placeholder)',
  },
  {
    id: 'mp4',
    name: 'MP4 Video',
    extension: 'mp4',
    icon: Film,
    color: '#EF4444',
    category: 'Media',
    description: 'MP4 video file (placeholder)',
  },
]

export interface CreateFileDialogProps {
  isOpen: boolean
  onClose: () => void
  onCreateFile: (name: string, template: FileTemplate) => void
  onCreateFolder: (name: string) => void
}

export function CreateFileDialog({ isOpen, onClose, onCreateFile, onCreateFolder }: CreateFileDialogProps) {
  const { theme } = useDesktopStore()
  const [mode, setMode] = useState<'menu' | 'file' | 'folder'>('menu')
  const [selectedTemplate, setSelectedTemplate] = useState<FileTemplate | null>(null)
  const [fileName, setFileName] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  // Get unique categories
  const categories = [...new Set(FILE_TEMPLATES.map(t => t.category))]

  // Filter templates
  const filteredTemplates = FILE_TEMPLATES.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.extension.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !selectedCategory || template.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleClose = () => {
    setMode('menu')
    setSelectedTemplate(null)
    setFileName('')
    setSearchQuery('')
    setSelectedCategory(null)
    onClose()
  }

  const handleCreateFile = () => {
    if (selectedTemplate && fileName.trim()) {
      const name = fileName.includes('.') ? fileName : `${fileName}.${selectedTemplate.extension}`
      onCreateFile(name, selectedTemplate)
      handleClose()
    }
  }

  const handleCreateFolder = () => {
    if (fileName.trim()) {
      onCreateFolder(fileName)
      handleClose()
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClick={handleClose}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

        {/* Dialog */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-[700px] max-h-[600px] rounded-2xl overflow-hidden shadow-2xl flex"
          style={{
            background: theme === 'dark' ? 'rgba(20, 20, 30, 0.98)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
          }}
        >
          {/* Sidebar */}
          <div
            className="w-48 shrink-0 border-r flex flex-col"
            style={{
              borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
              background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
            }}
          >
            {/* Header */}
            <div className="p-4 border-b" style={{ borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)' }}>
              <h2 className="text-lg font-semibold" style={{ color: theme === 'dark' ? 'white' : 'black' }}>
                Create New
              </h2>
            </div>

            {/* Main options */}
            <div className="p-2 space-y-1">
              <button
                onClick={() => setMode('folder')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
                style={{
                  background: mode === 'folder' ? (theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)') : 'transparent',
                  color: theme === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)',
                }}
              >
                <FolderPlus className="w-4 h-4" style={{ color: '#F59E0B' }} />
                New Folder
              </button>
              <button
                onClick={() => setMode('file')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
                style={{
                  background: mode === 'file' ? (theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)') : 'transparent',
                  color: theme === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)',
                }}
              >
                <FilePlus className="w-4 h-4" style={{ color: '#6366F1' }} />
                New File
              </button>
            </div>

            {/* Categories (only show in file mode) */}
            {mode === 'file' && (
              <div className="flex-1 overflow-y-auto p-2 border-t" style={{ borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)' }}>
                <div className="text-xs font-medium uppercase px-3 py-2" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}>
                  Categories
                </div>
                {categories.map(category => {
                  const count = FILE_TEMPLATES.filter(t => t.category === category).length
                  return (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(selectedCategory === category ? null : category)}
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs transition-colors"
                      style={{
                        background: selectedCategory === category ? (theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)') : 'transparent',
                        color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                      }}
                    >
                      <span>{category}</span>
                      <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}>{count}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)' }}
            >
              <h3 className="font-medium" style={{ color: theme === 'dark' ? 'white' : 'black' }}>
                {mode === 'menu' && 'Choose Type'}
                {mode === 'folder' && 'Create New Folder'}
                {mode === 'file' && 'Choose File Type'}
              </h3>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)' }} />
              </button>
            </div>

            {/* Menu Mode */}
            {mode === 'menu' && (
              <div className="flex-1 flex items-center justify-center p-8">
                <div className="flex gap-8">
                  <motion.button
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setMode('folder')}
                    className="flex flex-col items-center gap-4 p-8 rounded-2xl transition-colors"
                    style={{
                      background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                      border: `2px solid ${theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'}`,
                    }}
                  >
                    <div
                      className="w-20 h-20 rounded-2xl flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' }}
                    >
                      <FolderPlus className="w-10 h-10 text-white" />
                    </div>
                    <span className="font-medium" style={{ color: theme === 'dark' ? 'white' : 'black' }}>New Folder</span>
                    <span className="text-xs text-center max-w-32" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                      Create a new folder to organize your files
                    </span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setMode('file')}
                    className="flex flex-col items-center gap-4 p-8 rounded-2xl transition-colors"
                    style={{
                      background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                      border: `2px solid ${theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'}`,
                    }}
                  >
                    <div
                      className="w-20 h-20 rounded-2xl flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' }}
                    >
                      <FilePlus className="w-10 h-10 text-white" />
                    </div>
                    <span className="font-medium" style={{ color: theme === 'dark' ? 'white' : 'black' }}>New File</span>
                    <span className="text-xs text-center max-w-32" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                      Create a new file from templates
                    </span>
                  </motion.button>
                </div>
              </div>
            )}

            {/* Folder Mode */}
            {mode === 'folder' && (
              <div className="flex-1 p-6">
                <div className="space-y-4">
                  <div
                    className="flex items-center gap-4 p-4 rounded-xl"
                    style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}
                  >
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' }}
                    >
                      <Folder className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                        placeholder="Untitled Folder"
                        className="w-full bg-transparent outline-none text-lg font-medium"
                        style={{ color: theme === 'dark' ? 'white' : 'black' }}
                        autoFocus
                      />
                      <p className="text-xs mt-1" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}>
                        Enter a name for the new folder
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* File Mode - Template Selection */}
            {mode === 'file' && !selectedTemplate && (
              <>
                {/* Search */}
                <div
                  className="flex items-center gap-2 px-4 py-2 mx-4 mt-3 rounded-lg"
                  style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}
                >
                  <FileText className="w-4 h-4 shrink-0" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search file types..."
                    className="flex-1 bg-transparent outline-none text-sm"
                    style={{ color: theme === 'dark' ? 'white' : 'black' }}
                    autoFocus
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')}>
                      <X className="w-3 h-3" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)' }} />
                    </button>
                  )}
                </div>

                {/* Templates Grid */}
                <div className="flex-1 overflow-y-auto p-4">
                  <div className="grid grid-cols-3 gap-2">
                    {filteredTemplates.map((template) => {
                      const Icon = template.icon
                      return (
                        <motion.button
                          key={template.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setSelectedTemplate(template)
                            setFileName(`Untitled`)
                          }}
                          className="flex items-center gap-3 p-3 rounded-xl text-left transition-colors"
                          style={{
                            background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                            border: `1px solid ${theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}`,
                          }}
                        >
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: `${template.color}20` }}
                          >
                            <Icon className="w-5 h-5" style={{ color: template.color }} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate" style={{ color: theme === 'dark' ? 'white' : 'black' }}>
                              {template.name}
                            </p>
                            <p className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}>
                              .{template.extension}
                            </p>
                          </div>
                        </motion.button>
                      )
                    })}
                  </div>
                </div>
              </>
            )}

            {/* File Mode - Name Input */}
            {mode === 'file' && selectedTemplate && (
              <div className="flex-1 p-6">
                <div className="space-y-4">
                  {/* Selected Template */}
                  <div
                    className="flex items-center gap-4 p-4 rounded-xl"
                    style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}
                  >
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center"
                      style={{ background: `${selectedTemplate.color}20` }}
                    >
                      <selectedTemplate.icon className="w-7 h-7" style={{ color: selectedTemplate.color }} />
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                        placeholder={`Untitled.${selectedTemplate.extension}`}
                        className="w-full bg-transparent outline-none text-lg font-medium"
                        style={{ color: theme === 'dark' ? 'white' : 'black' }}
                        autoFocus
                      />
                      <p className="text-xs mt-1" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}>
                        {selectedTemplate.description} • .{selectedTemplate.extension}
                      </p>
                    </div>
                  </div>

                  {/* Change Template Button */}
                  <button
                    onClick={() => setSelectedTemplate(null)}
                    className="text-sm hover:underline"
                    style={{ color: '#6366F1' }}
                  >
                    ← Choose a different file type
                  </button>
                </div>
              </div>
            )}

            {/* Footer */}
            {(mode === 'folder' || selectedTemplate) && (
              <div
                className="flex items-center justify-end gap-3 px-4 py-3 border-t"
                style={{ borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)' }}
              >
                <button
                  onClick={() => {
                    if (mode === 'file' && selectedTemplate) {
                      setSelectedTemplate(null)
                    } else {
                      setMode('menu')
                    }
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  style={{
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)',
                  }}
                >
                  Back
                </button>
                <button
                  onClick={mode === 'folder' ? handleCreateFolder : handleCreateFile}
                  disabled={!fileName.trim()}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-opacity disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                  }}
                >
                  <Check className="w-4 h-4" />
                  Create {mode === 'folder' ? 'Folder' : 'File'}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
