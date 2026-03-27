'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Square, Circle, Triangle, Type, Image, Layers, Download, Undo, Redo, Trash2, Move, ZoomIn, ZoomOut } from 'lucide-react'

interface Shape {
  id: string
  type: 'rectangle' | 'circle' | 'triangle' | 'text'
  x: number
  y: number
  width: number
  height: number
  color: string
  rotation: number
}

const COLORS = ['#8B5CF6', '#EC4899', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#6366F1']

export function DesignApp() {
  const [shapes, setShapes] = useState<Shape[]>([
    { id: '1', type: 'rectangle', x: 100, y: 100, width: 150, height: 100, color: '#8B5CF6', rotation: 0 },
    { id: '2', type: 'circle', x: 300, y: 150, width: 100, height: 100, color: '#EC4899', rotation: 0 },
    { id: '3', type: 'triangle', x: 200, y: 300, width: 120, height: 100, color: '#10B981', rotation: 0 },
  ])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [currentColor, setCurrentColor] = useState('#8B5CF6')
  const [zoom, setZoom] = useState(100)

  const tools = [
    { id: 'rectangle', icon: Square, label: 'Rectangle' },
    { id: 'circle', icon: Circle, label: 'Circle' },
    { id: 'triangle', icon: Triangle, label: 'Triangle' },
    { id: 'text', icon: Type, label: 'Text' },
  ]

  const addShape = (type: Shape['type']) => {
    const newShape: Shape = {
      id: Date.now().toString(),
      type,
      x: 200 + Math.random() * 100,
      y: 150 + Math.random() * 100,
      width: 100,
      height: type === 'triangle' ? 86 : 100,
      color: currentColor,
      rotation: 0,
    }
    setShapes([...shapes, newShape])
    setSelectedId(newShape.id)
  }

  const updateShape = (id: string, updates: Partial<Shape>) => {
    setShapes(shapes.map(s => s.id === id ? { ...s, ...updates } : s))
  }

  const deleteSelected = () => {
    if (selectedId) {
      setShapes(shapes.filter(s => s.id !== selectedId))
      setSelectedId(null)
    }
  }

  const renderShape = (shape: Shape) => {
    const isSelected = shape.id === selectedId

    const baseStyles = {
      position: 'absolute' as const,
      left: shape.x,
      top: shape.y,
      cursor: 'move',
    }

    const shapeContent = () => {
      switch (shape.type) {
        case 'rectangle':
          return (
            <div
              style={{
                width: shape.width,
                height: shape.height,
                backgroundColor: shape.color,
                borderRadius: 8,
              }}
            />
          )
        case 'circle':
          return (
            <div
              style={{
                width: shape.width,
                height: shape.height,
                backgroundColor: shape.color,
                borderRadius: '50%',
              }}
            />
          )
        case 'triangle':
          return (
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: `${shape.width / 2}px solid transparent`,
                borderRight: `${shape.width / 2}px solid transparent`,
                borderBottom: `${shape.height}px solid ${shape.color}`,
              }}
            />
          )
        default:
          return null
      }
    }

    return (
      <motion.div
        key={shape.id}
        style={baseStyles}
        drag
        onDragEnd={(_, info) => updateShape(shape.id, { x: shape.x + info.offset.x, y: shape.y + info.offset.y })}
        onClick={() => setSelectedId(shape.id)}
        className={isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent' : ''}
      >
        {shapeContent()}
        {isSelected && (
          <>
            {/* Resize handles */}
            <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white rounded-full cursor-nw-resize" />
            <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white rounded-full cursor-ne-resize" />
            <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white rounded-full cursor-sw-resize" />
            <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white rounded-full cursor-se-resize" />
          </>
        )}
      </motion.div>
    )
  }

  return (
    <div className="flex h-full bg-gray-900">
      {/* Left toolbar */}
      <div className="w-14 border-r border-gray-800 flex flex-col items-center py-3 gap-2 shrink-0">
        {tools.map((tool) => (
          <motion.button
            key={tool.id}
            whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
            whileTap={{ scale: 0.9 }}
            onClick={() => addShape(tool.id as Shape['type'])}
            className="p-2 text-gray-400 hover:text-white rounded-lg"
            title={tool.label}
          >
            <tool.icon className="w-5 h-5" />
          </motion.button>
        ))}

        <div className="w-8 h-px bg-gray-700 my-2" />

        <motion.button
          whileHover={{ scale: 1.1 }}
          className="p-2 text-gray-400 hover:text-white rounded-lg"
          title="Undo"
        >
          <Undo className="w-5 h-5" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          className="p-2 text-gray-400 hover:text-white rounded-lg"
          title="Redo"
        >
          <Redo className="w-5 h-5" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          onClick={deleteSelected}
          className="p-2 text-gray-400 hover:text-red-500 rounded-lg"
          title="Delete"
        >
          <Trash2 className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative overflow-hidden bg-gray-800">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Shapes */}
        <div
          className="absolute inset-0"
          style={{ transform: `scale(${zoom / 100})` }}
          onClick={() => setSelectedId(null)}
        >
          {shapes.map(renderShape)}
        </div>
      </div>

      {/* Right panel */}
      <div className="w-56 border-l border-gray-800 flex flex-col shrink-0">
        {/* Color picker */}
        <div className="p-4 border-b border-gray-800">
          <h3 className="text-sm font-medium text-white mb-3">Colors</h3>
          <div className="grid grid-cols-7 gap-2">
            {COLORS.map((color) => (
              <motion.button
                key={color}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  setCurrentColor(color)
                  if (selectedId) updateShape(selectedId, { color })
                }}
                className={`w-6 h-6 rounded-full ${currentColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900' : ''}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Layers */}
        <div className="flex-1 p-4 overflow-y-auto">
          <h3 className="text-sm font-medium text-white mb-3">Layers</h3>
          <div className="space-y-2">
            {shapes.map((shape) => (
              <motion.button
                key={shape.id}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                onClick={() => setSelectedId(shape.id)}
                className={`w-full flex items-center gap-2 p-2 rounded-lg ${
                  selectedId === shape.id ? 'bg-gray-800' : ''
                }`}
              >
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: shape.color }}
                />
                <span className="text-sm text-gray-300 capitalize">{shape.type}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Zoom controls */}
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center justify-between">
            <motion.button
              whileHover={{ scale: 1.1 }}
              onClick={() => setZoom(Math.max(25, zoom - 25))}
              className="p-1.5 text-gray-400 hover:text-white"
            >
              <ZoomOut className="w-4 h-4" />
            </motion.button>
            <span className="text-sm text-gray-400">{zoom}%</span>
            <motion.button
              whileHover={{ scale: 1.1 }}
              onClick={() => setZoom(Math.min(200, zoom + 25))}
              className="p-1.5 text-gray-400 hover:text-white"
            >
              <ZoomIn className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}
