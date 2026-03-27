'use client'

import { motion } from 'framer-motion'
import { useInstallStore, PasswordStrength } from '@/store/install-store'
import { User, Monitor, Shield, AlertCircle, Check, Eye, EyeOff, Lock, Cpu } from 'lucide-react'
import { useState } from 'react'

const STEP_ORDER = ['welcome', 'preferences', 'theme', 'account', 'profileImage', 'security', 'disk', 'installing', 'complete']

const getPasswordStrengthColor = (strength: PasswordStrength) => {
  switch (strength) {
    case 'weak': return 'bg-red-500'
    case 'medium': return 'bg-yellow-500'
    case 'strong': return 'bg-green-500'
    case 'very-strong': return 'bg-emerald-500'
  }
}

const getPasswordStrengthLabel = (strength: PasswordStrength) => {
  switch (strength) {
    case 'weak': return 'Weak'
    case 'medium': return 'Medium'
    case 'strong': return 'Strong'
    case 'very-strong': return 'Very Strong'
  }
}

export function AccountStep() {
  const { 
    username, setUsername, 
    displayName, setDisplayName, 
    password, setPassword,
    confirmPassword, setConfirmPassword,
    userRole, setUserRole,
    deviceName, setDeviceName,
    getPasswordStrength,
    isAccountValid,
    nextStep, 
    prevStep, 
    currentStep 
  } = useInstallStore()
  
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  
  const stepIndex = STEP_ORDER.indexOf(currentStep)
  const passwordStrength = getPasswordStrength()
  const accountValid = isAccountValid()
  
  const validateUsername = (value: string) => {
    if (value.length < 3) {
      setUsernameError('Username must be at least 3 characters')
      return false
    }
    if (!/^[a-zA-Z0-9_]+$/.test(value)) {
      setUsernameError('Only letters, numbers, and underscores')
      return false
    }
    setUsernameError(null)
    return true
  }

  const handleUsernameChange = (value: string) => {
    setUsername(value.toLowerCase())
    validateUsername(value)
  }

  const generateDeviceName = () => {
    const adjectives = ['Swift', 'Bright', 'Calm', 'Noble', 'Royal', 'Smart', 'Quick', 'Prime']
    const nouns = ['Desktop', 'Station', 'Hub', 'Node', 'Core', 'Base', 'Center']
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)]
    const noun = nouns[Math.floor(Math.random() * nouns.length)]
    setDeviceName(`${adj}-${noun}`)
  }

  return (
    <div className="bg-[#111118] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
      <div className="flex min-h-[480px]">
        {/* Left Panel - Branding */}
        <div className="w-[28%] bg-[#0c0c12] p-7 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-28 h-28 bg-blue-500/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl" />
          
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-white font-semibold text-lg">LoyalOS</h2>
                <p className="text-gray-500 text-xs">Account Setup</p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="relative z-10"
          >
            <p className="text-gray-500 text-sm">Create your primary admin account</p>
          </motion.div>
        </div>

        {/* Right Panel - Content */}
        <div className="flex-1 p-7 flex flex-col">
          {/* Progress indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 mb-5"
          >
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div key={num} className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-medium transition-all ${
                    stepIndex + 1 >= num
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                      : 'bg-white/5 text-gray-600'
                  }`}
                >
                  {num}
                </div>
                {num < 6 && (
                  <div
                    className={`w-5 h-0.5 rounded transition-all ${
                      stepIndex + 1 > num ? 'bg-gradient-to-r from-blue-500 to-cyan-500' : 'bg-white/5'
                    }`}
                  />
                )}
              </div>
            ))}
          </motion.div>

          {/* Content */}
          <div className="flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-5"
            >
              <h1 className="text-xl font-light text-white mb-1">
                Create Your Account
              </h1>
              <p className="text-gray-400 text-sm">
                Set up your primary administrator account
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              {/* Row 1: Username & Display Name */}
              <div className="grid grid-cols-2 gap-4">
                {/* Username */}
                <div>
                  <label className="flex items-center gap-1.5 text-gray-400 text-sm mb-2">
                    <User className="w-4 h-4" />
                    Username
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => handleUsernameChange(e.target.value)}
                      placeholder="Enter username"
                      className="w-full px-4 py-2.5 bg-[#0c0c12] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-blue-500/50 transition-all"
                    />
                    {username.length >= 3 && !usernameError && (
                      <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                    )}
                  </div>
                  {usernameError && (
                    <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {usernameError}
                    </p>
                  )}
                </div>

                {/* Display Name */}
                <div>
                  <label className="flex items-center gap-1.5 text-gray-400 text-sm mb-2">
                    <User className="w-4 h-4" />
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How should we call you?"
                    className="w-full px-4 py-2.5 bg-[#0c0c12] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
              </div>

              {/* Row 2: Password & Confirm */}
              <div className="grid grid-cols-2 gap-4">
                {/* Password */}
                <div>
                  <label className="flex items-center gap-1.5 text-gray-400 text-sm mb-2">
                    <Lock className="w-4 h-4" />
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create password"
                      className="w-full px-4 py-2.5 pr-10 bg-[#0c0c12] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-blue-500/50 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: passwordStrength === 'weak' ? '25%' : passwordStrength === 'medium' ? '50%' : passwordStrength === 'strong' ? '75%' : '100%' }}
                          className={`h-full rounded-full ${getPasswordStrengthColor(passwordStrength)}`}
                        />
                      </div>
                      <span className={`text-xs ${
                        passwordStrength === 'weak' ? 'text-red-400' :
                        passwordStrength === 'medium' ? 'text-yellow-400' :
                        passwordStrength === 'strong' ? 'text-green-400' : 'text-emerald-400'
                      }`}>
                        {getPasswordStrengthLabel(passwordStrength)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="flex items-center gap-1.5 text-gray-400 text-sm mb-2">
                    <Lock className="w-4 h-4" />
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className="w-full px-4 py-2.5 pr-10 bg-[#0c0c12] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-blue-500/50 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Passwords do not match
                    </p>
                  )}
                </div>
              </div>

              {/* Row 3: Account Type & Device Name */}
              <div className="grid grid-cols-2 gap-4">
                {/* Account Type */}
                <div>
                  <label className="flex items-center gap-1.5 text-gray-400 text-sm mb-2">
                    <Shield className="w-4 h-4" />
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setUserRole('admin')}
                      className={`p-3 rounded-lg text-center transition-all ${
                        userRole === 'admin'
                          ? 'bg-blue-500/20 border border-blue-500'
                          : 'bg-white/5 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <Shield className={`w-5 h-5 mx-auto mb-1 ${userRole === 'admin' ? 'text-blue-400' : 'text-gray-500'}`} />
                      <p className="text-white text-sm font-medium">Admin</p>
                      <p className="text-gray-500 text-xs">Full access</p>
                    </button>
                    <button
                      onClick={() => setUserRole('standard')}
                      className={`p-3 rounded-lg text-center transition-all ${
                        userRole === 'standard'
                          ? 'bg-blue-500/20 border border-blue-500'
                          : 'bg-white/5 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <User className={`w-5 h-5 mx-auto mb-1 ${userRole === 'standard' ? 'text-blue-400' : 'text-gray-500'}`} />
                      <p className="text-white text-sm font-medium">Standard</p>
                      <p className="text-gray-500 text-xs">Limited</p>
                    </button>
                  </div>
                </div>

                {/* Device Name */}
                <div>
                  <label className="flex items-center gap-1.5 text-gray-400 text-sm mb-2">
                    <Monitor className="w-4 h-4" />
                    Device Name
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={deviceName}
                        onChange={(e) => setDeviceName(e.target.value)}
                        placeholder="e.g., Victoria-PC"
                        className="w-full px-4 py-2.5 bg-[#0c0c12] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-blue-500/50 transition-all"
                      />
                      {deviceName.length > 0 && (
                        <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                      )}
                    </div>
                    <button
                      onClick={generateDeviceName}
                      className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-all"
                      title="Generate random name"
                    >
                      <Cpu className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-gray-600 text-xs mt-1.5">Used for network discovery</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-between pt-4"
          >
            <button
              onClick={prevStep}
              className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 text-gray-400 rounded-lg hover:bg-white/10 hover:text-white transition-all text-sm"
            >
              Back
            </button>
            <button
              onClick={nextStep}
              disabled={!accountValid}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm"
            >
              Continue
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
