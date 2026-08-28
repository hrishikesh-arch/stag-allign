import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileForm() {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Initial state structured to match our rigorous FastAPI Pydantic schema
  const [formData, setFormData] = useState({
    identity: { full_name: '', email: '', phone: '', aadhaar_number: '', dob: '', gender: 'Male', category: 'General', location: '' },
    academic: { institute_type: 'AICTE Affiliated', institute_state: '', aishe_code: '', institution: '', degree: '', branch: '', year_of_study: '3rd Year', graduation_year: 2024, cgpa: 0, roll_number: '' },
    project_data: { skills_tags: [], availability: 'Full-time', availability_hours_per_week: 40, project_preference: 'Remote', domain_interest: '', preferred_locations: [] },
    scheduling: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, preferred_interview_mode: 'Video', calendar_integration_consent: false },
    linkedin_url: '',
    resume_url: '',
    certifications: [],
    projects: []
  });

  // Simplified array state for a single certification and project (for UI demonstration)
  const [cert, setCert] = useState({ title: '', issuing_authority: '', verification_url: '' });
  const [proj, setProj] = useState({ title: '', tech_stack: '', description: '', link: '' });

  const handleChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return setError("You must be logged in to submit a profile.");
    
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Attach the single certification and project to the payload if filled out
    const payload = { ...formData };
    if (cert.title) payload.certifications = [cert];
    if (proj.title) {
        payload.projects = [{ ...proj, tech_stack: proj.tech_stack.split(',').map(s=>s.trim()) }];
    }

    try {
      const token = await currentUser.getIdToken();

      const response = await fetch('http://localhost:8000/api/profile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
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
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '30px', border: '1px solid #eaeaea', borderRadius: '8px', fontFamily: 'sans-serif', backgroundColor: '#fff' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '10px', fontWeight: 'bold' }}>Complete AICTE-Standard Profile</h2>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>Strict Verification Engine</p>

      {error && <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '15px', borderRadius: '6px', marginBottom: '20px' }}>Error: {error}</div>}
      {success && <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '15px', borderRadius: '6px', marginBottom: '20px' }}>Profile saved and validated perfectly by the backend!</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* 1. Identity Section */}
        <section style={sectionStyle}>
          <h3 style={headerStyle}>1. Identity & Contact (Strict Verification)</h3>
          <div style={gridStyle}>
            <input placeholder="Full Name (As per records)" required value={formData.identity.full_name} onChange={e => handleChange('identity', 'full_name', e.target.value)} style={inputStyle} />
            <input type="email" placeholder="Email" required value={formData.identity.email} onChange={e => handleChange('identity', 'email', e.target.value)} style={inputStyle} />
            <input type="tel" placeholder="Phone Number" required value={formData.identity.phone} onChange={e => handleChange('identity', 'phone', e.target.value)} style={inputStyle} />
            <input placeholder="12-Digit Aadhaar Number" required value={formData.identity.aadhaar_number} onChange={e => handleChange('identity', 'aadhaar_number', e.target.value)} style={inputStyle} />
            <div>
              <label style={labelStyle}>Date of Birth</label>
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

        {/* 2. Academic Section */}
        <section style={sectionStyle}>
          <h3 style={headerStyle}>2. Institutional & Academic Verification</h3>
          <div style={gridStyle}>
            <select required value={formData.academic.institute_type} onChange={e => handleChange('academic', 'institute_type', e.target.value)} style={inputStyle}>
              <option value="AICTE Affiliated">AICTE Affiliated Institution</option>
              <option value="Non-AICTE">Non-AICTE Institution</option>
              <option value="UGC">UGC Recognized</option>
              <option value="Other">Other</option>
            </select>
            <input placeholder="Institute State (e.g. Maharashtra)" required value={formData.academic.institute_state} onChange={e => handleChange('academic', 'institute_state', e.target.value)} style={inputStyle} />
            <input placeholder="Institution Name" required value={formData.academic.institution} onChange={e => handleChange('academic', 'institution', e.target.value)} style={{ ...inputStyle, gridColumn: 'span 2' }} />
            <input placeholder="AISHE Code (e.g., C-12345)" required value={formData.academic.aishe_code} onChange={e => handleChange('academic', 'aishe_code', e.target.value)} style={inputStyle} />
            <input placeholder="University Roll Number" required value={formData.academic.roll_number} onChange={e => handleChange('academic', 'roll_number', e.target.value)} style={inputStyle} />
            <input placeholder="Degree (e.g., B.Tech)" required value={formData.academic.degree} onChange={e => handleChange('academic', 'degree', e.target.value)} style={inputStyle} />
            <input placeholder="Branch / Specialization" required value={formData.academic.branch} onChange={e => handleChange('academic', 'branch', e.target.value)} style={inputStyle} />
            <select required value={formData.academic.year_of_study} onChange={e => handleChange('academic', 'year_of_study', e.target.value)} style={inputStyle}>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="5th Year">5th Year</option>
              <option value="Graduated">Graduated</option>
            </select>
            <div>
              <label style={labelStyle}>Expected Graduation Year</label>
              <input type="number" required value={formData.academic.graduation_year} onChange={e => handleChange('academic', 'graduation_year', parseInt(e.target.value))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Current CGPA / Percentage</label>
              <input type="number" step="0.1" required value={formData.academic.cgpa} onChange={e => handleChange('academic', 'cgpa', parseFloat(e.target.value))} style={inputStyle} />
            </div>
          </div>
        </section>

        {/* 3. Professional Profile */}
        <section style={sectionStyle}>
          <h3 style={headerStyle}>3. Professional Profile & Matching</h3>
          <div style={gridStyle}>
            <input placeholder="Domain Interest (e.g. Cyber Security, Fintech)" required value={formData.project_data.domain_interest} onChange={e => handleChange('project_data', 'domain_interest', e.target.value)} style={inputStyle} />
            <select required value={formData.project_data.availability} onChange={e => handleChange('project_data', 'availability', e.target.value)} style={inputStyle}>
              <option value="Immediate">Immediate</option>
              <option value="Part-time">Part-time</option>
              <option value="Full-time">Full-time</option>
              <option value="Specific Months">Specific Months (e.g. Summer)</option>
            </select>
            <div>
              <label style={labelStyle}>Availability (Hours/Week)</label>
              <input type="number" required value={formData.project_data.availability_hours_per_week} onChange={e => handleChange('project_data', 'availability_hours_per_week', parseInt(e.target.value))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Technical Skills (Comma Separated)</label>
              <input placeholder="Python, React, AutoCAD" required onChange={e => handleChange('project_data', 'skills_tags', e.target.value.split(',').map(s => s.trim()))} style={inputStyle} />
            </div>
            <input placeholder="Preferred Internship Locations (e.g. Pune, Delhi)" onChange={e => handleChange('project_data', 'preferred_locations', e.target.value.split(',').map(s => s.trim()))} style={{ ...inputStyle, gridColumn: 'span 2' }} />
          </div>
        </section>

        {/* 4. Resume & Evidence */}
        <section style={sectionStyle}>
          <h3 style={headerStyle}>4. Resume & Evidence</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={labelStyle}>Upload Resume (PDF / DOCX)</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input type="file" accept=".pdf,.docx" style={{ ...inputStyle, flex: 1, padding: '9px' }} />
                <button type="button" onClick={() => alert("Resume parsed! (This would trigger the FastAPI parser to auto-fill the fields below)")} style={{ padding: '0 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Auto-Fill with AI
                </button>
              </div>
            </div>
            
            <div style={{ padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Add Certification</h4>
              <div style={gridStyle}>
                <input placeholder="Certification Title" value={cert.title} onChange={e => setCert({...cert, title: e.target.value})} style={inputStyle} />
                <input placeholder="Issuing Authority" value={cert.issuing_authority} onChange={e => setCert({...cert, issuing_authority: e.target.value})} style={inputStyle} />
                <input type="url" placeholder="Verification URL" value={cert.verification_url} onChange={e => setCert({...cert, verification_url: e.target.value})} style={{ ...inputStyle, gridColumn: 'span 2' }} />
              </div>
            </div>

            <div style={{ padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Add Highlight Project</h4>
              <div style={gridStyle}>
                <input placeholder="Project Title" value={proj.title} onChange={e => setProj({...proj, title: e.target.value})} style={inputStyle} />
                <input placeholder="Tech Stack Used (Comma separated)" value={proj.tech_stack} onChange={e => setProj({...proj, tech_stack: e.target.value})} style={inputStyle} />
                <input placeholder="Brief Description" value={proj.description} onChange={e => setProj({...proj, description: e.target.value})} style={{ ...inputStyle, gridColumn: 'span 2' }} />
                <input type="url" placeholder="GitHub / Live Link" value={proj.link} onChange={e => setProj({...proj, link: e.target.value})} style={{ ...inputStyle, gridColumn: 'span 2' }} />
              </div>
            </div>
          </div>
        </section>

        <button disabled={loading} type="submit" style={{ padding: '15px', backgroundColor: '#000', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '16px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '10px' }}>
          {loading ? 'Submitting & Validating...' : 'Submit Full Profile Data'}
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

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '15px'
};

const sectionStyle = {
  border: '1px solid #eee',
  padding: '20px',
  borderRadius: '8px'
};

const headerStyle = {
  borderBottom: '2px solid #000',
  paddingBottom: '10px',
  marginBottom: '20px',
  fontSize: '16px'
};

const labelStyle = {
  fontSize: '12px',
  color: '#666',
  marginBottom: '4px',
  display: 'block',
  fontWeight: 'bold'
};
