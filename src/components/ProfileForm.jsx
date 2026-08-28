import React, { useState } from 'react';

export default function ProfileForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Initial state structured to match our rigorous FastAPI Pydantic schema
  const [formData, setFormData] = useState({
    identity: { full_name: '', email: '', phone: '', aadhaar_number: '', dob: '', gender: 'Male', category: 'General', location: '' },
    academic: { institute_type: 'AICTE Affiliated', aishe_code: '', institution: '', degree: '', branch: '', graduation_year: 2024, cgpa: 0, roll_number: '' },
    project_data: { skills_tags: [], availability_hours_per_week: 40, project_preference: 'Remote', domain_interest: '' },
    scheduling: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, preferred_interview_mode: 'Video', calendar_integration_consent: false },
    linkedin_url: ''
  });

  const handleChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Send the strongly-typed data to our high-performance FastAPI backend
      const response = await fetch('http://localhost:8000/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(JSON.stringify(errData.detail) || 'Failed to submit profile');
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '30px', border: '1px solid #eaeaea', borderRadius: '8px', fontFamily: 'sans-serif' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px', fontWeight: 'bold' }}>Complete Your Professional Profile</h2>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>Minimalist design. Powered by FastAPI for extreme scale.</p>

      {error && <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '15px', borderRadius: '6px', marginBottom: '20px' }}>Error: {error}</div>}
      {success && <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '15px', borderRadius: '6px', marginBottom: '20px' }}>Profile saved and validated perfectly by the backend!</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
        
        {/* Identity Section */}
        <section>
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '15px' }}>1. Identity & Contact</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <input placeholder="Full Name (As per records)" required value={formData.identity.full_name} onChange={e => handleChange('identity', 'full_name', e.target.value)} style={inputStyle} />
            <input type="email" placeholder="Email" required value={formData.identity.email} onChange={e => handleChange('identity', 'email', e.target.value)} style={inputStyle} />
            <input type="tel" placeholder="Phone Number" required value={formData.identity.phone} onChange={e => handleChange('identity', 'phone', e.target.value)} style={inputStyle} />
            <input placeholder="12-Digit Aadhaar Number" required value={formData.identity.aadhaar_number} onChange={e => handleChange('identity', 'aadhaar_number', e.target.value)} style={inputStyle} />
            <div>
              <label style={{ fontSize: '12px', color: '#666' }}>Date of Birth</label>
              <input type="date" required value={formData.identity.dob} onChange={e => handleChange('identity', 'dob', e.target.value)} style={inputStyle} />
            </div>
            <select required value={formData.identity.gender} onChange={e => handleChange('identity', 'gender', e.target.value)} style={inputStyle}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
            <select required value={formData.identity.category} onChange={e => handleChange('identity', 'category', e.target.value)} style={inputStyle}>
              <option value="General">General</option>
              <option value="OBC">OBC</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
              <option value="EWS">EWS</option>
            </select>
            <input placeholder="Location (City/State)" required value={formData.identity.location} onChange={e => handleChange('identity', 'location', e.target.value)} style={inputStyle} />
          </div>
        </section>

        {/* Academic Section */}
        <section>
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '15px' }}>2. Academic Background</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <select required value={formData.academic.institute_type} onChange={e => handleChange('academic', 'institute_type', e.target.value)} style={{ ...inputStyle, gridColumn: 'span 2' }}>
              <option value="AICTE Affiliated">AICTE Affiliated Institution</option>
              <option value="Non-AICTE">Non-AICTE Institution</option>
              <option value="UGC">UGC Recognized</option>
              <option value="Other">Other</option>
            </select>
            <input placeholder="AISHE Code (e.g., C-12345)" required value={formData.academic.aishe_code} onChange={e => handleChange('academic', 'aishe_code', e.target.value)} style={inputStyle} />
            <input placeholder="Institution Name" required value={formData.academic.institution} onChange={e => handleChange('academic', 'institution', e.target.value)} style={inputStyle} />
            <input placeholder="Degree (e.g., B.Tech)" required value={formData.academic.degree} onChange={e => handleChange('academic', 'degree', e.target.value)} style={inputStyle} />
            <input placeholder="Branch / Specialization" required value={formData.academic.branch} onChange={e => handleChange('academic', 'branch', e.target.value)} style={inputStyle} />
            <input placeholder="University Roll Number" required value={formData.academic.roll_number} onChange={e => handleChange('academic', 'roll_number', e.target.value)} style={inputStyle} />
            <div>
              <label style={{ fontSize: '12px', color: '#666' }}>Expected Graduation Year</label>
              <input type="number" required value={formData.academic.graduation_year} onChange={e => handleChange('academic', 'graduation_year', parseInt(e.target.value))} style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: '#666' }}>Current CGPA</label>
              <input type="number" step="0.1" required value={formData.academic.cgpa} onChange={e => handleChange('academic', 'cgpa', parseFloat(e.target.value))} style={inputStyle} />
            </div>
          </div>
        </section>

        {/* Project Data */}
        <section>
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '15px' }}>3. Project Preferences</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <input placeholder="Domain Interest (e.g. Fintech, AI)" required value={formData.project_data.domain_interest} onChange={e => handleChange('project_data', 'domain_interest', e.target.value)} style={inputStyle} />
            <select value={formData.project_data.project_preference} onChange={e => handleChange('project_data', 'project_preference', e.target.value)} style={inputStyle}>
              <option value="Remote">Remote</option>
              <option value="Onsite">Onsite</option>
              <option value="Hybrid">Hybrid</option>
            </select>
            <div>
              <label style={{ fontSize: '12px', color: '#666' }}>Availability (Hours/Week)</label>
              <input type="number" required value={formData.project_data.availability_hours_per_week} onChange={e => handleChange('project_data', 'availability_hours_per_week', parseInt(e.target.value))} style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: '#666' }}>Comma-separated Skills (e.g., React, Python)</label>
              <input placeholder="React, Python, Node.js" onChange={e => handleChange('project_data', 'skills_tags', e.target.value.split(',').map(s => s.trim()))} style={inputStyle} />
            </div>
          </div>
        </section>

        {/* Scheduling & LinkedIn */}
        <section>
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '15px' }}>4. Scheduling & Extras</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <input placeholder="Timezone" readOnly value={formData.scheduling.timezone} style={{ ...inputStyle, backgroundColor: '#f9f9f9', cursor: 'not-allowed' }} />
            <select value={formData.scheduling.preferred_interview_mode} onChange={e => handleChange('scheduling', 'preferred_interview_mode', e.target.value)} style={inputStyle}>
              <option value="Video">Video Interview</option>
              <option value="In-Person">In-Person Interview</option>
              <option value="Phone">Phone Interview</option>
            </select>
            <input type="url" placeholder="LinkedIn Profile URL (Optional)" value={formData.linkedin_url} onChange={e => setFormData({...formData, linkedin_url: e.target.value})} style={{ ...inputStyle, gridColumn: 'span 2' }} />
            
            <label style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px' }}>
              <input type="checkbox" checked={formData.scheduling.calendar_integration_consent} onChange={e => handleChange('scheduling', 'calendar_integration_consent', e.target.checked)} />
              I consent to calendar integration for automated interview scheduling
            </label>
          </div>
        </section>

        <button disabled={loading} type="submit" style={{ padding: '15px', backgroundColor: '#000', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '16px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '10px' }}>
          {loading ? 'Submitting & Validating...' : 'Submit Profile Data'}
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  padding: '12px',
  border: '1px solid #ddd',
  borderRadius: '4px',
  fontSize: '14px',
  width: '100%',
  boxSizing: 'border-box'
};
