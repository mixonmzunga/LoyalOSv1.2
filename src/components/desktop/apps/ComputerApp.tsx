'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore } from '@/store/desktop-store'
import { 
  HardDrive, 
  FolderOpen, 
  Image, 
  Film, 
  Music, 
  FileText,
  Download,
  Trash2,
  Cpu,
  MemoryStick,
  Usb,
  Activity,
  Wifi,
  Battery,
  Thermometer,
  Clock,
  Globe,
  Monitor,
  Server,
  Zap,
  Gauge,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  RefreshCw,
  XCircle,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'

// Types
interface Process {
  pid: number
  name: string
  cpu: number
  memory: number
  status: 'running' | 'sleeping' | 'stopped'
}

interface NetworkInterface {
  name: string
  ip: string
  status: 'connected' | 'disconnected'
  speed: string
  up: number
  down: number
}

// Generate random processes
const generateProcesses = (): Process[] => {
  const names = ['chrome', 'firefox', 'code', 'terminal', 'spotify', 'slack', 'discord', 'steam', 'docker', 'node', 'python', 'java', 'electron', 'systemd', 'kernel_task']
  return names.slice(0, 10).map((name, i) => ({
    pid: 1000 + i * 100 + Math.floor(Math.random() * 99),
    name,
    cpu: Math.random() * 30,
    memory: Math.random() * 20,
    status: Math.random() > 0.2 ? 'running' : 'sleeping' as const,
  })).sort((a, b) => b.cpu - a.cpu)
}

const quickAccess = [
  { icon: FolderOpen, label: 'Documents', count: 156, color: '#3B82F6' },
  { icon: Image, label: 'Pictures', count: 892, color: '#10B981' },
  { icon: Film, label: 'Videos', count: 45, color: '#EF4444' },
  { icon: Music, label: 'Music', count: 234, color: '#8B5CF6' },
  { icon: Download, label: 'Downloads', count: 23, color: '#F59E0B' },
  { icon: Trash2, label: 'Trash', count: 8, color: '#6B7280' },
]

const storageItems = [
  { name: 'System', size: 45.2, total: 60, color: '#8B5CF6', type: 'NVMe SSD' },
  { name: 'Data', size: 120.5, total: 200, color: '#10B981', type: 'SATA SSD' },
  { name: 'Backup', size: 350.8, total: 500, color: '#3B82F6', type: 'HDD' },
]

type Tab = 'overview' | 'processes' | 'network' | 'storage'

export function ComputerApp() {
  const { theme } = useDesktopStore()
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [cpuUsage, setCpuUsage] = useState(45)
  const [memoryUsage, setMemoryUsage] = useState(62)
  const [processes, setProcesses] = useState<Process[]>(generateProcesses())
  const [uptime, setUptime] = useState(0)
  const [networkStats, setNetworkStats] = useState({ up: 2.4, down: 15.6 })
  const [temperature, setTemperature] = useState(58)

  // Update stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuUsage(prev => Math.max(10, Math.min(90, prev + (Math.random() - 0.5) * 10)))
      setMemoryUsage(prev => Math.max(40, Math.min(85, prev + (Math.random() - 0.5) * 5)))
      setNetworkStats({ 
        up: Math.max(0.1, 2.4 + (Math.random() - 0.5) * 2),
        down: Math.max(0.5, 15.6 + (Math.random() - 0.5) * 10)
      })
      setTemperature(prev => Math.max(45, Math.min(75, prev + (Math.random() - 0.5) * 3)))
      setUptime(prev => prev + 1)
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  // Update processes periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setProcesses(prev => prev.map(p => ({
        ...p,
        cpu: Math.max(0, Math.min(100, p.cpu + (Math.random() - 0.5) * 5)),
        memory: Math.max(0, Math.min(100, p.memory + (Math.random() - 0.5) * 2)),
      })).sort((a, b) => b.cpu - a.cpu))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const bgColor = theme === 'dark' ? '#1E1E2E' : '#F8F8F8'
  const textColor = theme === 'dark' ? '#FFFFFF' : '#1F1F1F'
  const borderColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
  const cardBg = theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)'
  const sidebarBg = theme === 'dark' ? 'rgba(0, 0, 0, 0.3)' : '#FFFFFF'

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: Monitor },
    { id: 'processes' as Tab, label: 'Processes', icon: Activity },
    { id: 'network' as Tab, label: 'Network', icon: Wifi },
    { id: 'storage' as Tab, label: 'Storage', icon: HardDrive },
  ]

  const renderOverview = () => (
    <div className="p-6 max-w-5xl mx-auto">
      {/* System Info Card */}
      <div 
        className="rounded-2xl p-6 mb-6"
        style={{ 
          background: theme === 'dark' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
          border: `1px solid ${theme === 'dark' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)'}`,
        }}
      >
        <div className="flex items-center gap-6">
          <div 
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)' }}
          >
            L
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-1" style={{ color: textColor }}>LoyalOS Desktop</h2>
            <p className="text-sm opacity-60" style={{ color: textColor }}>Version 1.0.0 • Build 2024</p>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 opacity-50" style={{ color: textColor }} />
                <span className="text-sm" style={{ color: textColor }}>Uptime: {formatUptime(uptime)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 opacity-50" style={{ color: textColor }} />
                <span className="text-sm" style={{ color: textColor }}>loyalos.local</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { icon: Cpu, label: 'CPU', value: cpuUsage, unit: '%', color: '#8B5CF6' },
          { icon: MemoryStick, label: 'Memory', value: memoryUsage, unit: '%', color: '#10B981' },
          { icon: Thermometer, label: 'Temp', value: temperature, unit: '°C', color: '#F59E0B' },
          { icon: Battery, label: 'Power', value: 85, unit: '%', color: '#3B82F6' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ scale: 1.02 }}
            className="rounded-xl p-4"
            style={{ background: cardBg, border: `1px solid ${borderColor}` }}
          >
            <div className="flex items-center justify-between mb-3">
              <stat.icon className="w-5 h-5 opacity-60" style={{ color: stat.color }} />
              <span className="text-xs opacity-50" style={{ color: textColor }}>{stat.label}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold" style={{ color: textColor }}>{Math.round(stat.value)}</span>
              <span className="text-sm opacity-50" style={{ color: textColor }}>{stat.unit}</span>
            </div>
            <div 
              className="h-1.5 rounded-full mt-3 overflow-hidden"
              style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)' }}
            >
              <motion.div
                animate={{ width: `${stat.value}%` }}
                className="h-full rounded-full"
                style={{ background: stat.color }}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Hardware Info */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { icon: Cpu, label: 'Processor', value: 'Intel Core i7-12700K', sub: '12 Cores @ 5.0GHz' },
          { icon: MemoryStick, label: 'Memory', value: '32 GB DDR5', sub: '4800 MHz Dual Channel' },
          { icon: Server, label: 'Graphics', value: 'NVIDIA RTX 4080', sub: '16 GB GDDR6X' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl p-4"
            style={{ background: cardBg, border: `1px solid ${borderColor}` }}
          >
            <item.icon className="w-5 h-5 mb-3 opacity-60" style={{ color: textColor }} />
            <p className="text-sm font-medium mb-1" style={{ color: textColor }}>{item.label}</p>
            <p className="text-base font-bold mb-0.5" style={{ color: textColor }}>{item.value}</p>
            <p className="text-xs opacity-50" style={{ color: textColor }}>{item.sub}</p>
          </div>
        ))}
      </div>

      {/* Quick Access & Network */}
      <div className="grid grid-cols-2 gap-4">
        {/* Quick Access */}
        <div 
          className="rounded-xl p-4"
          style={{ background: cardBg, border: `1px solid ${borderColor}` }}
        >
          <h3 className="text-sm font-medium mb-3" style={{ color: textColor }}>Quick Access</h3>
          <div className="space-y-2">
            {quickAccess.map((item) => (
              <motion.button
                key={item.label}
                whileHover={{ x: 4 }}
                className="w-full flex items-center justify-between p-2 rounded-lg"
                style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: `${item.color}20` }}
                  >
                    <item.icon className="w-4 h-4" style={{ color: item.color }} />
                  </div>
                  <span className="text-sm" style={{ color: textColor }}>{item.label}</span>
                </div>
                <span className="text-xs opacity-50" style={{ color: textColor }}>{item.count} items</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Network Status */}
        <div 
          className="rounded-xl p-4"
          style={{ background: cardBg, border: `1px solid ${borderColor}` }}
        >
          <h3 className="text-sm font-medium mb-3" style={{ color: textColor }}>Network</h3>
          <div className="flex items-center gap-3 p-3 rounded-lg mb-4" style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }}>
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
              <Wifi className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: textColor }}>HomeNetwork</p>
              <p className="text-xs opacity-50" style={{ color: textColor }}>192.168.1.100</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg" style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }}>
              <div className="flex items-center gap-2 mb-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-green-500" />
                <span className="text-xs opacity-50" style={{ color: textColor }}>Upload</span>
              </div>
              <p className="text-lg font-bold" style={{ color: textColor }}>{networkStats.up.toFixed(1)} <span className="text-xs opacity-50">MB/s</span></p>
            </div>
            <div className="p-3 rounded-lg" style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }}>
              <div className="flex items-center gap-2 mb-1">
                <ArrowDownRight className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-xs opacity-50" style={{ color: textColor }}>Download</span>
              </div>
              <p className="text-lg font-bold" style={{ color: textColor }}>{networkStats.down.toFixed(1)} <span className="text-xs opacity-50">MB/s</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderProcesses = () => (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold" style={{ color: textColor }}>Running Processes</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setProcesses(generateProcesses())}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
          style={{ background: cardBg, color: textColor }}
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </motion.button>
      </div>

      {/* Process Table Header */}
      <div 
        className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-medium rounded-lg mb-2"
        style={{ background: cardBg, color: textColor, opacity: 0.7 }}
      >
        <div className="col-span-1">PID</div>
        <div className="col-span-5">Process Name</div>
        <div className="col-span-2 text-right">CPU %</div>
        <div className="col-span-2 text-right">Memory %</div>
        <div className="col-span-2 text-center">Status</div>
      </div>

      {/* Process List */}
      <div className="space-y-1">
        {processes.map((process, index) => (
          <motion.div
            key={process.pid}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="grid grid-cols-12 gap-4 px-4 py-3 rounded-lg items-center"
            style={{ background: cardBg }}
          >
            <div className="col-span-1 text-sm opacity-60" style={{ color: textColor }}>
              {process.pid}
            </div>
            <div className="col-span-5 text-sm font-medium truncate" style={{ color: textColor }}>
              {process.name}
            </div>
            <div className="col-span-2 text-right">
              <span 
                className="text-sm font-medium"
                style={{ color: process.cpu > 50 ? '#EF4444' : textColor }}
              >
                {process.cpu.toFixed(1)}%
              </span>
            </div>
            <div className="col-span-2 text-right">
              <span className="text-sm" style={{ color: textColor }}>
                {process.memory.toFixed(1)}%
              </span>
            </div>
            <div className="col-span-2 flex justify-center">
              <span 
                className={`px-2 py-0.5 rounded-full text-xs ${
                  process.status === 'running' ? 'bg-green-500/20 text-green-500' : 'bg-gray-500/20 text-gray-400'
                }`}
              >
                {process.status}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )

  const renderNetwork = () => (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-6" style={{ color: textColor }}>Network Status</h2>
      
      <div className="grid grid-cols-2 gap-6">
        {/* Connection Status */}
        <div 
          className="rounded-xl p-5"
          style={{ background: cardBg, border: `1px solid ${borderColor}` }}
        >
          <h3 className="text-sm font-medium mb-4 opacity-70" style={{ color: textColor }}>Active Connections</h3>
          
          {[
            { name: 'Wi-Fi', ip: '192.168.1.100', status: 'connected', speed: '866 Mbps', icon: Wifi },
            { name: 'Ethernet', ip: '—', status: 'disconnected', speed: '—', icon: Server },
            { name: 'Bluetooth', ip: '—', status: 'connected', speed: '2.1 Mbps', icon: Usb },
          ].map((iface) => (
            <div 
              key={iface.name}
              className="flex items-center justify-between py-3 border-b last:border-0"
              style={{ borderColor }}
            >
              <div className="flex items-center gap-3">
                <div 
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    iface.status === 'connected' ? 'bg-green-500/20' : 'bg-gray-500/20'
                  }`}
                >
                  <iface.icon className={`w-5 h-5 ${iface.status === 'connected' ? 'text-green-500' : 'text-gray-400'}`} />
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: textColor }}>{iface.name}</p>
                  <p className="text-xs opacity-50" style={{ color: textColor }}>{iface.ip}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs" style={{ color: textColor }}>{iface.speed}</p>
                <span className={`text-xs ${iface.status === 'connected' ? 'text-green-500' : 'text-gray-400'}`}>
                  {iface.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Traffic Monitor */}
        <div 
          className="rounded-xl p-5"
          style={{ background: cardBg, border: `1px solid ${borderColor}` }}
        >
          <h3 className="text-sm font-medium mb-4 opacity-70" style={{ color: textColor }}>Network Traffic</h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm" style={{ color: textColor }}>Download</span>
                <span className="text-sm font-medium" style={{ color: '#10B981' }}>{networkStats.down.toFixed(1)} MB/s</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)' }}>
                <motion.div 
                  animate={{ width: `${(networkStats.down / 50) * 100}%` }}
                  className="h-full rounded-full bg-green-500"
                />
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm" style={{ color: textColor }}>Upload</span>
                <span className="text-sm font-medium" style={{ color: '#3B82F6' }}>{networkStats.up.toFixed(1)} MB/s</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)' }}>
                <motion.div 
                  animate={{ width: `${(networkStats.up / 10) * 100}%` }}
                  className="h-full rounded-full bg-blue-500"
                />
              </div>
            </div>

            <div className="pt-4 border-t" style={{ borderColor }}>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold" style={{ color: textColor }}>2.4 GB</p>
                  <p className="text-xs opacity-50" style={{ color: textColor }}>Total Download</p>
                </div>
                <div>
                  <p className="text-2xl font-bold" style={{ color: textColor }}>456 MB</p>
                  <p className="text-xs opacity-50" style={{ color: textColor }}>Total Upload</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderStorage = () => (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-6" style={{ color: textColor }}>Storage Devices</h2>
      
      <div className="space-y-4">
        {storageItems.map((storage) => {
          const percentage = (storage.size / storage.total) * 100
          const available = storage.total - storage.size
          
          return (
            <motion.div
              key={storage.name}
              whileHover={{ scale: 1.01 }}
              className="rounded-xl p-5"
              style={{ background: cardBg, border: `1px solid ${borderColor}` }}
            >
              <div className="flex items-center gap-4 mb-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${storage.color}20` }}
                >
                  <HardDrive className="w-6 h-6" style={{ color: storage.color }} />
                </div>
                <div className="flex-1">
                  <p className="font-medium" style={{ color: textColor }}>{storage.name}</p>
                  <p className="text-sm opacity-50" style={{ color: textColor }}>{storage.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold" style={{ color: textColor }}>
                    {storage.size} <span className="text-sm opacity-50 font-normal">GB</span>
                  </p>
                  <p className="text-xs opacity-50" style={{ color: textColor }}>
                    of {storage.total} GB used
                  </p>
                </div>
              </div>
              
              <div 
                className="h-3 rounded-full overflow-hidden mb-2"
                style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)' }}
              >
                <motion.div
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ background: storage.color }}
                />
              </div>
              
              <div className="flex justify-between text-xs opacity-50" style={{ color: textColor }}>
                <span>{available.toFixed(1)} GB available</span>
                <span>{percentage.toFixed(1)}% used</span>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Disk Activity */}
      <div 
        className="rounded-xl p-5 mt-6"
        style={{ background: cardBg, border: `1px solid ${borderColor}` }}
      >
        <h3 className="text-sm font-medium mb-4" style={{ color: textColor }}>Disk Activity</h3>
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Read Speed', value: '125 MB/s', icon: ArrowDownRight, color: '#10B981' },
            { label: 'Write Speed', value: '89 MB/s', icon: ArrowUpRight, color: '#3B82F6' },
            { label: 'Active Time', value: '24%', icon: Activity, color: '#8B5CF6' },
            { label: 'Queue Depth', value: '2', icon: Zap, color: '#F59E0B' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <stat.icon className="w-5 h-5 mx-auto mb-2" style={{ color: stat.color }} />
              <p className="text-lg font-bold" style={{ color: textColor }}>{stat.value}</p>
              <p className="text-xs opacity-50" style={{ color: textColor }}>{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-full" style={{ background: bgColor }}>
      {/* Sidebar */}
      <div 
        className="w-56 border-r shrink-0 flex flex-col"
        style={{ 
          borderColor: borderColor,
          background: sidebarBg,
        }}
      >
        {/* Tabs */}
        <div className="p-3 flex-1">
          <div className="space-y-1">
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                  activeTab === tab.id 
                    ? (theme === 'dark' ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-500/10 text-purple-600')
                    : ''
                }`}
                style={{ color: activeTab === tab.id ? undefined : textColor }}
              >
                <tab.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{tab.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div 
          className="p-4 border-t"
          style={{ borderColor }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs" style={{ color: textColor }}>System Healthy</span>
          </div>
          <p className="text-xs opacity-50" style={{ color: textColor }}>
            All systems operational
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto" style={{ color: textColor }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'processes' && renderProcesses()}
            {activeTab === 'network' && renderNetwork()}
            {activeTab === 'storage' && renderStorage()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
