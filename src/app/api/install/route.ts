import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import * as crypto from 'crypto'

// Simple hash function for passwords
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

// Hash pattern lock points
function hashPattern(pattern: number[]): string {
  return crypto.createHash('sha256').update(pattern.join('-')).digest('hex')
}

// GET - Check installation status
export async function GET() {
  try {
    const installation = await db.installation.findFirst()
    
    if (!installation || !installation.isInstalled) {
      return NextResponse.json({
        isInstalled: false,
        installation: null
      })
    }
    
    return NextResponse.json({
      isInstalled: true,
      installation: {
        id: installation.id,
        installedAt: installation.installedAt,
        theme: installation.theme,
        accentColor: installation.accentColor,
        deviceName: installation.deviceName,
        username: installation.username,
        displayName: installation.displayName,
        language: installation.language,
        region: installation.region,
        keyboardLayout: installation.keyboardLayout,
        timezone: installation.timezone,
        hasPassword: installation.hasPassword,
        hasPatternLock: installation.hasPatternLock,
        biometricsEnabled: installation.biometricsEnabled,
      }
    })
  } catch (error) {
    console.error('Error checking installation status:', error)
    return NextResponse.json({ 
      isInstalled: false,
      error: 'Failed to check installation status' 
    }, { status: 500 })
  }
}

// POST - Complete installation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      // Account
      username, 
      displayName, 
      password,
      hasPassword,
      userRole,
      
      // Device
      deviceName,
      
      // Theme
      theme,
      accentColor,
      
      // Locale
      language, 
      region, 
      keyboardLayout, 
      timezone, 
      
      // Security
      patternLock,
      hasPatternLock,
      biometricsEnabled,
      
      // Profile
      profileImage,
    } = body
    
    // Hash password if provided
    const passwordHash = password ? hashPassword(password) : null
    
    // Hash pattern lock if provided
    const patternLockHash = patternLock && patternLock.length > 0 
      ? hashPattern(patternLock) 
      : null
    
    // Check if installation exists
    const existing = await db.installation.findFirst()
    
    const installationData = {
      isInstalled: true,
      installedAt: new Date(),
      
      // Theme
      theme: theme || 'dark',
      accentColor: accentColor || '#F97316',
      
      // Device
      deviceName: deviceName || 'LoyalOS-PC',
      
      // User
      username: username || 'user',
      displayName: displayName || 'User',
      language: language || 'en-US',
      region: region || 'US',
      keyboardLayout: keyboardLayout || 'en-US',
      timezone: timezone || 'America/New_York',
      
      // Security
      passwordHash: passwordHash,
      hasPassword: hasPassword ?? !!password,
      patternLock: patternLockHash,
      hasPatternLock: hasPatternLock ?? false,
      biometricsEnabled: biometricsEnabled ?? false,
      
      // Profile
      profileImage: profileImage,
    }
    
    let installation
    
    if (existing) {
      // Update existing installation
      installation = await db.installation.update({
        where: { id: existing.id },
        data: installationData
      })
    } else {
      // Create new installation
      installation = await db.installation.create({
        data: installationData
      })
    }
    
    // Create or update OS user
    const existingUser = await db.oSUser.findFirst()
    
    if (existingUser) {
      await db.oSUser.update({
        where: { id: existingUser.id },
        data: {
          username: username || 'user',
          password: passwordHash || '',
          displayName: displayName || 'User',
          avatar: profileImage,
          role: userRole || 'admin',
        }
      })
    } else {
      await db.oSUser.create({
        data: {
          username: username || 'user',
          password: passwordHash || '',
          displayName: displayName || 'User',
          avatar: profileImage,
          role: userRole || 'admin',
        }
      })
    }
    
    return NextResponse.json({ success: true, installation })
  } catch (error) {
    console.error('Error completing installation:', error)
    return NextResponse.json({ error: 'Failed to complete installation' }, { status: 500 })
  }
}
