import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import ExpertProfile from '../components/ExpertProfile'
import SearchExperts from '../components/SearchExperts'

export default function Dashboard({ user }) {
  const [userType, setUserType] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 사용자 타입 확인
    const getUserType = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (authUser?.user_metadata?.user_type) {
          setUserType(authUser.user_metadata.user_type)
        }
      } catch (err) {
        console.error('Failed to get user type:', err)
      } finally {
        setLoading(false)
      }
    }
    getUserType()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  if (loading) return <div style={{ padding: '20px' }}>로딩중...</div>

  return (
    <div>
      <header className="header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>SeniorLink MVP</h1>
          <div>
            <span style={{ marginRight: '15px' }}>{user.email}</span>
            <button onClick={handleLogout} className="btn btn-secondary">
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: '30px' }}>
        {userType === 'expert' ? (
          <ExpertProfile user={user} />
        ) : userType === 'company' ? (
          <SearchExperts user={user} />
        ) : (
          <div className="text-error">사용자 타입을 확인할 수 없습니다.</div>
        )}
      </main>
    </div>
  )
}
