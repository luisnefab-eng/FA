import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Database } from '../types/database.types'

type Profile = Database['public']['Tables']['user_profiles']['Row']

export default function AuthGuard({ requiredRole }: { requiredRole?: 'admin' | 'staff' }) {
    const [loading, setLoading] = useState(true)
    const [profile, setProfile] = useState<Profile | null>(null)
    const location = useLocation()

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                setLoading(false)
                return
            }

            const { data } = await supabase
                .from('user_profiles')
                .select('*')
                .eq('id', session.user.id)
                .single()

            setProfile(data)
            setLoading(false)
        }

        checkUser()
    }, [])

    if (loading) {
        return <div className="flex h-screen items-center justify-center">Loading...</div>
    }

    if (!profile) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    if (requiredRole && profile.role !== requiredRole) {
        // If admin tries to access staff, maybe allow? Assume roles are exclusive for now or strict.
        // If strict role check:
        if (requiredRole === 'admin' && profile.role !== 'admin') {
            return <div className="p-4">Access Denied. Admin only.</div>
        }
    }

    return <Outlet context={{ profile }} />
}
