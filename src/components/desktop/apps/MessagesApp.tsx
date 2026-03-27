'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Paperclip, Image, Smile, Phone, Video, MoreVertical, Search, Plus } from 'lucide-react'

interface Message {
  id: string
  sender: 'me' | 'other'
  text: string
  time: string
  read: boolean
}

interface Conversation {
  id: string
  name: string
  avatar: string
  lastMessage: string
  time: string
  unread: number
  online: boolean
  messages: Message[]
}

const SAMPLE_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    name: 'Alex Thompson',
    avatar: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    lastMessage: 'Hey! Are you coming to the party tonight?',
    time: '2m ago',
    unread: 2,
    online: true,
    messages: [
      { id: '1', sender: 'other', text: 'Hey! How are you?', time: '10:30 AM', read: true },
      { id: '2', sender: 'me', text: "I'm good! Just finished work.", time: '10:32 AM', read: true },
      { id: '3', sender: 'other', text: 'Nice! Are you coming to the party tonight?', time: '10:35 AM', read: false },
      { id: '4', sender: 'other', text: 'Hey! Are you coming to the party tonight?', time: '10:36 AM', read: false },
    ]
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    avatar: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    lastMessage: 'The project looks great! 👍',
    time: '1h ago',
    unread: 0,
    online: false,
    messages: [
      { id: '1', sender: 'me', text: 'Check out the new project', time: '9:00 AM', read: true },
      { id: '2', sender: 'other', text: 'The project looks great! 👍', time: '9:15 AM', read: true },
    ]
  },
  {
    id: '3',
    name: 'Tech Group',
    avatar: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    lastMessage: 'Mike: Anyone want to grab lunch?',
    time: '3h ago',
    unread: 5,
    online: true,
    messages: [
      { id: '1', sender: 'other', text: 'Good morning team!', time: '7:00 AM', read: true },
      { id: '2', sender: 'other', text: 'Anyone want to grab lunch?', time: '7:30 AM', read: false },
    ]
  },
  {
    id: '4',
    name: 'Mom',
    avatar: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    lastMessage: "Don't forget to call grandma!",
    time: 'Yesterday',
    unread: 0,
    online: false,
    messages: [
      { id: '1', sender: 'other', text: "Hi sweetie! How's everything?", time: 'Yesterday', read: true },
      { id: '2', sender: 'me', text: "Everything's great mom!", time: 'Yesterday', read: true },
      { id: '3', sender: 'other', text: "Don't forget to call grandma!", time: 'Yesterday', read: true },
    ]
  },
]

export function MessagesApp() {
  const [conversations, setConversations] = useState(SAMPLE_CONVERSATIONS)
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredConversations = conversations.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return

    const message: Message = {
      id: Date.now().toString(),
      sender: 'me',
      text: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    }

    setConversations(conversations.map(c => 
      c.id === selectedConversation.id 
        ? { ...c, messages: [...c.messages, message], lastMessage: newMessage }
        : c
    ))
    setSelectedConversation({ ...selectedConversation, messages: [...selectedConversation.messages, message] })
    setNewMessage('')
  }

  return (
    <div className="flex h-full bg-gray-900">
      {/* Conversations list */}
      <div className="w-72 border-r border-gray-800 flex flex-col shrink-0">
        {/* Header */}
        <div className="p-3 border-b border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white">Messages</h2>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 text-gray-400 hover:text-white"
            >
              <Plus className="w-5 h-5" />
            </motion.button>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-lg">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..."
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conv) => (
            <motion.button
              key={conv.id}
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
              onClick={() => setSelectedConversation(conv)}
              className={`w-full p-3 text-left border-b border-gray-800 transition-colors ${
                selectedConversation?.id === conv.id ? 'bg-gray-800' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-medium"
                    style={{ background: conv.avatar }}
                  >
                    {conv.name[0]}
                  </div>
                  {conv.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-white truncate">{conv.name}</p>
                    <span className="text-xs text-gray-500">{conv.time}</span>
                  </div>
                  <p className="text-sm text-gray-400 truncate">{conv.lastMessage}</p>
                </div>
                {conv.unread > 0 && (
                  <span className="w-5 h-5 bg-orange-500 rounded-full text-white text-xs flex items-center justify-center">
                    {conv.unread}
                  </span>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* Chat header */}
            <div className="flex items-center justify-between p-3 border-b border-gray-800 shrink-0">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                  style={{ background: selectedConversation.avatar }}
                >
                  {selectedConversation.name[0]}
                </div>
                <div>
                  <p className="font-medium text-white">{selectedConversation.name}</p>
                  <p className="text-xs text-gray-400">
                    {selectedConversation.online ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                  <Phone className="w-5 h-5" />
                </motion.button>
                <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                  <Video className="w-5 h-5" />
                </motion.button>
                <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                  <MoreVertical className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence>
                {selectedConversation.messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                        msg.sender === 'me'
                          ? 'bg-orange-500 text-white rounded-br-sm'
                          : 'bg-gray-800 text-white rounded-bl-sm'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <p className={`text-xs mt-1 ${msg.sender === 'me' ? 'text-orange-200' : 'text-gray-400'}`}>
                        {msg.time}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-800 shrink-0">
              <div className="flex items-center gap-2">
                <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                  <Paperclip className="w-5 h-5" />
                </motion.button>
                <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                  <Image className="w-5 h-5" />
                </motion.button>
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type a message..."
                    className="w-full px-4 py-2.5 bg-gray-800 rounded-full text-white placeholder-gray-500 outline-none"
                  />
                </div>
                <motion.button whileHover={{ scale: 1.1 }} className="p-2 text-gray-400 hover:text-white">
                  <Smile className="w-5 h-5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={sendMessage}
                  className="p-2.5 bg-orange-500 text-white rounded-full"
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-800 flex items-center justify-center">
                <Send className="w-8 h-8" />
              </div>
              <p>Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
