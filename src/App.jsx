import { useState, useEffect } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth } from './firebase'

export default function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  // Tracker state (saved per user in localStorage)
  const [exams, setExams] = useState([])
  const [sessions, setSessions] = useState([])

  // Exam form
  const [subject, setSubject] = useState('')
  const [examDate, setExamDate] = useState('')
  const [targetHours, setTargetHours] = useState('10')

  // Session form
  const [selectedExamId, setSelectedExamId] = useState('')
  const [topic, setTopic] = useState('')
  const [minutes, setMinutes] = useState('45')

  // Pomodoro timer
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [timerRunning, setTimerRunning] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
      if (currentUser) {
        const savedExams = localStorage.getItem(`exams_${currentUser.uid}`)
        const savedSessions = localStorage.getItem(`sessions_${currentUser.uid}`)
        setExams(savedExams ? JSON.parse(savedExams) : [])
        setSessions(savedSessions ? JSON.parse(savedSessions) : [])
      } else {
        setExams([])
        setSessions([])
      }
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (user) {
      localStorage.setItem(`exams_${user.uid}`, JSON.stringify(exams))
    }
  }, [exams, user])

  useEffect(() => {
    if (user) {
      localStorage.setItem(`sessions_${user.uid}`, JSON.stringify(sessions))
    }
  }, [sessions, user])

  useEffect(() => {
    if (!timerRunning) return
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false)
          return 25 * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [timerRunning])

  const handleAuth = async (e) => {
    e.preventDefault()
    setAuthError('')
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
      setEmail('')
      setPassword('')
    } catch (err) {
      setAuthError(err.message.replace('Firebase: ', ''))
    }
  }

  const addExam = (e) => {
    e.preventDefault()
    if (!subject.trim() || !examDate) return
    const newExam = {
      id: Date.now().toString(),
      subject: subject.trim(),
      examDate,
      targetHours: Number(targetHours) || 10,
    }
    setExams((prev) => [...prev, newExam])
    if (!selectedExamId) setSelectedExamId(newExam.id)
    setSubject('')
    setExamDate('')
    setTargetHours('10')
  }

  const deleteExam = (id) => {
    setExams((prev) => prev.filter((ex) => ex.id !== id))
    setSessions((prev) => prev.filter((s) => s.examId !== id))
  }

  const logSession = (e) => {
    e.preventDefault()
    const examId = selectedExamId || exams[0]?.id
    if (!examId || !topic.trim()) return
    const newSession = {
      id: Date.now().toString(),
      examId,
      topic: topic.trim(),
      minutes: Number(minutes) || 30,
      date: new Date().toLocaleDateString(),
    }
    setSessions((prev) => [newSession, ...prev])
    setTopic('')
    setMinutes('45')
  }

  const daysUntil = (dateStr) => {
    const diff = new Date(dateStr) - new Date(new Date().toDateString())
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  const formatTimer = (totalSec) => {
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0')
    const s = String(totalSec % 60).padStart(2, '0')
    return `${m}:${s}`
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        Loading...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h1 className="text-2xl font-bold text-indigo-400">ExamPrep Tracker</h1>
          <p className="text-sm text-slate-400 mt-1">
            {isRegister ? 'Create an account to track your study goals' : 'Sign in to continue studying'}
          </p>

          <form onSubmit={handleAuth} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {authError && (
              <p className="text-xs text-rose-400 bg-rose-950/50 border border-rose-800 rounded-lg p-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold transition"
            >
              {isRegister ? 'Sign Up' : 'Sign In'}
            </button>
          </form>

          <button
            onClick={() => {
              setIsRegister(!isRegister)
              setAuthError('')
            }}
            className="mt-4 w-full text-center text-sm text-slate-400 hover:text-indigo-400"
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    )
  }

  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-12">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-indigo-400">ExamPrep Tracker</h1>
            <p className="text-xs text-slate-400 truncate max-w-[200px]">{user.email}</p>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-6 space-y-6">
        {/* Top Stats & Focus Timer */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 uppercase">Upcoming Exams</p>
            <p className="text-2xl font-bold mt-1">{exams.length}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 uppercase">Total Studied</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {(totalMinutes / 60).toFixed(1)} hrs
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 uppercase">Focus Timer</p>
              <p className="text-2xl font-mono font-bold text-indigo-400 mt-1">
                {formatTimer(secondsLeft)}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500"
              >
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                onClick={() => {
                  setTimerRunning(false)
                  setSecondsLeft(25 * 60)
                }}
                className="px-2.5 py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Add Exam & Log Session Forms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={addExam} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-base text-slate-200">Add Exam Goal</h2>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject (e.g. Data Structures)"
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800 border border-slate-700"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800 border border-slate-700"
              />
              <input
                type="number"
                min="1"
                value={targetHours}
                onChange={(e) => setTargetHours(e.target.value)}
                placeholder="Target hrs"
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800 border border-slate-700"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500"
            >
              Add Exam
            </button>
          </form>

          <form onSubmit={logSession} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-base text-slate-200">Log Study Session</h2>
            <select
              value={selectedExamId || exams[0]?.id || ''}
              onChange={(e) => setSelectedExamId(e.target.value)}
              disabled={exams.length === 0}
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800 border border-slate-700"
            >
              {exams.length === 0 ? (
                <option value="">Add an exam first</option>
              ) : (
                exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.subject}
                  </option>
                ))
              )}
            </select>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic studied"
                className="col-span-2 px-3 py-2 text-sm rounded-lg bg-slate-800 border border-slate-700"
              />
              <input
                type="number"
                min="5"
                step="5"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                placeholder="Mins"
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800 border border-slate-700"
              />
            </div>
            <button
              type="submit"
              disabled={exams.length === 0}
              className="w-full py-2 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40"
            >
              Log Session
            </button>
          </form>
        </div>

        {/* Exam Progress Cards */}
        <section className="space-y-3">
          <h2 className="font-semibold text-base text-slate-200">Exam Readiness</h2>
          {exams.length === 0 ? (
            <p className="text-sm text-slate-500 bg-slate-900 border border-slate-800 rounded-xl p-4">
              No exams added yet. Add your first exam above!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {exams.map((exam) => {
                const studiedMins = sessions
                  .filter((s) => s.examId === exam.id)
                  .reduce((sum, s) => sum + s.minutes, 0)
                const studiedHrs = studiedMins / 60
                const pct = Math.min(100, Math.round((studiedHrs / exam.targetHours) * 100))
                const left = daysUntil(exam.examDate)

                return (
                  <div key={exam.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-100">{exam.subject}</h3>
                        <p className="text-xs text-slate-400">
                          {exam.examDate} • {left >= 0 ? `${left} days left` : 'Completed'}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteExam(exam.id)}
                        className="text-xs text-slate-500 hover:text-rose-400"
                      >
                        Delete
                      </button>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>{studiedHrs.toFixed(1)} / {exam.targetHours} hrs</span>
                      <span>{pct}%</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Recent Study Sessions */}
        <section className="space-y-3">
          <h2 className="font-semibold text-base text-slate-200">Recent Study Sessions</h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-slate-500 bg-slate-900 border border-slate-800 rounded-xl p-4">
              No sessions logged yet.
            </p>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800">
              {sessions.map((s) => {
                const examName = exams.find((e) => e.id === s.examId)?.subject || 'Exam'
                return (
                  <div key={s.id} className="p-3.5 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-slate-200">{s.topic}</p>
                      <p className="text-xs text-slate-400">{examName} • {s.date}</p>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-emerald-950 text-emerald-400 border border-emerald-800/50">
                      +{s.minutes} min
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
