'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Inbox, Send, Star, Trash2, Search, Plus, Reply, Forward, MoreHorizontal, Paperclip, Image } from 'lucide-react'

interface Email {
  id: string
  from: string
  email: string
  subject: string
  preview: string
  body: string
  date: string
  read: boolean
  starred: boolean
  folder: 'inbox' | 'sent' | 'starred' | 'trash'
}

const SAMPLE_EMAILS: Email[] = [
  { id: '1', from: 'John Smith', email: 'john@example.com', subject: 'Meeting Tomorrow', preview: 'Hey, just wanted to confirm our meeting...', body: 'Hey,\n\nJust wanted to confirm our meeting tomorrow at 2 PM. Let me know if that still works for you.\n\nBest,\nJohn', date: '10:30 AM', read: false, starred: true, folder: 'inbox' },
  { id: '2', from: 'Sarah Johnson', email: 'sarah@company.com', subject: 'Project Update', preview: 'The latest project updates are ready...', body: 'Hi,\n\nThe latest project updates are ready for your review. Please check the attached document.\n\nThanks,\nSarah', date: '9:15 AM', read: true, starred: false, folder: 'inbox' },
  { id: '3', from: 'Mike Wilson', email: 'mike@startup.io', subject: 'Partnership Proposal', preview: 'I would like to discuss a potential partnership...', body: 'Hello,\n\nI would like to discuss a potential partnership between our companies. Are you available for a call this week?\n\nRegards,\nMike', date: 'Yesterday', read: true, starred: true, folder: 'inbox' },
  { id: '4', from: 'Newsletter', email: 'news@tech.com', subject: 'Weekly Tech Digest', preview: 'Your weekly roundup of tech news...', body: 'Your weekly roundup of tech news and updates...', date: 'Yesterday', read: true, starred: false, folder: 'inbox' },
  { id: '5', from: 'HR Department', email: 'hr@company.com', subject: 'Benefits Update', preview: 'Important information about your benefits...', body: 'Dear Employee,\n\nPlease find attached the updated benefits information for this year.\n\nHR Team', date: '2 days ago', read: false, starred: false, folder: 'inbox' },
]

export function MailApp() {
  const [emails, setEmails] = useState(SAMPLE_EMAILS)
  const [selectedFolder, setSelectedFolder] = useState<'inbox' | 'sent' | 'starred' | 'trash'>('inbox')
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const folders = [
    { id: 'inbox' as const, label: 'Inbox', icon: Inbox, count: emails.filter(e => e.folder === 'inbox' && !e.read).length },
    { id: 'sent' as const, label: 'Sent', icon: Send, count: 0 },
    { id: 'starred' as const, label: 'Starred', icon: Star, count: emails.filter(e => e.starred).length },
    { id: 'trash' as const, label: 'Trash', icon: Trash2, count: 0 },
  ]

  const filteredEmails = emails.filter(email => {
    if (selectedFolder === 'starred') return email.starred
    return email.folder === selectedFolder
  }).filter(email =>
    email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.from.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const markAsRead = (id: string) => {
    setEmails(emails.map(e => e.id === id ? { ...e, read: true } : e))
  }

  const toggleStar = (id: string) => {
    setEmails(emails.map(e => e.id === id ? { ...e, starred: !e.starred } : e))
  }

  return (
    <div className="flex h-full bg-gray-900">
      {/* Sidebar */}
      <div className="w-56 border-r border-gray-800 flex flex-col shrink-0">
        {/* Compose button */}
        <div className="p-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium"
          >
            <Plus className="w-4 h-4" />
            Compose
          </motion.button>
        </div>

        {/* Folders */}
        <div className="flex-1 px-2">
          {folders.map((folder) => (
            <motion.button
              key={folder.id}
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              onClick={() => setSelectedFolder(folder.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl mb-1 ${
                selectedFolder === folder.id ? 'bg-gray-800' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <folder.icon className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-white">{folder.label}</span>
              </div>
              {folder.count > 0 && (
                <span className="text-xs bg-orange-500 text-white px-1.5 py-0.5 rounded-full">
                  {folder.count}
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Email list */}
      <div className="w-80 border-r border-gray-800 flex flex-col shrink-0">
        {/* Search */}
        <div className="p-3 border-b border-gray-800">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-lg">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search emails..."
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
            />
          </div>
        </div>

        {/* Email list */}
        <div className="flex-1 overflow-y-auto">
          {filteredEmails.map((email) => (
            <motion.button
              key={email.id}
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
              onClick={() => {
                setSelectedEmail(email)
                markAsRead(email.id)
              }}
              className={`w-full p-3 text-left border-b border-gray-800 ${
                selectedEmail?.id === email.id ? 'bg-gray-800' : ''
              } ${!email.read ? 'bg-gray-800/50' : ''}`}
            >
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm truncate ${!email.read ? 'font-semibold text-white' : 'text-gray-300'}`}>
                      {email.from}
                    </p>
                    <span className="text-xs text-gray-500 shrink-0">{email.date}</span>
                  </div>
                  <p className={`text-sm truncate ${!email.read ? 'font-medium text-white' : 'text-gray-400'}`}>
                    {email.subject}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-1">{email.preview}</p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={(e) => { e.stopPropagation(); toggleStar(email.id) }}
                  className="shrink-0"
                >
                  <Star className={`w-4 h-4 ${email.starred ? 'text-yellow-500 fill-yellow-500' : 'text-gray-600'}`} />
                </motion.button>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Email content */}
      <div className="flex-1 flex flex-col">
        {selectedEmail ? (
          <>
            {/* Email header */}
            <div className="p-4 border-b border-gray-800 shrink-0">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">{selectedEmail.subject}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-medium">
                      {selectedEmail.from[0]}
                    </div>
                    <div>
                      <p className="text-sm text-white">{selectedEmail.from}</p>
                      <p className="text-xs text-gray-400">{selectedEmail.email}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => toggleStar(selectedEmail.id)}
                    className="p-2 text-gray-400 hover:text-white"
                  >
                    <Star className={`w-5 h-5 ${selectedEmail.starred ? 'text-yellow-500 fill-yellow-500' : ''}`} />
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                    <Reply className="w-5 h-5" />
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                    <Forward className="w-5 h-5" />
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                    <Trash2 className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Email body */}
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-300 whitespace-pre-wrap">{selectedEmail.body}</p>
              </div>
            </div>

            {/* Reply box */}
            <div className="p-4 border-t border-gray-800 shrink-0">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Write a reply..."
                  className="flex-1 px-4 py-2.5 bg-gray-800 rounded-xl text-white placeholder-gray-500 outline-none"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2.5 bg-orange-500 text-white rounded-xl"
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <Inbox className="w-16 h-16 mx-auto mb-4" />
              <p>Select an email to read</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
