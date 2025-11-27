import React, { useEffect, useState, useContext } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getTopStories } from '../services/api'
import { Auth } from '../context/AuthContext'

export default function TopStories() {
  const { domain } = useParams()
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [region, setRegion] = useState('global')
  const { user } = useContext(Auth)
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate('/')
      return
    }

    const load = async () => {
      setError('')
      setLoading(true)
      try {
        const res = await getTopStories(domain, region)
        setStories(res.data.stories || [])
      } catch (err) {
        console.error(err)
        setError('Failed to load stories. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [domain, region, user, navigate])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg font-medium mb-2 text-gray-700">Loading stories...</div>
          <div className="text-sm text-gray-500">Gathering articles and generating summaries</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen p-6 bg-gray-50">
        <button
          className="mb-4 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg shadow-sm transition flex items-center gap-2"
          onClick={() => navigate('/domains')}
        >
          <span>←</span>
          <span>Back to Categories</span>
        </button>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      </div>
    )
  }

  const domainName = domain ? domain.charAt(0).toUpperCase() + domain.slice(1) : ''

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg shadow-sm transition flex items-center gap-2"
            onClick={() => navigate('/domains')}
          >
            <span>←</span>
            <span>Back</span>
          </button>
          
          <div className="flex gap-2 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
            <button
              onClick={() => setRegion('global')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                region === 'global'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Global
            </button>
            <button
              onClick={() => setRegion('in')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                region === 'in'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              India
            </button>
          </div>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Top Stories in {domainName}
          </h1>
          <p className="text-gray-600 text-lg">
            Unbiased, AI-generated summaries from multiple sources
          </p>
        </div>

        {stories.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <p className="text-gray-600">No stories found for this category.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {stories.map((story) => (
              <div
                key={story.id}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
              >
                {/* Story Image */}
                {story.imageUrl && (
                  <div className="w-full h-64 md:h-80 overflow-hidden bg-gray-200">
                    <img
                      src={story.imageUrl}
                      alt={story.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                <div className="p-6 md:p-8">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 leading-tight">
                    {story.title}
                  </h2>

                  {/* AI-Generated Summary */}
                  <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-l-4 border-blue-500">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-bold text-blue-700 bg-blue-100 px-3 py-1 rounded-full uppercase tracking-wide">
                        AI Summary
                      </span>
                    </div>
                    <p className="text-gray-800 leading-relaxed text-base">
                      {story.summary}
                    </p>
                  </div>

                  {/* Explainer */}
                  {story.explainer && (
                    <div className="mb-6 p-4 bg-amber-50 rounded-lg border-l-4 border-amber-400">
                      <h3 className="text-sm font-bold text-amber-900 mb-2 uppercase tracking-wide flex items-center gap-2">
                        <span>💡</span>
                        <span>Simple Explainer</span>
                      </h3>
                      <p className="text-gray-700 leading-relaxed text-sm">
                        {story.explainer}
                      </p>
                    </div>
                  )}

                  {/* Key Factual Points */}
                  {story.keyPoints && story.keyPoints.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wide flex items-center gap-2">
                        <span>📋</span>
                        <span>Key Facts</span>
                      </h3>
                      <ul className="space-y-3">
                        {story.keyPoints.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <span className="text-blue-600 mt-1 font-bold">•</span>
                            <span className="text-gray-700 flex-1 leading-relaxed">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Talking Points */}
                  {story.talkingPoints && story.talkingPoints.length > 0 && (
                    <div className="mb-6 p-4 bg-green-50 rounded-lg">
                      <h3 className="text-sm font-bold text-green-800 mb-3 uppercase tracking-wide flex items-center gap-2">
                        <span>💬</span>
                        <span>Conversation Starters</span>
                      </h3>
                      <ul className="space-y-2">
                        {story.talkingPoints.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-gray-700">
                            <span className="text-green-600 mt-1">→</span>
                            <span className="flex-1">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Questions */}
                  {story.questions && story.questions.length > 0 && (
                    <div className="mb-6 p-4 bg-purple-50 rounded-lg">
                      <h3 className="text-sm font-bold text-purple-800 mb-3 uppercase tracking-wide flex items-center gap-2">
                        <span>❓</span>
                        <span>Follow-up Questions</span>
                      </h3>
                      <ul className="space-y-2">
                        {story.questions.map((question, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-gray-700">
                            <span className="text-purple-600 mt-1">?</span>
                            <span className="flex-1">{question}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* India Angle or Context Angle */}
                  {(story.indiaAngle || story.contextAngle) && (
                    <div className="mb-6 p-4 bg-orange-50 rounded-lg border-l-4 border-orange-400">
                      <h3 className="text-sm font-bold text-orange-900 mb-2 uppercase tracking-wide flex items-center gap-2">
                        <span>🌍</span>
                        <span>{region === 'in' ? 'Why This Matters for India' : 'Global Context'}</span>
                      </h3>
                      <p className="text-gray-700 leading-relaxed">
                        {story.indiaAngle || story.contextAngle}
                      </p>
                    </div>
                  )}

                  {/* Source Articles */}
                  {story.articles && story.articles.length > 0 && (
                    <div className="border-t border-gray-200 pt-6 mt-6">
                      <h3 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wide flex items-center gap-2">
                        <span>📰</span>
                        <span>Source Articles ({story.articles.length})</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {story.articles.map((article, idx) => (
                          <a
                            key={idx}
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all group overflow-hidden bg-white"
                          >
                            {/* Article Image */}
                            {article.imageUrl && (
                              <div className="w-full h-32 overflow-hidden bg-gray-200">
                                <img
                                  src={article.imageUrl}
                                  alt={article.title || article.source}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                  }}
                                />
                              </div>
                            )}
                            
                            <div className="flex-1 p-4">
                              <div className="flex items-start gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 line-clamp-2 mb-2">
                                    {article.title || article.source}
                                  </div>
                                  <div className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
                                    <span className="font-medium">{article.source || 'Unknown Source'}</span>
                                    {article.publishedAt && (
                                      <>
                                        <span>•</span>
                                        <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                                <svg
                                  className="w-5 h-5 text-gray-400 group-hover:text-blue-600 flex-shrink-0 mt-0.5"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                  />
                                </svg>
                              </div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {story.publishedAt && (
                    <div className="mt-6 pt-4 border-t border-gray-100 text-xs text-gray-500">
                      Published: {new Date(story.publishedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
