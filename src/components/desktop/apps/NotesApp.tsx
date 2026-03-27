'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Trash2, Pin, MoreHorizontal } from 'lucide-react'

interface Note {
  id: string
  title: string
  content: string
  createdAt: Date
  pinned: boolean
  color: string
}

const COLORS = ['#FEF3C7', '#DBEAFE', '#FCE7F3', '#D1FAE5', '#E0E7FF', '#FED7AA']

export function NotesApp() {
  const [notes, setNotes] = useState<Note[]>([
    { id: '1', title: 'Welcome to Notes', content: 'Start writing your thoughts...', createdAt: new Date(), pinned: true, color: '#FEF3C7' },
    { id: '2', title: 'Shopping List', content: '- Milk\n- Eggs\n- Bread\n- Butter', createdAt: new Date(Date.now() - 86400000), pinned: false, color: '#DBEAFE' },
    { id: '3', title: 'Meeting Notes', content: 'Discuss project timeline and deliverables', createdAt: new Date(Date.now() - 172800000), pinned: false, color: '#FCE7F3' },
  ])
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [editContent, setEditContent] = useState('')

  const createNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'New Note',
      content: '',
      createdAt: new Date(),
      pinned: false,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }
    setNotes([newNote, ...notes])
    setSelectedNote(newNote)
    setEditContent('')
  }

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(notes.map(note => note.id === id ? { ...note, ...updates } : note))
    if (selectedNote?.id === id) {
      setSelectedNote({ ...selectedNote, ...updates })
    }
  }

  const deleteNote = (id: string) => {
    setNotes(notes.filter(note => note.id !== id))
    if (selectedNote?.id === id) {
      setSelectedNote(null)
    }
  }

  const togglePin = (id: string) => {
    const note = notes.find(n => n.id === id)
    if (note) {
      updateNote(id, { pinned: !note.pinned })
    }
  }

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1
    return b.createdAt.getTime() - a.createdAt.getTime()
  })

  const formatDate = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / 86400000)
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    return date.toLocaleDateString()
  }

  return (
    <div className="flex h-full bg-gray-900">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-800 flex flex-col">
        {/* Search */}
        <div className="p-3 border-b border-gray-800">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-lg">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
            />
          </div>
        </div>

        {/* Notes list */}
        <div className="flex-1 overflow-y-auto">
          {sortedNotes.map((note) => (
            <motion.button
              key={note.id}
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              onClick={() => {
                setSelectedNote(note)
                setEditContent(note.content)
              }}
              className={`w-full p-3 text-left border-b border-gray-800 transition-colors ${
                selectedNote?.id === note.id ? 'bg-gray-800' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {note.pinned && <Pin className="w-3 h-3 text-orange-500" />}
                    <p className="text-sm font-medium text-white truncate">{note.title}</p>
                  </div>
                  <p className="text-xs text-gray-400 truncate mt-1">{note.content || 'No content'}</p>
                  <p className="text-xs text-gray-500 mt-1">{formatDate(note.createdAt)}</p>
                </div>
                <div
                  className="w-3 h-3 rounded-full shrink-0 mt-1"
                  style={{ backgroundColor: note.color }}
                />
              </div>
            </motion.button>
          ))}
        </div>

        {/* New note button */}
        <div className="p-3 border-t border-gray-800">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={createNote}
            className="w-full flex items-center justify-center gap-2 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Note
          </motion.button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col">
        {selectedNote ? (
          <>
            {/* Editor header */}
            <div className="flex items-center justify-between p-3 border-b border-gray-800">
              <input
                type="text"
                value={selectedNote.title}
                onChange={(e) => updateNote(selectedNote.id, { title: e.target.value })}
                className="text-lg font-medium text-white bg-transparent outline-none flex-1"
              />
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => togglePin(selectedNote.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    selectedNote.pinned ? 'text-orange-500 bg-orange-500/20' : 'text-gray-400 hover:bg-gray-800'
                  }`}
                >
                  <Pin className="w-4 h-4" />
                </motion.button>
                <div className="flex gap-1">
                  {COLORS.map((color) => (
                    <motion.button
                      key={color}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => updateNote(selectedNote.id, { color })}
                      className={`w-5 h-5 rounded-full border-2 ${
                        selectedNote.color === color ? 'border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => deleteNote(selectedNote.id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-800 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Editor content */}
            <div className="flex-1 p-4" style={{ backgroundColor: selectedNote.color + '10' }}>
              <textarea
                value={editContent}
                onChange={(e) => {
                  setEditContent(e.target.value)
                  updateNote(selectedNote.id, { content: e.target.value })
                }}
                placeholder="Start writing..."
                className="w-full h-full text-gray-200 bg-transparent outline-none resize-none placeholder-gray-500"
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <p className="text-lg">Select a note or create a new one</p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={createNote}
                className="mt-4 flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium mx-auto"
              >
                <Plus className="w-4 h-4" />
                New Note
              </motion.button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
