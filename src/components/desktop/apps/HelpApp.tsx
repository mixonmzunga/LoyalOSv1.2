'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, BookOpen, ChevronRight, ExternalLink, HelpCircle, MessageCircle, Phone, Mail, Video, FileText, Clock, Star } from 'lucide-react'

interface HelpTopic {
  id: string
  title: string
  description: string
  category: string
  icon: React.ComponentType<{ className?: string }>
}

const HELP_TOPICS: HelpTopic[] = [
  { id: '1', title: 'Getting Started', description: 'Learn the basics of LoyalOS', category: 'Basics', icon: BookOpen },
  { id: '2', title: 'Desktop Navigation', description: 'How to navigate the desktop', category: 'Basics', icon: HelpCircle },
  { id: '3', title: 'File Management', description: 'Organize your files and folders', category: 'Files', icon: FileText },
  { id: '4', title: 'System Settings', description: 'Customize your experience', category: 'Settings', icon: HelpCircle },
  { id: '5', title: 'Keyboard Shortcuts', description: 'Speed up your workflow', category: 'Tips', icon: Clock },
  { id: '6', title: 'Troubleshooting', description: 'Common issues and solutions', category: 'Support', icon: HelpCircle },
]

const FAQ = [
  { q: 'How do I change my wallpaper?', a: 'Right-click on the desktop and select "Change Wallpaper" from the context menu.' },
  { q: 'How do I open an application?', a: 'Click the app icon in the taskbar or press the Windows key to open the launcher.' },
  { q: 'How do I create a new folder?', a: 'Right-click on the desktop or in a folder and select "New Folder".' },
  { q: 'How do I switch between dark and light mode?', a: 'Open Settings and go to Appearance, or right-click the desktop and select the theme option.' },
]

export function HelpApp() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTopic, setSelectedTopic] = useState<HelpTopic | null>(null)
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null)

  const filteredTopics = HELP_TOPICS.filter(topic =>
    topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const contactOptions = [
    { id: 'chat', label: 'Live Chat', icon: MessageCircle, color: '#8B5CF6' },
    { id: 'phone', label: 'Phone Support', icon: Phone, color: '#10B981' },
    { id: 'email', label: 'Email Us', icon: Mail, color: '#3B82F6' },
    { id: 'video', label: 'Video Tutorial', icon: Video, color: '#EF4444' },
  ]

  return (
    <div className="flex h-full bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-800 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-orange-500" />
            Help Center
          </h2>
        </div>

        {/* Search */}
        <div className="p-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-lg">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search help..."
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
            />
          </div>
        </div>

        {/* Topics list */}
        <div className="flex-1 overflow-y-auto px-2">
          <div className="text-xs text-gray-500 uppercase px-2 py-2">Topics</div>
          {filteredTopics.map((topic) => (
            <motion.button
              key={topic.id}
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              onClick={() => setSelectedTopic(topic)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left ${
                selectedTopic?.id === topic.id ? 'bg-gray-800' : ''
              }`}
            >
              <topic.icon className="w-4 h-4 text-orange-500" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{topic.title}</p>
                <p className="text-xs text-gray-500 truncate">{topic.category}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </motion.button>
          ))}
        </div>

        {/* Quick contact */}
        <div className="p-3 border-t border-gray-800">
          <p className="text-xs text-gray-500 mb-2">Need more help?</p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium"
          >
            Contact Support
          </motion.button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedTopic ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                <selectedTopic.icon className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">{selectedTopic.title}</h2>
                <p className="text-gray-400 text-sm">{selectedTopic.category}</p>
              </div>
            </div>

            <div className="prose prose-invert max-w-none">
              <p className="text-gray-300">
                {selectedTopic.description}. This guide will help you understand how to use this feature effectively.
              </p>

              <h3 className="text-white font-medium mt-6 mb-3">Quick Steps</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-300">
                <li>Open the application from the launcher</li>
                <li>Navigate to the settings panel</li>
                <li>Configure your preferences</li>
                <li>Save your changes</li>
              </ol>

              <div className="mt-6 p-4 bg-gray-800/50 rounded-xl">
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span>Tip: You can use keyboard shortcuts to speed up your workflow!</span>
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          <div>
            {/* Welcome section */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center">
                <HelpCircle className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">How can we help you?</h2>
              <p className="text-gray-400 mt-2">Search for topics or browse categories below</p>
            </div>

            {/* Contact options */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              {contactOptions.map((option) => (
                <motion.button
                  key={option.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-col items-center gap-2 p-4 bg-gray-800/50 rounded-xl hover:bg-gray-800"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: option.color + '20' }}
                  >
                    <option.icon className="w-6 h-6" style={{ color: option.color }} />
                  </div>
                  <span className="text-sm text-white">{option.label}</span>
                </motion.button>
              ))}
            </div>

            {/* FAQ */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Frequently Asked Questions</h3>
              <div className="space-y-3">
                {FAQ.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-800/50 rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedFaq(expandedFaq === item.q ? null : item.q)}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <span className="text-white font-medium">{item.q}</span>
                      <ChevronRight
                        className={`w-5 h-5 text-gray-400 transition-transform ${
                          expandedFaq === item.q ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                    {expandedFaq === item.q && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="px-4 pb-4"
                      >
                        <p className="text-gray-400">{item.a}</p>
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
