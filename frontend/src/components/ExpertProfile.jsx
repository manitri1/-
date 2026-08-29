import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

const STATUS_LABELS = {
  pending: '대기중',
  accepted: '수락됨',
  rejected: '거절됨',
}

export default function ExpertProfile({ user }) {
  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [skills, setSkills] = useState(['', '', ''])
  const [yearsOfExperience, setYearsOfExperience] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [matchings, setMatchings] = useState([])

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('expert_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (data) {
        setProfile(data)
        setName(data.name)
        setSkills(data.skills || ['', '', ''])
        setYearsOfExperience(data.years_of_experience || '')
        loadMatchings(data.id)
      }
    } catch (err) {
      console.log('Profile not found, creating new one')
    }
  }

  const loadMatchings = async (profileId) => {
    const { data } = await supabase
      .from('matchings')
      .select('*')
      .eq('expert_id', profileId)
      .order('created_at', { ascending: false })

    setMatchings(data || [])
  }

  const handleSkillChange = (index, value) => {
    const newSkills = [...skills]
    newSkills[index] = value
    setSkills(newSkills)
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const filteredSkills = skills.filter(skill => skill.trim() !== '')

      if (!name.trim()) {
        throw new Error('이름을 입력하세요')
      }
      if (filteredSkills.length === 0) {
        throw new Error('최소 1개의 기술을 입력하세요')
      }
      if (!yearsOfExperience) {
        throw new Error('경력을 입력하세요')
      }

      if (profile) {
        // 기존 프로필 업데이트
        const { error: updateError } = await supabase
          .from('expert_profiles')
          .update({
            name,
            skills: filteredSkills,
            years_of_experience: parseInt(yearsOfExperience),
            updated_at: new Date(),
          })
          .eq('id', profile.id)

        if (updateError) throw updateError
      } else {
        // 새 프로필 생성
        const { error: insertError } = await supabase
          .from('expert_profiles')
          .insert([
            {
              user_id: user.id,
              name,
              skills: filteredSkills,
              years_of_experience: parseInt(yearsOfExperience),
            },
          ])

        if (insertError) throw insertError
      }

      setMessage('프로필이 저장되었습니다! 🎉')
      setTimeout(() => loadProfile(), 1000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>전문가 프로필</h2>

      <form onSubmit={handleSaveProfile} className="card">
        <div className="form-group">
          <label>이름 *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="김개발"
            required
          />
        </div>

        <div className="form-group">
          <label>경력 연수 (년) *</label>
          <input
            type="number"
            value={yearsOfExperience}
            onChange={(e) => setYearsOfExperience(e.target.value)}
            placeholder="10"
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label>주요 기술/스킬 (최소 1개) *</label>
          {skills.map((skill, index) => (
            <input
              key={index}
              type="text"
              value={skill}
              onChange={(e) => handleSkillChange(index, e.target.value)}
              placeholder={`기술 ${index + 1}: 예) Backend, AWS, Python`}
              style={{ marginBottom: '8px' }}
            />
          ))}
        </div>

        {error && <div className="text-error" style={{ marginBottom: '15px' }}>{error}</div>}
        {message && <div className="text-success" style={{ marginBottom: '15px' }}>{message}</div>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? '저장중...' : '프로필 저장'}
        </button>
      </form>

      {profile && (
        <div className="card" style={{ marginTop: '30px', backgroundColor: '#f0f9ff' }}>
          <h3>현재 프로필</h3>
          <p><strong>이름:</strong> {profile.name}</p>
          <p><strong>경력:</strong> {profile.years_of_experience}년</p>
          <p><strong>기술:</strong> {profile.skills.join(', ')}</p>
          <p style={{ fontSize: '12px', color: '#666' }}>
            등록일: {new Date(profile.created_at).toLocaleDateString('ko-KR')}
          </p>
        </div>
      )}

      {profile && (
        <div style={{ marginTop: '30px' }}>
          <h3 style={{ marginBottom: '15px' }}>받은 매칭 신청 ({matchings.length})</h3>
          {matchings.length === 0 ? (
            <div className="card text-center">
              <p style={{ color: '#999' }}>아직 받은 매칭 신청이 없습니다</p>
            </div>
          ) : (
            matchings.map((m) => (
              <div key={m.id} className="card" style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p><strong>신청 기업:</strong> {m.company_email}</p>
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
      )}
    </div>
  )
}
