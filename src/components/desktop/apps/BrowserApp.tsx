'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef, useCallback, useEffect } from 'react'
import { 
  ArrowLeft, 
  ArrowRight, 
  RotateCw, 
  Home, 
  Star, 
  StarOff,
  Plus, 
  X, 
  Search, 
  Lock, 
  Unlock,
  MoreVertical,
  Download,
  Share2,
  Bookmark,
  History,
  Settings,
  ZoomIn,
  ZoomOut,
  Globe,
  Trash2,
  Shield,
  ExternalLink,
  AlertCircle,
  Menu,
  User
} from 'lucide-react'

interface HistoryItem {
  url: string
  title: string
  timestamp: number
}

interface Tab {
  id: string
  title: string
  url: string
  favicon: string
  isLoading: boolean
  isSecure: boolean
  history: string[]
  historyIndex: number
  error: string | null
}

interface Bookmark {
  id: string
  title: string
  url: string
  favicon?: string
}

// Speed Dial links - Opera Mini style
const SPEED_DIAL = [
  { id: '1', title: 'Google', url: 'https://www.google.com', icon: 'G', color: '#4285F4', bgColor: '#EA4335' },
  { id: '2', title: 'YouTube', url: 'https://www.youtube.com', icon: '▶', color: '#fff', bgColor: '#FF0000' },
  { id: '3', title: 'Facebook', url: 'https://www.facebook.com', icon: 'f', color: '#fff', bgColor: '#1877F2' },
  { id: '4', title: 'Twitter', url: 'https://twitter.com', icon: '𝕏', color: '#fff', bgColor: '#000000' },
  { id: '5', title: 'Instagram', url: 'https://www.instagram.com', icon: '◉', color: '#fff', bgColor: '#E4405F' },
  { id: '6', title: 'Wikipedia', url: 'https://www.wikipedia.org', icon: 'W', color: '#fff', bgColor: '#636363' },
  { id: '7', title: 'Reddit', url: 'https://www.reddit.com', icon: '⟡', color: '#fff', bgColor: '#FF4500' },
  { id: '8', title: 'Amazon', url: 'https://www.amazon.com', icon: 'a', color: '#fff', bgColor: '#FF9900' },
]

// Sites that work well in iframes
const IFRAME_FRIENDLY_SITES = [
  'wikipedia.org',
  'archive.org',
]

// Opera brand color
const OPERA_RED = '#FF1B2D'

