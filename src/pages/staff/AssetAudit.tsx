import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import type { Database } from '../../types/database.types'
import { Camera, Check, X, ArrowLeft } from 'lucide-react'

type Asset = Database['public']['Tables']['fixed_assets']['Row']

export default function AssetAudit() {
    const { assetId } = useParams()
    const navigate = useNavigate()
    const [asset, setAsset] = useState<Asset | null>(null)
    const [loading, setLoading] = useState(true)

    // Form State
    const [location, setLocation] = useState('')
    const [responsible, setResponsible] = useState('')
    const [status, setStatus] = useState(true) // true = active/good
    const [comments, setComments] = useState('')
    const [photo, setPhoto] = useState<File | null>(null)
    const [uploading, setUploading] = useState(false)

    useEffect(() => {
        if (assetId) fetchAsset(assetId)
    }, [assetId])

    const fetchAsset = async (id: string) => {
        const { data, error } = await supabase
            .from('fixed_assets')
            .select('*')
            .eq('asset_number', id)
            .single()

        if (error) {
            alert('Asset not found!')
            navigate('/staff')
        } else {
            setAsset(data)
            setLocation(data.location || '')
            setResponsible(data.responsible || '')
            setStatus(data.is_in_use ?? true)
        }
        setLoading(false)
    }

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setPhoto(e.target.files[0])
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!asset || !assetId) return

        setUploading(true)
        let photoUrl = null

        if (photo) {
            const fileName = `${assetId}-${Date.now()}.jpg`
            const { error } = await supabase.storage
                .from('audit-photos')
                .upload(fileName, photo)

            if (error) {
                alert('Photo upload failed: ' + error.message)
                setUploading(false)
                return
            }

            const { data: { publicUrl } } = supabase.storage
                .from('audit-photos')
                .getPublicUrl(fileName)

            photoUrl = publicUrl
        }

        const user = await supabase.auth.getUser()

        const { error } = await supabase.from('inventory_logs').insert({
            asset_number: assetId,
            scanned_by: user.data.user?.id,
            verified_location: location,
            verified_responsible: responsible,
            verified_status: status,
            audit_comments: comments,
            audit_photo_url: photoUrl
        })

        if (error) {
            alert('Failed to save audit: ' + error.message)
        } else {
            alert('Audit saved successfully!')
            navigate('/staff')
        }
        setUploading(false)
    }

    if (loading) return <div className="p-4">Loading Asset...</div>
    if (!asset) return <div className="p-4">Asset not found.</div>

    return (
        <div className="p-4 bg-gray-50 min-h-screen pb-20">
            <div className="flex items-center mb-4">
                <button onClick={() => navigate(-1)} className="mr-4">
                    <ArrowLeft />
                </button>
                <h1 className="text-xl font-bold">Audit Asset</h1>
            </div>

            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="text-sm text-gray-500">Asset Number</div>
                <div className="text-2xl font-bold mb-2">{asset.asset_number}</div>

                <div className="text-sm text-gray-500">Description</div>
                <div className="font-medium mb-2">{asset.description}</div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <div className="text-sm text-gray-500">Brand</div>
                        <div>{asset.brand || '-'}</div>
                    </div>
                    <div>
                        <div className="text-sm text-gray-500">Serial</div>
                        <div>{asset.serial_number || '-'}</div>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-white p-4 rounded-lg shadow space-y-4">
                    <h2 className="font-semibold text-lg border-b pb-2">Audit Verification</h2>

                    <div>
                        <label className="block text-sm font-medium mb-1">Verify Location</label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Verify Responsible</label>
                        <input
                            type="text"
                            value={responsible}
                            onChange={(e) => setResponsible(e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Status</label>
                        <div className="flex space-x-4">
                            <button
                                type="button"
                                className={`flex-1 p-2 rounded flex items-center justify-center ${status ? 'bg-green-100 border-2 border-green-500 text-green-700' : 'bg-gray-100 border'}`}
                                onClick={() => setStatus(true)}
                            >
                                <Check size={16} className="mr-2" /> Active
                            </button>
                            <button
                                type="button"
                                className={`flex-1 p-2 rounded flex items-center justify-center ${!status ? 'bg-red-100 border-2 border-red-500 text-red-700' : 'bg-gray-100 border'}`}
                                onClick={() => setStatus(false)}
                            >
                                <X size={16} className="mr-2" /> Issue/Inactive
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Photo Evidence</label>
                        <label className="flex items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50">
                            <div className="text-center">
                                <Camera className="mx-auto h-8 w-8 text-gray-400" />
                                <span className="text-sm text-gray-500">{photo ? 'Change Photo' : 'Take Photo'}</span>
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                capture="environment"
                                className="hidden"
                                onChange={handlePhotoChange}
                            />
                        </label>
                        {photo && <div className="text-xs text-center mt-1 text-green-600">Selected: {photo.name}</div>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Comments</label>
                        <textarea
                            value={comments}
                            onChange={(e) => setComments(e.target.value)}
                            className="w-full p-2 border rounded h-20"
                            placeholder="Any issues or notes..."
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={uploading}
                    className="w-full py-4 bg-blue-600 text-white font-bold rounded-lg shadow hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {uploading ? 'Toploading...' : 'Submit Audit'}
                </button>
            </form>
        </div>
    )
}
