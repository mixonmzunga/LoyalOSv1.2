'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Delete, Divide, X, Minus, Plus, Equal, Percent } from 'lucide-react'

export function CalculatorApp() {
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState<number | null>(null)
  const [operation, setOperation] = useState<string | null>(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit)
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? digit : display + digit)
    }
  }

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  const clear = () => {
    setDisplay('0')
    setPreviousValue(null)
    setOperation(null)
    setWaitingForOperand(false)
  }

  const toggleSign = () => {
    setDisplay(String(-parseFloat(display)))
  }

  const percentage = () => {
    setDisplay(String(parseFloat(display) / 100))
  }

  const performOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display)

    if (previousValue === null) {
      setPreviousValue(inputValue)
    } else if (operation) {
      const currentValue = previousValue || 0
      let result = 0

      switch (operation) {
        case '+':
          result = currentValue + inputValue
          break
        case '-':
          result = currentValue - inputValue
          break
        case '×':
          result = currentValue * inputValue
          break
        case '÷':
          result = currentValue / inputValue
          break
      }

      setDisplay(String(result))
      setPreviousValue(result)
    }

    setWaitingForOperand(true)
    setOperation(nextOperation)
  }

  const calculate = () => {
    if (!operation || previousValue === null) return

    const inputValue = parseFloat(display)
    let result = 0

    switch (operation) {
      case '+':
        result = previousValue + inputValue
        break
      case '-':
        result = previousValue - inputValue
        break
      case '×':
        result = previousValue * inputValue
        break
      case '÷':
        result = previousValue / inputValue
        break
    }

    setDisplay(String(result))
    setPreviousValue(null)
    setOperation(null)
    setWaitingForOperand(true)
  }

  const buttons = [
    { label: 'AC', action: clear, type: 'function' },
    { label: '±', action: toggleSign, type: 'function' },
    { label: '%', action: percentage, type: 'function' },
    { label: '÷', action: () => performOperation('÷'), type: 'operator', icon: Divide },
    { label: '7', action: () => inputDigit('7'), type: 'number' },
    { label: '8', action: () => inputDigit('8'), type: 'number' },
    { label: '9', action: () => inputDigit('9'), type: 'number' },
    { label: '×', action: () => performOperation('×'), type: 'operator', icon: X },
    { label: '4', action: () => inputDigit('4'), type: 'number' },
    { label: '5', action: () => inputDigit('5'), type: 'number' },
    { label: '6', action: () => inputDigit('6'), type: 'number' },
    { label: '-', action: () => performOperation('-'), type: 'operator', icon: Minus },
    { label: '1', action: () => inputDigit('1'), type: 'number' },
    { label: '2', action: () => inputDigit('2'), type: 'number' },
    { label: '3', action: () => inputDigit('3'), type: 'number' },
    { label: '+', action: () => performOperation('+'), type: 'operator', icon: Plus },
    { label: '0', action: () => inputDigit('0'), type: 'number', wide: true },
    { label: '.', action: inputDecimal, type: 'number' },
    { label: '=', action: calculate, type: 'equals', icon: Equal },
  ]

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-900 to-black p-4">
      {/* Display */}
      <div className="flex-1 flex items-end justify-end p-4 mb-4">
        <motion.div
          key={display}
          initial={{ opacity: 0.5, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-right"
        >
          <span className="text-5xl font-light text-white">
            {display.length > 9 ? parseFloat(display).toExponential(4) : display}
          </span>
        </motion.div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-4 gap-3">
        {buttons.map((btn, index) => {
          const Icon = btn.icon
          const isWide = btn.broad || btn.wide

          let bgColor = 'bg-gray-700 hover:bg-gray-600'
          let textColor = 'text-white'

          if (btn.type === 'function') {
            bgColor = 'bg-gray-400 hover:bg-gray-300'
            textColor = 'text-black'
          } else if (btn.type === 'operator' || btn.type === 'equals') {
            bgColor = 'bg-orange-500 hover:bg-orange-400'
          }

          return (
            <motion.button
              key={btn.label}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={btn.action}
              className={`${bgColor} ${textColor} rounded-full flex items-center justify-center text-xl font-medium transition-colors ${isWide ? 'col-span-2' : ''}`}
              style={{
                height: '56px',
                minWidth: isWide ? '120px' : '56px',
              }}
            >
              {Icon ? <Icon className="w-6 h-6" /> : btn.label}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