export function BrowserApp() {
  const [tabs, setTabs] = useState<Tab[]>([
    { 
      id: '1', 
      title: 'New Tab', 
      url: '', 
      favicon: '',
      isLoading: false, 
      isSecure: false,
      history: [],
      historyIndex: -1,
      error: null
    }
  ])
  const [activeTabId, setActiveTabId] = useState('1')
  const [inputUrl, setInputUrl] = useState('')
  const [isInputFocused, setIsInputFocused] = useState(false)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('loyalos-bookmarks')
      return saved ? JSON.parse(saved) : []
    }
    return []
  })
  const [historyList, setHistoryList] = useState<HistoryItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('loyalos-history')
      return saved ? JSON.parse(saved) : []
    }
    return []
  })
  const [showBookmarks, setShowBookmarks] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [showTabOverview, setShowTabOverview] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [zoom, setZoom] = useState(100)
  const inputRef = useRef<HTMLInputElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0]

  // Save bookmarks to localStorage
  useEffect(() => {
    localStorage.setItem('loyalos-bookmarks', JSON.stringify(bookmarks))
  }, [bookmarks])

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('loyalos-history', JSON.stringify(historyList))
  }, [historyList])

  // Get favicon from URL
  const getFavicon = (url: string): string => {
    try {
      const domain = new URL(url).hostname
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    } catch {
      return ''
    }
  }

  // Extract domain from URL for display
  const getDomain = (url: string): string => {
    try {
      return new URL(url).hostname.replace('www.', '')
    } catch {
      return url
    }
  }

  // Check if URL can be embedded in iframe
  const canEmbed = (url: string): boolean => {
    try {
      const domain = new URL(url).hostname.replace('www.', '')
      return IFRAME_FRIENDLY_SITES.some(site => domain.includes(site))
    } catch {
      return false
    }
  }

  // Create new tab
  const createNewTab = useCallback(() => {
    const newId = Date.now().toString()
    const newTab: Tab = {
      id: newId,
      title: 'New Tab',
      url: '',
      favicon: '',
      isLoading: false,
      isSecure: false,
      history: [],
      historyIndex: -1,
      error: null
    }
    setTabs(prev => [...prev, newTab])
    setActiveTabId(newId)
    setInputUrl('')
    setSearchQuery('')
    setShowTabOverview(false)
  }, [])

  // Close tab
  const closeTab = useCallback((tabId: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setTabs(prev => {
      if (prev.length === 1) {
        return [{ 
          id: Date.now().toString(), 
          title: 'New Tab', 
          url: '', 
          favicon: '',
          isLoading: false,
          isSecure: false,
          history: [],
          historyIndex: -1,
          error: null
        }]
      }
      return prev.filter(t => t.id !== tabId)
    })
    if (activeTabId === tabId) {
      const remainingTabs = tabs.filter(t => t.id !== tabId)
      if (remainingTabs.length > 0) {
        setActiveTabId(remainingTabs[remainingTabs.length - 1].id)
      }
    }
  }, [activeTabId, tabs])

  // Navigate to URL
  const navigateTo = useCallback((url: string, addToHistory = true) => {
    let finalUrl = url.trim()
    
    // Handle search queries
    if (!finalUrl.includes('.') && finalUrl.length > 0) {
      finalUrl = `https://www.google.com/search?q=${encodeURIComponent(finalUrl)}`
    } else if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://') && finalUrl.length > 0) {
      finalUrl = 'https://' + finalUrl
    }

    if (!finalUrl) return

    const isSecure = finalUrl.startsWith('https://')
    const canBeEmbedded = canEmbed(finalUrl)
    
    setTabs(prev => prev.map(tab => {
      if (tab.id !== activeTabId) return tab
      
      const newHistory = addToHistory ? [...tab.history.slice(0, tab.historyIndex + 1), finalUrl] : tab.history
      const newIndex = addToHistory ? newHistory.length - 1 : tab.historyIndex
      
      return { 
        ...tab, 
        url: finalUrl, 
        isLoading: canBeEmbedded, 
        isSecure, 
        title: getDomain(finalUrl),
        favicon: getFavicon(finalUrl),
        history: newHistory,
        historyIndex: newIndex,
        error: canBeEmbedded ? null : 'This site cannot be displayed in an embedded frame. Click to open in a new tab.'
      }
    }))
    setInputUrl(finalUrl)
    setSearchQuery('')

    // Add to browsing history
    if (addToHistory) {
      setHistoryList(prev => [
        { url: finalUrl, title: getDomain(finalUrl), timestamp: Date.now() },
        ...prev.slice(0, 99)
      ])
    }
  }, [activeTabId])

  // Go back in history
  const goBack = useCallback(() => {
    const tab = tabs.find(t => t.id === activeTabId)
    if (!tab || tab.historyIndex <= 0) return
    
    const newIndex = tab.historyIndex - 1
    const newUrl = tab.history[newIndex]
    
    setTabs(prev => prev.map(t => 
      t.id === activeTabId 
        ? { ...t, url: newUrl, historyIndex: newIndex, title: getDomain(newUrl), favicon: getFavicon(newUrl), isLoading: canEmbed(newUrl), error: canEmbed(newUrl) ? null : t.error }
        : t
    ))
    setInputUrl(newUrl)
  }, [activeTabId, tabs])

  // Go forward in history
  const goForward = useCallback(() => {
    const tab = tabs.find(t => t.id === activeTabId)
    if (!tab || tab.historyIndex >= tab.history.length - 1) return
    
    const newIndex = tab.historyIndex + 1
    const newUrl = tab.history[newIndex]
    
    setTabs(prev => prev.map(t => 
      t.id === activeTabId 
        ? { ...t, url: newUrl, historyIndex: newIndex, title: getDomain(newUrl), favicon: getFavicon(newUrl), isLoading: canEmbed(newUrl), error: canEmbed(newUrl) ? null : t.error }
        : t
    ))
    setInputUrl(newUrl)
  }, [activeTabId, tabs])

  // Refresh page
  const refresh = useCallback(() => {
    if (!activeTab.url) return
    
    setTabs(prev => prev.map(t => 
      t.id === activeTabId 
        ? { ...t, isLoading: true, error: null }
        : t
    ))
    
    if (iframeRef.current) {
      iframeRef.current.src = activeTab.url
    }
  }, [activeTab.url, activeTabId])

  // Go home
  const goHome = useCallback(() => {
    setTabs(prev => prev.map(t => 
      t.id === activeTabId 
        ? { ...t, url: '', title: 'New Tab', favicon: '', error: null }
        : t
    ))
    setInputUrl('')
    setSearchQuery('')
  }, [activeTabId])

  // Toggle bookmark
  const toggleBookmark = useCallback(() => {
    const isBookmarked = bookmarks.some(b => b.url === activeTab.url)
    if (isBookmarked) {
      setBookmarks(prev => prev.filter(b => b.url !== activeTab.url))
    } else if (activeTab.url) {
      setBookmarks(prev => [...prev, {
        id: Date.now().toString(),
        title: activeTab.title,
        url: activeTab.url,
        favicon: activeTab.favicon
      }])
    }
  }, [activeTab, bookmarks])

  const isBookmarked = bookmarks.some(b => b.url === activeTab.url)

  // Handle iframe load
  const handleIframeLoad = useCallback(() => {
    setTabs(prev => prev.map(t => 
      t.id === activeTabId 
        ? { ...t, isLoading: false }
        : t
    ))
  }, [activeTabId])

  // Open in new tab
  const openInNewTab = useCallback((url: string) => {
    const newId = Date.now().toString()
    const newTab: Tab = {
      id: newId,
      title: getDomain(url),
      url: url,
      favicon: getFavicon(url),
      isLoading: canEmbed(url),
      isSecure: url.startsWith('https://'),
      history: [url],
      historyIndex: 0,
      error: canEmbed(url) ? null : 'This site cannot be displayed in an embedded frame.'
    }
    setTabs(prev => [...prev, newTab])
    setActiveTabId(newId)
    setInputUrl(url)
  }, [])

  // Clear history
  const clearHistory = useCallback(() => {
    setHistoryList([])
    localStorage.removeItem('loyalos-history')
  }, [])

  // Handle key press in address bar
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      navigateTo(inputUrl)
      inputRef.current?.blur()
    } else if (e.key === 'Escape') {
      setInputUrl(activeTab.url)
      inputRef.current?.blur()
    }
  }

  // Zoom functions
  const zoomIn = () => setZoom(prev => Math.min(prev + 10, 200))
  const zoomOut = () => setZoom(prev => Math.max(prev - 10, 50))
  const resetZoom = () => setZoom(100)

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      {/* Opera Style Navigation Bar */}
      <div 
        className="flex items-center gap-2 px-3 py-2 shrink-0"
        style={{ 
          background: '#FAFAFA',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 mr-2">
          <div 
            className="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-xs"
            style={{ background: OPERA_RED }}
          >
            O
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-1">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={goBack}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 disabled:opacity-30 transition-all"
            disabled={activeTab.historyIndex <= 0}
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={goForward}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 disabled:opacity-30 transition-all"
            disabled={activeTab.historyIndex >= activeTab.history.length - 1}
          >
            <ArrowRight className="w-4 h-4 text-gray-600" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={refresh}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all"
          >
            <RotateCw className={`w-4 h-4 text-gray-600 ${activeTab.isLoading ? 'animate-spin' : ''}`} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={goHome}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all"
          >
            <Home className="w-4 h-4 text-gray-600" />
          </motion.button>
        </div>

        {/* URL Bar - Opera Style */}
        <div 
          className="flex-1 flex items-center gap-2 px-4 py-2 rounded-full transition-all"
          style={{ 
            background: isInputFocused ? '#fff' : '#F0F0F0',
            border: isInputFocused ? `2px solid ${OPERA_RED}` : '2px solid transparent',
            boxShadow: isInputFocused ? '0 2px 8px rgba(255, 27, 45, 0.15)' : 'none',
          }}
        >
          {/* Security Icon */}
          {activeTab.url && !isInputFocused && (
            <div className="flex items-center">
              {activeTab.isSecure ? (
                <Lock className="w-4 h-4 text-green-500" />
              ) : (
                <Unlock className="w-4 h-4 text-gray-400" />
              )}
            </div>
          )}
          
          {/* Favicon */}
          {activeTab.favicon && !isInputFocused && (
            <img src={activeTab.favicon} alt="" className="w-4 h-4 rounded" />
          )}
          
          {/* Search/URL Input */}
          <input
            ref={inputRef}
            type="text"
            value={isInputFocused ? inputUrl : (activeTab.url || 'Search or enter URL')}
            onChange={(e) => setInputUrl(e.target.value)}
            onFocus={() => {
              setIsInputFocused(true)
              setInputUrl(activeTab.url)
              inputRef.current?.select()
            }}
            onBlur={() => setIsInputFocused(false)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: isInputFocused || activeTab.url ? '#333' : '#999' }}
          />
          
          {/* Search Icon */}
          {!activeTab.url && !isInputFocused && (
            <Search className="w-4 h-4 text-gray-400" />
          )}
        </div>

        {/* Tab Counter Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowTabOverview(true)}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-all relative"
          style={{ background: '#F0F0F0' }}
        >
          <span className="text-xs font-medium text-gray-600">{tabs.length}</span>
        </motion.button>

        {/* Bookmark Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleBookmark}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all"
        >
          {isBookmarked ? (
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          ) : (
            <Star className="w-4 h-4 text-gray-400" />
          )}
        </motion.button>

        {/* Menu Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowMenu(!showMenu)}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all"
        >
          <MoreVertical className="w-4 h-4 text-gray-600" />
        </motion.button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden" style={{ background: '#FAFAFA' }}>
        {/* Show New Tab Page or Web Content */}
        {!activeTab.url ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full overflow-y-auto"
            style={{ background: '#FAFAFA' }}
          >
            <div className="max-w-3xl mx-auto px-6 py-16">
              {/* Opera Logo */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-center mb-10"
              >
                <div className="flex items-center justify-center mb-4">
                  <div 
                    className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-3xl"
                    style={{ 
                      background: `linear-gradient(135deg, ${OPERA_RED} 0%, #FF6B6B 100%)`,
                      boxShadow: '0 8px 32px rgba(255, 27, 45, 0.3)',
                    }}
                  >
                    O
                  </div>
                </div>
                <h1 className="text-2xl font-light text-gray-800">LoyalOS Browser</h1>
                <p className="text-gray-400 text-sm mt-1">Fast, Secure, Modern</p>
              </motion.div>

              {/* Search Box - Opera Mini Style */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-12"
              >
                <div 
                  className="flex items-center gap-3 px-5 py-4 rounded-full bg-white"
                  style={{ 
                    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                    border: '1px solid rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <Search className="w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchQuery.trim()) {
                        navigateTo(searchQuery)
                      }
                    }}
                    placeholder="Search or enter URL"
                    className="flex-1 bg-transparent outline-none text-base text-gray-800"
                    autoFocus
                  />
                  {searchQuery && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => searchQuery.trim() && navigateTo(searchQuery)}
                      className="px-4 py-1.5 rounded-full text-sm font-medium text-white"
                      style={{ background: OPERA_RED }}
                    >
                      Go
                    </motion.button>
                  )}
                </div>
              </motion.div>

              {/* Speed Dial - Opera Mini Style */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="grid grid-cols-4 gap-6">
                  {SPEED_DIAL.map((link, index) => (
                    <motion.button
                      key={link.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      whileHover={{ scale: 1.1, y: -4 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigateTo(link.url)}
                      className="flex flex-col items-center gap-2"
                    >
                      <div 
                        className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-medium shadow-lg"
                        style={{ 
                          background: link.bgColor,
                          color: link.color,
                          boxShadow: `0 4px 12px ${link.bgColor}40`,
                        }}
                      >
                        {link.icon}
                      </div>
                      <span className="text-xs text-gray-500">{link.title}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Bookmarks Section */}
              {bookmarks.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mt-12"
                >
                  <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">
                    Bookmarks
                  </h2>
                  <div className="grid grid-cols-4 gap-4">
                    {bookmarks.slice(0, 8).map((bookmark) => (
                      <motion.button
                        key={bookmark.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigateTo(bookmark.url)}
                        className="flex flex-col items-center gap-2"
                      >
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm border border-gray-100">
                          {bookmark.favicon ? (
                            <img src={bookmark.favicon} alt="" className="w-6 h-6" />
                          ) : (
                            <Globe className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <span className="text-xs text-gray-500 max-w-[60px] truncate">{bookmark.title}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Recent History */}
              {historyList.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-12"
                >
                  <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">
                    Recent
                  </h2>
                  <div className="space-y-2">
                    {historyList.slice(0, 5).map((item, index) => (
                      <motion.button
                        key={index}
                        whileHover={{ scale: 1.01, x: 4 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => navigateTo(item.url)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white hover:bg-gray-50 transition-all"
                        style={{ border: '1px solid rgba(0, 0, 0, 0.05)' }}
                      >
                        <Globe className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600 truncate flex-1 text-left">{item.title}</span>
                        <span className="text-xs text-gray-400">
                          {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          <div className="h-full flex flex-col">
            {/* Loading Bar */}
            <AnimatePresence>
              {activeTab.isLoading && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 0.6 }}
                  exit={{ scaleX: 1, opacity: 0 }}
                  className="h-0.5 origin-left"
                  style={{ background: OPERA_RED }}
                  transition={{ duration: 0.5 }}
                />
              )}
            </AnimatePresence>

            {/* Web Content */}
            <div className="flex-1 relative">
              {activeTab.error ? (
                <div 
                  className="h-full flex flex-col items-center justify-center p-8"
                  style={{ background: '#FAFAFA' }}
                >
                  <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-6">
                    <AlertCircle className="w-10 h-10 text-gray-400" />
                  </div>
                  <h2 className="text-xl font-medium text-gray-800 mb-2">Cannot Display Page</h2>
                  <p className="text-gray-500 text-center max-w-md mb-6">{activeTab.error}</p>
                  
                  <div className="flex gap-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => window.open(activeTab.url, '_blank')}
                      className="flex items-center gap-2 px-6 py-3 rounded-full text-white font-medium"
                      style={{ background: OPERA_RED }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open in New Tab
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={goBack}
                      className="flex items-center gap-2 px-6 py-3 rounded-full text-gray-600 font-medium bg-gray-100"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Go Back
                    </motion.button>
                  </div>
                </div>
              ) : (
                <iframe
                  ref={iframeRef}
                  src={activeTab.url}
                  onLoad={handleIframeLoad}
                  className="w-full h-full"
                  style={{ 
                    background: 'white',
                    transform: `scale(${zoom / 100})`,
                    transformOrigin: 'top left',
                    width: `${10000 / zoom}%`,
                    height: `${10000 / zoom}%`,
                  }}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                  title={activeTab.title}
                />
              )}

              {/* Loading Overlay */}
              <AnimatePresence>
                {activeTab.isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ background: 'rgba(250, 250, 250, 0.95)' }}
                  >
                    <div className="flex flex-col items-center gap-4">
                      <motion.div
                        className="w-10 h-10 rounded-full border-3 border-gray-200 border-t-red-500"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        style={{ borderTopColor: OPERA_RED }}
                      />
                      <p className="text-gray-500 text-sm">Loading...</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Tab Overview */}
        <AnimatePresence>
          {showTabOverview && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50"
              style={{ background: 'rgba(0, 0, 0, 0.9)' }}
              onClick={() => setShowTabOverview(false)}
            >
              <div className="h-full overflow-y-auto p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-white text-lg font-medium">Tabs ({tabs.length})</h2>
                  <div className="flex items-center gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={createNewTab}
                      className="flex items-center gap-2 px-4 py-2 rounded-full text-white"
                      style={{ background: OPERA_RED }}
                    >
                      <Plus className="w-4 h-4" />
                      New Tab
                    </motion.button>
                    <button
                      onClick={() => setShowTabOverview(false)}
                      className="p-2 rounded-full hover:bg-white/10"
                    >
                      <X className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  {tabs.map((tab) => (
                    <motion.div
                      key={tab.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        setActiveTabId(tab.id)
                        setInputUrl(tab.url)
                        setShowTabOverview(false)
                      }}
                      className={`rounded-xl overflow-hidden cursor-pointer relative ${
                        tab.id === activeTabId ? 'ring-2 ring-red-500' : ''
                      }`}
                      style={{ 
                        background: '#2a2a2a',
                        aspectRatio: '4/3',
                      }}
                    >
                      {/* Tab Preview */}
                      <div className="h-full flex items-center justify-center">
                        {tab.favicon ? (
                          <img src={tab.favicon} alt="" className="w-12 h-12 rounded-lg opacity-50" />
                        ) : (
                          <Globe className="w-12 h-12 text-gray-600" />
                        )}
                      </div>
                      
                      {/* Tab Info */}
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                        <div className="flex items-center gap-2">
                          {tab.favicon ? (
                            <img src={tab.favicon} alt="" className="w-4 h-4 rounded" />
                          ) : (
                            <Globe className="w-4 h-4 text-gray-400" />
                          )}
                          <span className="text-white text-sm truncate flex-1">{tab.title || 'New Tab'}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              closeTab(tab.id)
                            }}
                            className="p-1 rounded hover:bg-white/20"
                          >
                            <X className="w-3 h-3 text-white/60" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  
                  {/* Add New Tab Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={createNewTab}
                    className="rounded-xl overflow-hidden cursor-pointer border-2 border-dashed border-gray-600 flex items-center justify-center"
                    style={{ 
                      background: 'transparent',
                      aspectRatio: '4/3',
                    }}
                  >
                    <div className="text-center">
                      <Plus className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                      <span className="text-gray-500 text-sm">New Tab</span>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bookmarks Panel */}
        <AnimatePresence>
          {showBookmarks && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className="absolute right-0 top-0 bottom-0 w-80 z-50 bg-white shadow-xl"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-800">Bookmarks</h3>
                  <button
                    onClick={() => setShowBookmarks(false)}
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
                
                {bookmarks.length === 0 ? (
                  <div className="text-center py-12">
                    <Bookmark className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400">No bookmarks yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto">
                    {bookmarks.map((bookmark) => (
                      <motion.button
                        key={bookmark.id}
                        whileHover={{ scale: 1.01 }}
                        onClick={() => {
                          navigateTo(bookmark.url)
                          setShowBookmarks(false)
                        }}
                        className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:bg-gray-50"
                      >
                        {bookmark.favicon ? (
                          <img src={bookmark.favicon} alt="" className="w-8 h-8 rounded-lg" />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                            <Globe className="w-4 h-4 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 truncate">{bookmark.title}</p>
                          <p className="text-xs text-gray-400 truncate">{bookmark.url}</p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setBookmarks(prev => prev.filter(b => b.id !== bookmark.id))
                          }}
                          className="p-1 rounded hover:bg-gray-100"
                        >
                          <Trash2 className="w-4 h-4 text-gray-300" />
                        </button>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Panel */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className="absolute right-0 top-0 bottom-0 w-80 z-50 bg-white shadow-xl"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-800">History</h3>
                  <div className="flex items-center gap-2">
                    {historyList.length > 0 && (
                      <button
                        onClick={clearHistory}
                        className="text-xs text-red-500 hover:text-red-600"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      onClick={() => setShowHistory(false)}
                      className="p-2 rounded-full hover:bg-gray-100"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                </div>
                
                {historyList.length === 0 ? (
                  <div className="text-center py-12">
                    <History className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400">No history yet</p>
                  </div>
                ) : (
                  <div className="space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto">
                    {historyList.map((item, index) => (
                      <motion.button
                        key={index}
                        whileHover={{ scale: 1.01 }}
                        onClick={() => {
                          navigateTo(item.url)
                          setShowHistory(false)
                        }}
                        className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:bg-gray-50"
                      >
                        <Globe className="w-5 h-5 text-gray-300" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 truncate">{item.title}</p>
                          <p className="text-xs text-gray-400">{new Date(item.timestamp).toLocaleString()}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Menu Dropdown */}
        <AnimatePresence>
          {showMenu && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowMenu(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                className="absolute right-3 top-3 w-56 rounded-2xl overflow-hidden z-50 bg-white shadow-xl"
              >
                <div className="p-2">
                  {[
                    { icon: History, label: 'History', action: () => setShowHistory(true) },
                    { icon: Bookmark, label: 'Bookmarks', action: () => setShowBookmarks(true) },
                    { icon: Download, label: 'Downloads', action: () => {} },
                    { divider: true },
                    { icon: ZoomIn, label: 'Zoom In', action: zoomIn },
                    { icon: ZoomOut, label: 'Zoom Out', action: zoomOut },
                    { icon: RotateCw, label: 'Reset Zoom', action: resetZoom },
                    { divider: true },
                    { icon: Share2, label: 'Share', action: () => {
                      if (navigator.share && activeTab.url) {
                        navigator.share({ title: activeTab.title, url: activeTab.url })
                      }
                    }},
                    { icon: ExternalLink, label: 'Open in New Tab', action: () => {
                      if (activeTab.url) window.open(activeTab.url, '_blank')
                    }},
                    { divider: true },
                    { icon: Settings, label: 'Settings', action: () => {} },
                  ].map((item, index) => (
                    item.divider ? (
                      <div key={`divider-${index}`} className="h-px bg-gray-100 my-1" />
                    ) : (
                      <motion.button
                        key={item.label}
                        whileHover={{ background: '#F5F5F5' }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left"
                        onClick={() => {
                          item.action()
                          setShowMenu(false)
                        }}
                      >
                        <item.icon className="w-5 h-5 text-gray-500" />
                        <span className="text-sm text-gray-700">{item.label}</span>
                      </motion.button>
                    )
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Status Bar */}
      <div 
        className="flex items-center justify-between px-4 py-1.5 text-xs shrink-0 bg-white"
        style={{ borderTop: '1px solid rgba(0, 0, 0, 0.05)' }}
      >
        <div className="flex items-center gap-2">
          {activeTab.isSecure && activeTab.url ? (
            <>
              <Shield className="w-3.5 h-3.5 text-green-500" />
              <span className="text-gray-500">Secure</span>
            </>
          ) : activeTab.url ? (
            <>
              <Unlock className="w-3.5 h-3.5 text-yellow-500" />
              <span className="text-gray-500">Not Secure</span>
            </>
          ) : (
            <span className="text-gray-400">Ready</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {zoom !== 100 && <span className="text-gray-400">{zoom}%</span>}
          <span className="text-gray-400">{tabs.length} tab{tabs.length !== 1 ? 's' : ''}</span>
        </div>
      </div>
    </div>
  )
}
