import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST - Uninstall the OS
export async function POST() {
  try {
    const installation = await db.installation.findFirst()
    
    if (!installation) {
      // Create a new uninstalled state
      await db.installation.create({
        data: {
          isInstalled: false,
          uninstalledAt: new Date(),
        }
      })
      
      // Delete all OS users
      await db.oSUser.deleteMany()
      
      return NextResponse.json({ success: true, message: 'OS uninstalled successfully' })
    }
    
    // Mark as uninstalled
    await db.installation.update({
      where: { id: installation.id },
      data: {
        isInstalled: false,
        uninstalledAt: new Date(),
      }
    })
    
    // Delete all OS users
    await db.oSUser.deleteMany()
    
    return NextResponse.json({ success: true, message: 'OS uninstalled successfully' })
  } catch (error) {
    console.error('Error uninstalling:', error)
    return NextResponse.json({ error: 'Failed to uninstall' }, { status: 500 })
  }
}
