import { useState, useEffect, createContext, useContext, useCallback, useRef } from 'react'
import { auth } from '../services/supabaseClient'
import { accessRequestService } from '../services/accessRequestService'
import { normalizeStaffRole, STAFF_ROLES } from '../constants/roles'

export const SESSION_KEYS = {
  GUEST_MODE: 'cest_guest_mode',
}

export function getUserDisplayName(user) {
  if (!user) return 'Administrator'
  const meta = user.user_metadata?.full_name || user.user_metadata?.name
  if (meta) return String(meta).split(' ')[0]
  const email = user.email || ''
  const local = email.split('@')[0] || 'Administrator'
  return local.charAt(0).toUpperCase() + local.slice(1)
}

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isGuestMode, setIsGuestMode] = useState(false)
  const [guestProfile, setGuestProfile] = useState(null)
  const [guestDisconnected, setGuestDisconnected] = useState(false)
  const guestStatusRef = useRef(null)

  const refreshGuestProfile = useCallback(async () => {
    const previousStatus = guestStatusRef.current
    const synced = await accessRequestService.syncGuestProfileFromServer()
    const next = synced ?? accessRequestService.getGuestProfile()
    if (previousStatus === 'approved' && next?.status === 'declined') {
      const updated = { ...next, disconnectedByAdmin: true }
      accessRequestService.setGuestProfile(updated)
      setGuestDisconnected(true)
      guestStatusRef.current = updated.status
      setGuestProfile(updated)
      return
    }
    guestStatusRef.current = next?.status ?? null
    setGuestProfile(next)
  }, [])

  useEffect(() => {
    let mounted = true

    const authTimeout = setTimeout(() => {
      if (mounted && loading) {
        console.warn('Auth initialization timeout, proceeding without authentication')
        setLoading(false)
      }
    }, 5000)

    const initAuth = async () => {
      const guestActive = sessionStorage.getItem(SESSION_KEYS.GUEST_MODE) === '1'
      if (guestActive) {
        const synced = await accessRequestService.syncGuestProfileFromServer()
        const profile = synced ?? accessRequestService.getGuestProfile()
        if (!mounted) return
        if (!profile?.requestId) {
          sessionStorage.removeItem(SESSION_KEYS.GUEST_MODE)
          accessRequestService.setGuestProfile(null)
          setIsGuestMode(false)
          setGuestProfile(null)
          setLoading(false)
          clearTimeout(authTimeout)
          return
        }
        setIsGuestMode(true)
        setGuestProfile(profile)
        guestStatusRef.current = profile?.status ?? null
        setGuestDisconnected(!!profile?.disconnectedByAdmin)
        setUser(null)
        setSession(null)
        setLoading(false)
        clearTimeout(authTimeout)
        return
      }

      try {
        const activeSession = await auth.getSession()
        if (!mounted) return
        setSession(activeSession)
        setUser(activeSession?.user ?? null)
      } catch (error) {
        if (!mounted) return
        console.error('Auth initialization error:', error)
        setSession(null)
        setUser(null)
      } finally {
        if (mounted) {
          setLoading(false)
          clearTimeout(authTimeout)
        }
      }
    }

    initAuth()

    const { data: { subscription } } = auth.onAuthStateChange((_event, activeSession) => {
      if (!mounted) return

      if (activeSession?.user) {
        sessionStorage.removeItem(SESSION_KEYS.GUEST_MODE)
        accessRequestService.setGuestProfile(null)
        setIsGuestMode(false)
        setGuestProfile(null)
        setSession(activeSession)
        setUser(activeSession.user)
        setLoading(false)
        return
      }

      if (sessionStorage.getItem(SESSION_KEYS.GUEST_MODE) === '1') {
        refreshGuestProfile()
        return
      }

      setSession(activeSession)
      setUser(activeSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      mounted = false
      clearTimeout(authTimeout)
      subscription.unsubscribe()
    }
  }, [refreshGuestProfile, loading])

  useEffect(() => {
    if (!isGuestMode || guestProfile?.status !== 'approved') return undefined
    const timer = setInterval(() => {
      if (!navigator.onLine) return
      refreshGuestProfile()
    }, 5000)
    return () => clearInterval(timer)
  }, [isGuestMode, guestProfile?.status, refreshGuestProfile])

  const startGuestSession = () => {
    sessionStorage.setItem(SESSION_KEYS.GUEST_MODE, '1')
    setIsGuestMode(true)
    setGuestProfile(null)
    setUser(null)
    setSession(null)
    setLoading(false)
  }

  const submitGuestAccessRequest = async (firstName, lastName) => {
    const request = await accessRequestService.submitRequest(firstName, lastName)
    sessionStorage.setItem(SESSION_KEYS.GUEST_MODE, '1')
    const profile = {
      requestId: request.id,
      accessToken: request.accessToken,
      firstName: request.firstName,
      lastName: request.lastName,
      fullName: request.fullName,
      status: request.status,
    }
    accessRequestService.setGuestProfile(profile)
    setGuestProfile(profile)
    guestStatusRef.current = profile.status
    setGuestDisconnected(false)
    setIsGuestMode(true)
    setUser(null)
    setSession(null)
    setLoading(false)
    return request
  }

  const enterGuestMode = () => {
    const profile = accessRequestService.getGuestProfile()
    if (!profile || profile.status !== 'approved') {
      throw new Error('Approved guest profile required')
    }
    sessionStorage.setItem(SESSION_KEYS.GUEST_MODE, '1')
    setGuestProfile(profile)
    setIsGuestMode(true)
    setUser(null)
    setSession(null)
    setLoading(false)
  }

  const exitGuestMode = async () => {
    await accessRequestService.revokeApprovedSessionIfActive()
    sessionStorage.removeItem(SESSION_KEYS.GUEST_MODE)
    accessRequestService.setGuestProfile(null)
    setIsGuestMode(false)
    setGuestProfile(null)
    setGuestDisconnected(false)
    guestStatusRef.current = null
    setUser(null)
    setSession(null)
    setLoading(false)
  }

  const signIn = async (email, password) => {
    setLoading(true)
    try {
      await accessRequestService.revokeApprovedSessionIfActive()
      sessionStorage.removeItem(SESSION_KEYS.GUEST_MODE)
      accessRequestService.setGuestProfile(null)
      setIsGuestMode(false)
      setGuestProfile(null)
      const result = await auth.signIn(email, password)
      const activeSession = result?.session ?? null
      if (activeSession) {
        setSession(activeSession)
        setUser(activeSession.user ?? result?.user ?? null)
      }
      return result
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    setLoading(true)
    try {
      await accessRequestService.revokeApprovedSessionIfActive()
      sessionStorage.removeItem(SESSION_KEYS.GUEST_MODE)
      accessRequestService.setGuestProfile(null)
      setIsGuestMode(false)
      setGuestProfile(null)
      setGuestDisconnected(false)
      guestStatusRef.current = null
      if (user || session) {
        await auth.signOut()
      }
      setUser(null)
      setSession(null)
    } catch (error) {
      console.error('Sign out error:', error)
    } finally {
      setLoading(false)
    }
  }

  const guestNeedsProfile = isGuestMode && !guestProfile?.requestId
  const guestAccessStatus = guestProfile?.status ?? null
  const isAuthenticated = !!user
  const isStaff = isAuthenticated && !isGuestMode
  const staffRole = isStaff ? normalizeStaffRole(user) : null
  const isAdmin = isStaff
  const isViewer = staffRole === STAFF_ROLES.VIEWER
  const canEdit = isStaff && !isViewer
  const canManageUsers = staffRole === STAFF_ROLES.ADMIN
  
  const canViewData = isStaff || (isGuestMode && guestAccessStatus === 'approved')
  const isReadOnly = isGuestMode || isViewer

  const value = {
    user,
    session,
    loading,
    signIn,
    signOut,
    startGuestSession,
    enterGuestMode,
    exitGuestMode,
    submitGuestAccessRequest,
    refreshGuestProfile,
    isGuestMode,
    guestProfile,
    guestNeedsProfile,
    guestAccessStatus,
    guestDisconnected: guestDisconnected || !!guestProfile?.disconnectedByAdmin,
    isReadOnly,
    isAuthenticated,
    isAdmin,
    isStaff,
    staffRole,
    isViewer,
    canEdit,
    canManageUsers,
    canViewData,
    canAccessApp: isAuthenticated || (isGuestMode && !!guestProfile?.requestId),
    displayName: isGuestMode
      ? guestProfile?.firstName || 'Guest'
      : getUserDisplayName(user),
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
