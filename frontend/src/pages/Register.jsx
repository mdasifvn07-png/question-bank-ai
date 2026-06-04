import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { registerUser } from '../api/authApi'

export default function Register() {
  const [form, setForm]       = useState({ name: '', email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await registerUser(form)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify({ name: data.name, email: data.email }))
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-white mb-2">Create Account 🚀</h1>
        <p className="text-gray-400 mb-8">Join the AI Question Bank</p>

        {error && (
          <p className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg text-sm mb-4">
            {error}
          </p>
        )}

        <div className="space-y-4">
          {[
            { label: 'Full Name', key: 'name',     type: 'text',     ph: 'Asif Khan' },
            { label: 'Email',     key: 'email',    type: 'email',    ph: 'you@example.com' },
            { label: 'Password',  key: 'password', type: 'password', ph: '••••••••' }
          ].map(({ label, key, type, ph }) => (
            <div key={key}>
              <label className="block text-sm text-gray-400 mb-1">{label}</label>
              <input type={type} placeholder={ph}
                value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none" />
            </div>
          ))}
        </div>

        <button onClick={handleRegister} disabled={loading}
          className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition">
          {loading ? 'Creating account...' : 'Create Account'}
        </button>

        <p className="text-center text-gray-500 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-400 hover:underline">Log In</Link>
        </p>
      </div>
    </div>
  )
}