import { useNavigate } from 'react-router-dom'

export default function StaffHome() {
    const navigate = useNavigate()

    return (
        <div className="p-4 space-y-4">
            <h1 className="text-2xl font-bold">Staff Scanner</h1>
            <button
                onClick={() => navigate('/staff/scan')}
                className="w-full py-8 bg-blue-600 text-white text-xl rounded-lg shadow hover:bg-blue-700 font-bold"
            >
                Scan QR Code
            </button>

            <div className="mt-4">
                <h2 className="text-lg font-semibold mb-2">Search Asset</h2>
                <input
                    type="text"
                    placeholder="Enter Asset Number/Desc"
                    className="w-full p-3 border rounded shadow-sm"
                />
            </div>
        </div>
    )
}
