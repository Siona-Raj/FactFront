import React, { useEffect, useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDomains } from '../services/api'
import { Auth } from '../context/AuthContext'

export default function DomainSelect() {
  const [domains, setDomains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { user } = useContext(Auth)

  useEffect(() => {
    if (!user) {
      navigate('/')
      return
    }

    let mounted = true
    const load = async () => {
      setError('')
      try {
        const res = await getDomains()
        if (mounted) setDomains(res.data)
      } catch (err) {
        console.error(err)
        setError('Failed to load domains')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [navigate, user])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg font-medium text-gray-700">Loading categories...</div>
        </div>
      </div>
    )
  }

  if (error) return <div className="p-6 text-red-600">{error}</div>

  const categoryIcons = {
    technology: '💻',
    business: '💼',
    health: '🏥',
    science: '🔬',
    sports: '⚽'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            FactFront
          </h1>
          <p className="text-lg text-gray-600">
            Choose a category to explore unbiased, AI-generated news summaries
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {domains.map((d) => (
            <button
              key={d.id}
              onClick={() => navigate(`/stories/${d.id}`)}
              className="group relative bg-white rounded-xl p-6 text-left border-2 border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-4xl">{categoryIcons[d.id] || '📰'}</span>
                <svg
                  className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
              <div className="font-bold text-xl text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                {d.name}
              </div>
              <div className="text-sm text-gray-600 group-hover:text-gray-700">
                View top stories with multi-source summaries
              </div>
              
              {/* Hover effect overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-indigo-500/0 group-hover:from-blue-500/5 group-hover:to-indigo-500/5 rounded-xl transition-all duration-300"></div>
            </button>
          ))}
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg">
          <div className="flex items-start gap-3">
            <div className="text-2xl">✨</div>
            <div>
              <h3 className="font-bold text-gray-900 mb-2">How it works</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                FactFront gathers articles from multiple reputable sources about the same event, 
                then uses AI to generate a single, neutral, fact-focused summary that avoids bias and sensationalism. 
                Each story includes key facts, simple explanations, conversation starters, and follow-up questions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
