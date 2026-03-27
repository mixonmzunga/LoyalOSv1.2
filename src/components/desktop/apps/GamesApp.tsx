'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Gamepad2, Trophy, Clock, Star, Play, Pause, RotateCcw } from 'lucide-react'

interface Game {
  id: string
  name: string
  icon: string
  color: string
  lastPlayed?: string
  highScore?: number
}

const GAMES: Game[] = [
  { id: 'snake', name: 'Snake', icon: '🐍', color: '#10B981', lastPlayed: '2 hours ago', highScore: 1250 },
  { id: 'tetris', name: 'Tetris', icon: '🧱', color: '#8B5CF6', lastPlayed: 'Yesterday', highScore: 8900 },
  { id: 'memory', name: 'Memory', icon: '🎴', color: '#EC4899', lastPlayed: '3 days ago', highScore: 450 },
  { id: 'puzzle', name: 'Puzzle', icon: '🧩', color: '#F59E0B', highScore: 320 },
  { id: 'minesweeper', name: 'Minesweeper', icon: '💣', color: '#EF4444', lastPlayed: '1 week ago', highScore: 180 },
  { id: '2048', name: '2048', icon: '🔢', color: '#3B82F6', lastPlayed: '2 weeks ago', highScore: 4096 },
]

export function GamesApp() {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [score, setScore] = useState(0)
  const [time, setTime] = useState(0)

  // Simple Snake-like game simulation
  const [snake, setSnake] = useState([{ x: 5, y: 5 }])
  const [food, setFood] = useState({ x: 10, y: 10 })
  const [direction, setDirection] = useState({ x: 1, y: 0 })

  const startGame = () => {
    setIsPlaying(true)
    setScore(0)
    setTime(0)
    setSnake([{ x: 5, y: 5 }])
    setFood({ x: Math.floor(Math.random() * 15), y: Math.floor(Math.random() * 15) })
  }

  const endGame = () => {
    setIsPlaying(false)
  }

  return (
    <div className="flex h-full bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      {/* Games list */}
      <div className="w-64 border-r border-gray-800 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white">Games</h2>
          <p className="text-sm text-gray-400 mt-1">Choose a game to play</p>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="space-y-2">
            {GAMES.map((game) => (
              <motion.button
                key={game.id}
                whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSelectedGame(game)
                  setIsPlaying(false)
                }}
                className={`w-full p-3 rounded-xl text-left transition-colors ${
                  selectedGame?.id === game.id ? 'bg-gray-800' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ backgroundColor: game.color + '20' }}
                  >
                    {game.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white">{game.name}</p>
                    {game.highScore && (
                      <p className="text-xs text-gray-400">High Score: {game.highScore.toLocaleString()}</p>
                    )}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Game area */}
      <div className="flex-1 flex flex-col">
        {selectedGame ? (
          <>
            {/* Game header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-800 shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{selectedGame.icon}</span>
                <div>
                  <h3 className="font-semibold text-white">{selectedGame.name}</h3>
                  <p className="text-sm text-gray-400">
                    {isPlaying ? 'Playing...' : 'Ready to play'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {isPlaying && (
                  <>
                    <div className="flex items-center gap-2 text-gray-400">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span>{score}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>{Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Game canvas */}
            <div className="flex-1 flex items-center justify-center p-4">
              {isPlaying ? (
                <div className="relative">
                  {/* Simple game grid */}
                  <div
                    className="grid gap-0.5 bg-gray-800 p-1 rounded-xl"
                    style={{
                      gridTemplateColumns: 'repeat(20, 1fr)',
                      width: '400px',
                      height: '400px',
                    }}
                  >
                    {[...Array(400)].map((_, i) => {
                      const x = i % 20
                      const y = Math.floor(i / 20)
                      const isSnake = snake.some(s => s.x === x && s.y === y)
                      const isFood = food.x === x && food.y === y

                      return (
                        <div
                          key={i}
                          className={`rounded-sm ${
                            isSnake ? 'bg-green-500' :
                            isFood ? 'bg-red-500' :
                            'bg-gray-900'
                          }`}
                        />
                      )
                    })}
                  </div>

                  {/* Controls hint */}
                  <div className="mt-4 text-center text-gray-500 text-sm">
                    Use arrow keys to move
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div
                    className="w-24 h-24 rounded-2xl mx-auto mb-6 flex items-center justify-center text-5xl"
                    style={{ backgroundColor: selectedGame.color + '30' }}
                  >
                    {selectedGame.icon}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={startGame}
                    className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium mx-auto"
                  >
                    <Play className="w-5 h-5" />
                    Play Game
                  </motion.button>
                  {selectedGame.highScore && (
                    <div className="mt-4 flex items-center justify-center gap-2 text-gray-400">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      High Score: {selectedGame.highScore.toLocaleString()}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Game controls */}
            {isPlaying && (
              <div className="flex items-center justify-center gap-4 p-4 border-t border-gray-800 shrink-0">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={endGame}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-lg"
                >
                  <Pause className="w-4 h-4" />
                  End Game
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startGame}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-lg"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart
                </motion.button>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <Gamepad2 className="w-16 h-16 mx-auto mb-4" />
              <p className="text-lg">Select a game to play</p>
              <p className="text-sm mt-2">Choose from the list on the left</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
