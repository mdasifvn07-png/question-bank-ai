import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const navigate = useNavigate()
  const user     = JSON.parse(localStorage.getItem('user') || '{}')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-400">📚 Question Bank AI</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">Hello, {user.name || 'Student'} 👋</span>
          <button onClick={logout}
            className="text-sm text-gray-500 hover:text-red-400 transition">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-8 py-16 text-center">
        <h2 className="text-4xl font-bold mb-4">What do you want to do?</h2>
        <p className="text-gray-400 mb-12">Choose a mode to start generating questions</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button onClick={() => navigate('/generate?mode=student_content')}
            className="bg-gray-900 border border-gray-700 hover:border-blue-500 rounded-2xl p-8 text-left transition group">
            <div className="text-5xl mb-4">📄</div>
            <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition">
              Upload My Content
            </h3>
            <p className="text-gray-400 text-sm">
              Upload a PDF or Word document, or paste text.
              Questions generated ONLY from your content.
            </p>
            <span className="mt-4 inline-block text-xs bg-blue-900/50 border border-blue-700 text-blue-300 px-3 py-1 rounded-full">
              MODE 1
            </span>
          </button>

          <button onClick={() => navigate('/generate?mode=internet')}
            className="bg-gray-900 border border-gray-700 hover:border-purple-500 rounded-2xl p-8 text-left transition group">
            <div className="text-5xl mb-4">🌐</div>
            <h3 className="text-xl font-bold mb-2 group-hover:text-purple-400 transition">
              Enter a Topic
            </h3>
            <p className="text-gray-400 text-sm">
              Type any topic like "UPSC — Indian Constitution".
              Claude AI generates high-quality questions.
            </p>
            <span className="mt-4 inline-block text-xs bg-purple-900/50 border border-purple-700 text-purple-300 px-3 py-1 rounded-full">
              MODE 2
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}