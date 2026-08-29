import React, { useState, useEffect } from 'react'
import './App.css'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import { supabase } from './lib/supabaseClient'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 현재 세션 확인
    const getSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession()
      if (session?.user) {
        setUser(session.user)
      }
      setLoading(false)
    }
    getSession()

    // Auth 상태 구독
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  if (loading) return <div className="p-4">로딩중...</div>

  return user ? <Dashboard user={user} /> : <Auth />
}

export default App
