import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

const STATUS_LABELS = {
  pending: '대기중',
  accepted: '수락됨',
  rejected: '거절됨',
}

export default function SearchExperts({ user }) {
  const [experts, setExperts] = useState([])
  const [filteredExperts, setFilteredExperts] = useState([])
  const [skillFilter, setSkillFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [myMatchings, setMyMatchings] = useState([])

  useEffect(() => {
    loadExperts()
    loadMyMatchings()
  }, [])

  const loadMyMatchings = async () => {
    const { data } = await supabase
      .from('matchings')
      .select('*, expert_profiles(name, skills)')
      .eq('company_email', user.email)
      .order('created_at', { ascending: false })

    setMyMatchings(data || [])
  }

  useEffect(() => {
    filterExperts()
  }, [skillFilter, experts])

  const loadExperts = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('expert_profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      setExperts(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filterExperts = () => {
    let filtered = experts

    if (skillFilter.trim()) {
      filtered = experts.filter((expert) =>
        expert.skills.some((skill) =>
          skill.toLowerCase().includes(skillFilter.toLowerCase())
        )
      )
    }

    setFilteredExperts(filtered)
  }

  const handleApplyMatching = async (expertId) => {
    setApplying(true)
    setError('')
    setMessage('')

    try {
      const { error: insertError } = await supabase
        .from('matchings')
        .insert([
          {
            expert_id: expertId,
            company_email: user.email,
            status: 'pending',
          },
        ])

      if (insertError) throw insertError

      setMessage('매칭 신청이 완료되었습니다! ✅')
      setTimeout(() => {
        loadExperts()
        loadMyMatchings()
      }, 1000)
    } catch (err) {
      setError(err.message)
    } finally {
      setApplying(false)
    }
  }

  if (loading) return <div style={{ padding: '20px' }}>전문가 목록 로딩중...</div>

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>전문가 검색 & 매칭</h2>

      <div style={{ marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '15px' }}>내가 신청한 매칭 ({myMatchings.length})</h3>
        {myMatchings.length === 0 ? (
          <div className="card text-center">
            <p style={{ color: '#999' }}>아직 신청한 매칭이 없습니다</p>
          </div>
        ) : (
          myMatchings.map((m) => (
            <div key={m.id} className="card" style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p><strong>전문가:</strong> {m.expert_profiles?.name || '알 수 없음'}</p>
                  <p style={{ fontSize: '12px', color: '#666' }}>
                    신청일: {new Date(m.created_at).toLocaleDateString('ko-KR')}
                  </p>
                </div>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    backgroundColor:
                      m.status === 'accepted' ? '#d1fae5' : m.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                  }}
                >
                  {STATUS_LABELS[m.status] || m.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="form-group">
          <label>기술/스킬로 검색</label>
          <input
            type="text"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="예) Backend, AWS, Python"
          />
        </div>
        <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
          전체 전문가: {experts.length}명 | 검색 결과: {filteredExperts.length}명
        </p>
      </div>

      {error && <div className="text-error" style={{ marginBottom: '15px' }}>{error}</div>}
      {message && <div className="text-success" style={{ marginBottom: '15px' }}>{message}</div>}

      <div>
        {filteredExperts.length === 0 ? (
          <div className="card text-center">
            <p style={{ color: '#999' }}>
              {skillFilter.trim() ? '검색 결과가 없습니다' : '등록된 전문가가 없습니다'}
            </p>
          </div>
        ) : (
          filteredExperts.map((expert) => (
            <div key={expert.id} className="card" style={{ marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ marginBottom: '8px' }}>{expert.name}</h3>
                  <p style={{ marginBottom: '5px', fontSize: '14px' }}>
                    <strong>경력:</strong> {expert.years_of_experience}년
                  </p>
                  <p style={{ marginBottom: '10px', fontSize: '14px' }}>
                    <strong>기술:</strong>{' '}
                    {expert.skills.map((skill) => (
                      <span
                        key={skill}
                        style={{
                          display: 'inline-block',
                          backgroundColor: '#e9ecef',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          marginRight: '5px',
                          marginTop: '5px',
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </p>
                  <p style={{ fontSize: '11px', color: '#999' }}>
                    등록일: {new Date(expert.created_at).toLocaleDateString('ko-KR')}
                  </p>
                </div>
                <button
                  onClick={() => handleApplyMatching(expert.id)}
                  className="btn btn-primary"
                  style={{ marginLeft: '15px', whiteSpace: 'nowrap' }}
                  disabled={applying}
                >
                  {applying ? '신청중...' : '매칭 신청'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
