import { useState } from 'react'
import QrReader from 'react-qr-scanner'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function ScanPage() {
    const navigate = useNavigate()
    const [error, setError] = useState<string | null>(null)

    const handleScan = (data: any) => {
        if (data) {
            // Assuming QR code contains just the Asset Number or a URL ending with it.
            // For now, assume it's the raw Asset ID.
            const assetId = data.text
            navigate(`/staff/asset/${assetId}`)
        }
    }

    const handleError = (err: any) => {
        console.error(err)
        setError('Failed to access camera. Please ensure perms are granted.')
    }

    return (
        <div className="h-screen bg-black flex flex-col">
            <div className="p-4 flex items-center text-white">
                <button onClick={() => navigate(-1)} className="mr-4">
                    <ArrowLeft />
                </button>
                <h1 className="text-lg font-bold">Scan Asset QR</h1>
            </div>

            <div className="flex-1 flex items-center justify-center overflow-hidden">
                {/* @ts-ignore */}
                <QrReader
                    delay={300}
                    onError={handleError}
                    onScan={handleScan}
                    style={{ width: '100%' }}
                    constraints={{
                        video: { facingMode: 'environment' }
                    }}
                />
            </div>

            {error && (
                <div className="p-4 bg-red-600 text-white text-center">
                    {error}
                </div>
            )}

            <div className="p-4 text-center text-gray-400">
                Point camera at the Asset QR Code
            </div>
        </div>
    )
}
