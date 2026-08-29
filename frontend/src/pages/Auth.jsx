import React, { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// MVP 테스트용 고정 계정 (실제 서비스 배포 전 제거 필요)
const TEST_ACCOUNTS = {
  expert: { email: 'manitri+expert@naver.com', password: 'test1234!' },
  company: { email: 'manitri+company@naver.com', password: 'test1234!' },
}

export default function Auth() {
  const [isSignup, setIsSignup] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userType, setUserType] = useState('expert')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleQuickLogin = async (userTypeToUse) => {
    setLoading(true)
    setError('')
    setMessage('')

    const { email: testEmail, password: testPassword } = TEST_ACCOUNTS[userTypeToUse]

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: testEmail,
        password: testPassword,
      })

      if (loginError) {
        // 테스트 계정이 아직 없으면 자동으로 생성
        const { data, error: signupError } = await supabase.auth.signUp({
          email: testEmail,
          password: testPassword,
          options: { data: { user_type: userTypeToUse } },
        })

        if (signupError) throw signupError

        if (!data.session) {
          setMessage(
            '테스트 계정을 생성했지만 이메일 확인이 필요합니다. Supabase 대시보드 > Authentication > Providers > Email에서 "Confirm email"을 끈 후 다시 시도하세요.'
          )
          return
        }
      }

      setMessage(`${userTypeToUse === 'expert' ? '전문가' : '기업'} 테스트 계정으로 로그인했습니다.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      if (isSignup) {
        // 회원가입
        const { data, error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              user_type: userType,
            },
          },
        })

        if (signupError) throw signupError

        setMessage('회원가입 완료! 이메일을 확인하세요.')
        setEmail('')
        setPassword('')
      } else {
        // 로그인
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (loginError) throw loginError

        setMessage('로그인 성공!')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>
        {isSignup ? '회원가입' : '로그인'}
      </h1>

      {!isSignup && (
        <div className="card" style={{ marginBottom: '15px', textAlign: 'center' }}>
          <p style={{ marginBottom: '10px', fontSize: '14px', color: '#666' }}>
            MVP 테스트: 아래 버튼으로 바로 로그인하세요
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1 }}
              disabled={loading}
              onClick={() => handleQuickLogin('expert')}
            >
              전문가로 로그인
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1 }}
              disabled={loading}
              onClick={() => handleQuickLogin('company')}
            >
              기업으로 로그인
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleAuth} className="card">
        {isSignup && (
          <div className="form-group">
            <label>사용자 타입</label>
            <select value={userType} onChange={(e) => setUserType(e.target.value)}>
              <option value="expert">전문가</option>
              <option value="company">기업</option>
            </select>
          </div>
        )}

        <div className="form-group">
          <label>이메일</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
          />
        </div>

        <div className="form-group">
          <label>비밀번호</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        {error && <div className="text-error" style={{ marginBottom: '15px' }}>{error}</div>}
        {message && <div className="text-success" style={{ marginBottom: '15px' }}>{message}</div>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '10px' }} disabled={loading}>
          {loading ? '진행중...' : isSignup ? '회원가입' : '로그인'}
        </button>

        <div style={{ textAlign: 'center', marginTop: '15px' }}>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              setIsSignup(!isSignup)
              setError('')
              setMessage('')
            }}
            style={{ cursor: 'pointer', color: '#0066cc', textDecoration: 'none' }}
          >
            {isSignup ? '이미 계정이 있다면 로그인' : '계정이 없다면 회원가입'}
          </a>
        </div>
      </form>
    </div>
  )
}
