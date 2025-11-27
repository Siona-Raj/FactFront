import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import DomainSelect from './pages/DomainSelect'
import TopStories from './pages/TopStories'
import { AuthProvider } from './context/AuthContext'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/domains" element={<DomainSelect />} />
        <Route path="/stories/:domain" element={<TopStories />} />
      </Routes>
    </AuthProvider>
  )
}
