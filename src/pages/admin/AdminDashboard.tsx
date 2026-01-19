import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminDashboard() {
    const [stats, setStats] = useState({ total: 0, scanned: 0, missing: 0 })
    const [loading, setLoading] = useState(true)
    const [assets, setAssets] = useState<any[]>([])
    const [users, setUsers] = useState<any[]>([])
    const [filter, setFilter] = useState<'all' | 'scanned' | 'pending'>('all')
    const [activeTab, setActiveTab] = useState<'inventory' | 'users'>('inventory')

    const fetchStats = async () => {
        // Inventory Stats
        const { data: allAssets } = await supabase.from('fixed_assets').select('asset_number, is_in_use, location, description, updated_at')
        const { data: logs } = await supabase.from('inventory_logs').select('asset_number, scanned_at, verified_status, scanned_by')

        const assetLogMap = new Map()
        logs?.forEach(log => {
            if (!assetLogMap.has(log.asset_number)) {
                assetLogMap.set(log.asset_number, log)
            }
        })

        const scannedCount = assetLogMap.size
        const totalCount = allAssets?.length || 0
        const missingCount = totalCount - scannedCount

        setStats({ total: totalCount, scanned: scannedCount, missing: missingCount })

        const tableData = allAssets?.map(asset => {
            const log = assetLogMap.get(asset.asset_number)
            return {
                ...asset,
                scanned_at: log?.scanned_at,
                scanned_by: log?.scanned_by,
                status: log ? (log.verified_status ? 'Active' : 'Issue') : 'Pending'
            }
        }) || []

        setAssets(tableData)

        // User Stats
        const { data: userData } = await supabase.from('user_profiles').select('*').order('created_at', { ascending: false })
        setUsers(userData || [])

        setLoading(false)
    }

    useEffect(() => {
        fetchStats()
    }, [])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        window.location.href = '/login'
    }

    const toggleRole = async (userId: string, currentRole: string) => {
        const newRole = currentRole === 'admin' ? 'staff' : 'admin'
        // Optimistic update
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))

        const { error } = await supabase.from('user_profiles').update({ role: newRole }).eq('id', userId)
        if (error) {
            alert('Failed to update role')
            // Revert
            setUsers(users.map(u => u.id === userId ? { ...u, role: currentRole } : u))
        }
    }

    const filteredAssets = assets.filter(a => {
        if (filter === 'scanned') return a.status !== 'Pending'
        if (filter === 'pending') return a.status === 'Pending'
        return true
    })

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                <button onClick={handleLogout} className="text-red-600 hover:text-red-800 font-semibold border border-red-200 px-4 py-2 rounded bg-white">Logout</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                    <h3 className="text-gray-500 text-sm uppercase tracking-wide">Total Assets</h3>
                    <p className="text-4xl font-bold text-gray-800">{stats.total}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                    <h3 className="text-gray-500 text-sm uppercase tracking-wide">Scanned Today</h3>
                    <p className="text-4xl font-bold text-gray-800">{stats.scanned}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-500">
                    <h3 className="text-gray-500 text-sm uppercase tracking-wide">Pending Scan</h3>
                    <p className="text-4xl font-bold text-gray-800">{stats.missing}</p>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <div className="space-x-6">
                        <button
                            onClick={() => setActiveTab('inventory')}
                            className={`font-bold pb-1 border-b-2 ${activeTab === 'inventory' ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-700'}`}
                        >
                            Inventory
                        </button>
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`font-bold pb-1 border-b-2 ${activeTab === 'users' ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-700'}`}
                        >
                            User Management
                        </button>
                    </div>

                    {activeTab === 'inventory' && (
                        <div className="space-x-2">
                            <button onClick={() => setFilter('all')} className={`px-3 py-1 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>All</button>
                            <button onClick={() => setFilter('scanned')} className={`px-3 py-1 rounded ${filter === 'scanned' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>Scanned</button>
                            <button onClick={() => setFilter('pending')} className={`px-3 py-1 rounded ${filter === 'pending' ? 'bg-orange-500 text-white' : 'bg-gray-200'}`}>Pending</button>
                        </div>
                    )}
                </div>

                {activeTab === 'inventory' ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-100 text-gray-600 text-sm">
                                    <th className="p-4 border-b">Asset ID</th>
                                    <th className="p-4 border-b">Description</th>
                                    <th className="p-4 border-b">Location</th>
                                    <th className="p-4 border-b">Last Scanned</th>
                                    <th className="p-4 border-b">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={5} className="p-4 text-center">Loading data...</td></tr>
                                ) : filteredAssets.length === 0 ? (
                                    <tr><td colSpan={5} className="p-4 text-center">No assets found.</td></tr>
                                ) : (
                                    filteredAssets.map((asset) => (
                                        <tr key={asset.asset_number} className="hover:bg-gray-50 border-b last:border-0">
                                            <td className="p-4 font-mono text-blue-600">{asset.asset_number}</td>
                                            <td className="p-4">{asset.description}</td>
                                            <td className="p-4">{asset.location}</td>
                                            <td className="p-4 text-sm text-gray-500">
                                                {asset.scanned_at ? new Date(asset.scanned_at).toLocaleString() : '-'}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${asset.status === 'Active' ? 'bg-green-100 text-green-800' :
                                                        asset.status === 'Issue' ? 'bg-red-100 text-red-800' :
                                                            'bg-orange-100 text-orange-800'
                                                    }`}>
                                                    {asset.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-100 text-gray-600 text-sm">
                                    <th className="p-4 border-b">Email</th>
                                    <th className="p-4 border-b">Name</th>
                                    <th className="p-4 border-b">Role</th>
                                    <th className="p-4 border-b">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.length === 0 ? (
                                    <tr><td colSpan={4} className="p-4 text-center">No users found.</td></tr>
                                ) : (
                                    users.map(user => (
                                        <tr key={user.id} className="border-b last:border-0 hover:bg-gray-50">
                                            <td className="p-4">{user.email}</td>
                                            <td className="p-4">{user.full_name || '-'}</td>
                                            <td className="p-4 uppercase text-xs font-bold tracking-wider">
                                                <span className={`px-2 py-1 rounded ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <button
                                                    onClick={() => toggleRole(user.id, user.role || 'staff')}
                                                    className="text-blue-600 hover:underline text-sm font-semibold"
                                                >
                                                    Change to {user.role === 'admin' ? 'Staff' : 'Admin'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
