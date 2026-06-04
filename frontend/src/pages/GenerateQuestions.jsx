import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { generateQuestions } from '../api/questionsApi'

export default function GenerateQuestions() {
  const [params]               = useSearchParams()
  const mode                   = params.get('mode') || 'student_content'
  const navigate               = useNavigate()
  const [file, setFile]        = useState(null)
  const [pastedText, setPasted]= useState('')
  const [topic, setTopic]      = useState('')
  const [numQ, setNumQ]        = useState(10)
  const [difficulty, setDiff]  = useState('Medium')
  const [loading, setLoading]  = useState(false)
  const [questions, setQs]     = useState([])
  const [error, setError]      = useState('')

  const handleGenerate = async () => {
    setLoading(true); setError(''); setQs([])
    try {
      const fd = new FormData()
      fd.append('mode', mode)
      fd.append('num_questions', numQ)
      fd.append('difficulty', difficulty)
      if (mode === 'student_content') {
        if (file) fd.append('file', file)
        else      fd.append('pasted_text', pastedText)
      } else {
        fd.append('topic', topic)
      }
      const { data } = await generateQuestions(fd)
      setQs(data.questions)
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Try again.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-8 py-4 flex items-center gap-4">
        <button onClick={() => navigate('/dashboard')}
          className="text-gray-400 hover:text-white">← Back</button>
        <h1 className="font-bold text-lg">
          {mode === 'student_content' ? '📄 Generate from My Content' : '🌐 Generate from Topic'}
        </h1>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        {mode === 'student_content' ? (
          <div className="space-y-4">
            <label className="block text-sm text-gray-400">Upload PDF or DOCX</label>
            <input type="file" accept=".pdf,.docx"
              onChange={e => setFile(e.target.files[0])}
              className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:bg-blue-600 file:text-white file:rounded-lg file:border-0 file:cursor-pointer" />
            <p className="text-center text-gray-600">— OR paste text below —</p>
            <textarea rows={7} value={pastedText}
              onChange={e => setPasted(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl p-4 text-sm resize-none focus:border-blue-500 focus:outline-none"
              placeholder="Paste your study notes here..." />
          </div>
        ) : (
          <div>
            <label className="block text-sm text-gray-400 mb-2">Topic / Prompt</label>
            <input value={topic} onChange={e => setTopic(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-5 py-4 focus:border-purple-500 focus:outline-none"
              placeholder="e.g. UPSC — Fundamental Rights of the Indian Constitution" />
          </div>
        )}

        <div className="flex flex-wrap gap-6 mt-6">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Number of Questions</label>
            <input type="number" min={1} max={30} value={numQ}
              onChange={e => setNumQ(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 w-28 text-white" />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Difficulty</label>
            <select value={difficulty} onChange={e => setDiff(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white">
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-red-400 text-sm bg-red-900/30 border border-red-800 rounded-lg p-3">
            {error}
          </p>
        )}

        <button onClick={handleGenerate} disabled={loading}
          className="mt-8 w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition text-lg">
          {loading ? '⏳ Generating... (this takes 20–40 seconds)' : '✨ Generate Questions'}
        </button>

        {questions.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold mb-6 text-green-400">
              ✅ {questions.length} Questions Generated!
            </h2>
            {questions.map((q, i) => (
              <div key={i} className="bg-gray-900 border border-gray-700 rounded-2xl p-6 mb-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <p className="font-semibold text-white">Q{i+1}. {q.question_text}</p>
                  <div className="flex gap-2 shrink-0">
                    <span className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded">{q.difficulty}</span>
                    <span className="text-xs bg-blue-900/50 text-blue-300 border border-blue-800 px-2 py-1 rounded">{q.topic_tag}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {q.options.map((opt, j) => (
                    <div key={j} className={`flex items-center gap-3 p-3 rounded-lg ${
                      opt === q.correct_answer
                        ? 'bg-green-900/40 border border-green-700'
                        : 'bg-gray-800 border border-gray-700'
                    }`}>
                      <span className={`font-mono text-sm font-bold ${
                        opt === q.correct_answer ? 'text-green-400' : 'text-gray-500'
                      }`}>{'ABCD'[j]}</span>
                      <span className={opt === q.correct_answer ? 'text-green-300' : 'text-gray-300'}>{opt}</span>
                      {opt === q.correct_answer &&
                        <span className="ml-auto text-green-500 text-sm">✓ Correct</span>
                      }
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-blue-900/20 border border-blue-800 rounded-lg">
                  <p className="text-sm text-blue-300">
                    💡 <strong>Explanation:</strong> {q.explanation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}