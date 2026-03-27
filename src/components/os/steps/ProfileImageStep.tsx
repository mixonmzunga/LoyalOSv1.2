'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useInstallStore } from '@/store/install-store'
import { Camera, Upload, Check, User } from 'lucide-react'
import { useState, useRef } from 'react'

const STEP_ORDER = ['welcome', 'preferences', 'theme', 'account', 'profileImage', 'security', 'disk', 'installing', 'complete']

const AVATAR_PRESETS = [
  { id: 'gradient-blue', gradient: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)', label: 'Blue' },
  { id: 'gradient-purple', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)', label: 'Purple' },
  { id: 'gradient-green', gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', label: 'Green' },
  { id: 'gradient-orange', gradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)', label: 'Orange' },
  { id: 'gradient-pink', gradient: 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)', label: 'Pink' },
  { id: 'gradient-teal', gradient: 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)', label: 'Teal' },
  { id: 'gradient-red', gradient: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)', label: 'Red' },
  { id: 'gradient-indigo', gradient: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)', label: 'Indigo' },
]

export function ProfileImageStep() {
  const { 
    profileImage, 
    setProfileImage, 
    profileImageType, 
    setProfileImageType,
    username,
    displayName,
    userRole,
    isProfileImageValid,
    nextStep, 
    prevStep, 
    currentStep 
  } = useInstallStore()
  
  const [showCamera, setShowCamera] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  
  const stepIndex = STEP_ORDER.indexOf(currentStep)
  const initials = `${displayName?.charAt(0) || username?.charAt(0) || 'U'}`.toUpperCase()

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfileImage(reader.result as string)
        setProfileImageType('upload')
      }
      reader.readAsDataURL(file)
    }
  }

  // Start camera
  const startCamera = async () => {
    try {
      setCameraError(null)
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 640 } 
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
      setShowCamera(true)
    } catch {
      setCameraError('Unable to access camera. Please check permissions.')
    }
  }

  // Capture photo
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      
      if (ctx) {
        ctx.drawImage(video, 0, 0)
        const imageData = canvas.toDataURL('image/jpeg', 0.9)
        setProfileImage(imageData)
        setProfileImageType('camera')
        stopCamera()
      }
    }
  }

  // Stop camera
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
    setShowCamera(false)
  }

  // Select preset avatar
  const selectPreset = (id: string) => {
    setProfileImage(id)
    setProfileImageType('avatar')
  }

  // Render profile image
  const renderProfileImage = (size: 'lg' | 'md' | 'sm' = 'lg') => {
    const sizeClasses = {
      lg: 'w-32 h-32 text-4xl',
      md: 'w-20 h-20 text-2xl',
      sm: 'w-12 h-12 text-lg'
    }
    
    if (!profileImage) {
      return (
        <div className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center text-white font-medium`}>
          {initials}
        </div>
      )
    }
    
    const preset = AVATAR_PRESETS.find(p => p.id === profileImage)
    if (preset) {
      return (
        <div 
          className={`${sizeClasses[size]} rounded-full flex items-center justify-center text-white font-medium`}
          style={{ background: preset.gradient }}
        >
          {initials}
        </div>
      )
    }
    
    return (
      <img 
        src={profileImage} 
        alt="Profile" 
        className={`${sizeClasses[size]} rounded-full object-cover`}
      />
    )
  }

  return (
    <div className="bg-[#111118] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
      <div className="flex min-h-[500px]">
        {/* Left Panel - Branding */}
        <div className="w-[30%] bg-[#0c0c12] p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/10 rounded-full blur-2xl" />
          
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3 mb-8"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center shadow-lg">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-white font-semibold text-lg">LoyalOS</h2>
                <p className="text-gray-500 text-xs">Profile Setup</p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="relative z-10"
          >
            <p className="text-gray-600 text-sm">Add your profile picture</p>
            <p className="text-gray-500 text-xs mt-2">This helps personalize your experience</p>
          </motion.div>
        </div>

        {/* Right Panel - Content */}
        <div className="flex-1 p-10 flex flex-col">
          {/* Progress */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 mb-6"
          >
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div key={num} className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                    stepIndex + 1 >= num
                      ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                      : 'bg-white/5 text-gray-600'
                  }`}
                >
                  {num}
                </div>
                {num < 6 && (
                  <div
                    className={`w-6 h-0.5 rounded transition-all duration-300 ${
                      stepIndex + 1 > num ? 'bg-gradient-to-r from-pink-500 to-purple-500' : 'bg-white/5'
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
            >
              <h1 className="text-2xl font-light text-white mb-1">
                Set Your Profile Picture
              </h1>
              <p className="text-gray-400 mb-6">
                Choose how you'll appear across LoyalOS
              </p>
            </motion.div>

            {/* Current Profile Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-6 mb-8 p-4 bg-white/5 rounded-xl"
            >
              {renderProfileImage('lg')}
              <div>
                <h3 className="text-white font-medium">{displayName || username || 'User'}</h3>
                <p className="text-gray-500 text-sm">{userRole === 'admin' ? 'Administrator' : 'Standard User'}</p>
                <div className="flex items-center gap-2 mt-2">
                  {profileImage && (
                    <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full">
                      ✓ Image set
                    </span>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Camera View */}
            <AnimatePresence>
              {showCamera && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mb-6"
                >
                  <div className="relative rounded-xl overflow-hidden bg-black">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline
                      className="w-full max-w-sm mx-auto"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                  </div>
                  <div className="flex justify-center gap-3 mt-4">
                    <button
                      onClick={stopCamera}
                      className="px-4 py-2 bg-white/10 rounded-lg text-gray-400 hover:bg-white/20 hover:text-white transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={capturePhoto}
                      className="px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-medium"
                    >
                      Capture
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!showCamera && (
              <>
                {/* Upload & Camera Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="grid grid-cols-2 gap-4 mb-6"
                >
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group"
                  >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2 group-hover:text-white transition-colors" />
                    <p className="text-white text-sm font-medium">Upload Photo</p>
                    <p className="text-gray-500 text-xs mt-1">JPG, PNG up to 5MB</p>
                  </button>
                  <button
                    onClick={startCamera}
                    className="p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group"
                  >
                    <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2 group-hover:text-white transition-colors" />
                    <p className="text-white text-sm font-medium">Take Photo</p>
                    <p className="text-gray-500 text-xs mt-1">Use your camera</p>
                  </button>
                </motion.div>

                {cameraError && (
                  <p className="text-red-400 text-xs mb-4 flex items-center gap-1">
                    {cameraError}
                  </p>
                )}

                {/* Preset Avatars */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-gray-500 text-xs">or choose a preset</span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                  
                  <div className="flex flex-wrap gap-3 justify-center">
                    {AVATAR_PRESETS.map((avatar) => (
                      <motion.button
                        key={avatar.id}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => selectPreset(avatar.id)}
                        className={`relative w-14 h-14 rounded-full transition-all ${
                          profileImage === avatar.id 
                            ? 'ring-2 ring-white ring-offset-2 ring-offset-[#111118]' 
                            : ''
                        }`}
                        style={{ 
                          background: avatar.gradient,
                          boxShadow: profileImage === avatar.id ? `0 0 20px ${avatar.gradient.includes('blue') ? '#3B82F6' : avatar.gradient.includes('purple') ? '#8B5CF6' : '#F97316'}40` : '0 4px 15px rgba(0,0,0,0.3)'
                        }}
                      >
                        <span className="text-white text-lg font-medium">{initials}</span>
                        {profileImage === avatar.id && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
                          >
                            <Check className="w-3 h-3 text-white" />
                          </motion.div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              </>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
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
              className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 text-gray-400 rounded-xl hover:bg-white/10 hover:text-white transition-all duration-300"
            >
              Back
            </button>
            <button
              onClick={nextStep}
              disabled={!isProfileImageValid()}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-xl font-medium shadow-lg shadow-pink-500/20 hover:shadow-pink-500/30 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              Continue
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
