import React, { useCallback, useState } from 'react';

const JOB_MATCHES_ENDPOINT = import.meta.env.VITE_JOB_MATCHES_ENDPOINT ?? 'http://localhost:8000/api/jobs/matches';
const commaSeparatedValues = (value) => value.split(',').map((item) => item.trim());

export default function JobMatches() {
  const [request, setRequest] = useState({
    domain_interest: 'Software Engineer',
    skills: 'React, Node.js, Python',
    preferred_locations: 'Remote'
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = useCallback(async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    const payload = {
      domain_interest: request.domain_interest,
      skills: commaSeparatedValues(request.skills),
      preferred_locations: commaSeparatedValues(request.preferred_locations)
    };

    try {
      const response = await fetch(JOB_MATCHES_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("Failed to fetch jobs from backend.");

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [request]);

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '30px', fontFamily: 'sans-serif' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2 style={{ fontSize: '28px', margin: '0 0 10px 0' }}>Live Job Matcher</h2>
        <p style={{ color: '#666', fontSize: '16px', margin: 0 }}>
          We scrape live LinkedIn jobs and use AI to match them to your exact skillset.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        
        {/* Left Column: Input Form */}
        <div style={{ flex: '1 1 300px', backgroundColor: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid #e5e7eb', height: 'fit-content' }}>
          <h3 style={{ marginTop: 0, borderBottom: '2px solid #000', paddingBottom: '10px' }}>Your Target Profile</h3>
          <form onSubmit={handleAnalyze} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Domain / Target Role</label>
              <input type="text" required value={request.domain_interest} onChange={e => setRequest({...request, domain_interest: e.target.value})} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Your Top Skills (comma separated)</label>
              <input type="text" required value={request.skills} onChange={e => setRequest({...request, skills: e.target.value})} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Preferred Locations</label>
              <input type="text" value={request.preferred_locations} onChange={e => setRequest({...request, preferred_locations: e.target.value})} style={inputStyle} />
            </div>
            <button disabled={loading} type="submit" style={{ ...btnStyle, backgroundColor: loading ? '#9ca3af' : '#2563eb' }}>
              {loading ? 'Scraping & Matching...' : 'Find My Matches'}
            </button>
          </form>
        </div>

        {/* Right Column: Job Matches */}
        <div style={{ flex: '2 1 500px' }}>
          {error && <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>{error}</div>}
          
          {loading && (
            <div style={{ textAlign: 'center', padding: '50px', backgroundColor: '#f3f4f6', borderRadius: '12px' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px' }}>🌐🤖</div>
              <h3 style={{ margin: '0 0 10px 0' }}>Scraping LinkedIn...</h3>
              <p style={{ color: '#4b5563', margin: 0 }}>Extracting live roles and running Gemini AI gap-analysis against your skills.</p>
            </div>
          )}

          {!loading && !results && (
            <div style={{ textAlign: 'center', padding: '50px', border: '2px dashed #d1d5db', borderRadius: '12px', color: '#6b7280' }}>
              Update your target profile and hit search to find live jobs.
            </div>
          )}

          {!loading && results && (
            <div>
              <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Top {results.matches.length} Matches Found</h3>
                <span style={{ fontSize: '13px', color: '#6b7280' }}>Analyzed {results.total_jobs_analyzed} live postings</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {results.matches.map((job, idx) => (
                  <div key={idx} style={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                      <div>
                        <h4 style={{ margin: '0 0 5px 0', fontSize: '18px', color: '#111827' }}>{job.job_title}</h4>
                        <div style={{ color: '#4b5563', fontSize: '14px' }}>
                          <strong style={{ color: '#000' }}>{job.company_name}</strong> • {job.location}
                        </div>
                      </div>
                      <div style={{ backgroundColor: job.match_score >= 90 ? '#dcfce7' : job.match_score >= 80 ? '#fef08a' : '#f3f4f6', color: job.match_score >= 90 ? '#166534' : job.match_score >= 80 ? '#854d0e' : '#374151', padding: '6px 12px', borderRadius: '20px', fontWeight: 'bold', fontSize: '14px' }}>
                        {job.match_score}% Match
                      </div>
                    </div>

                    <div style={{ backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                      <strong style={{ fontSize: '12px', textTransform: 'uppercase', color: '#64748b' }}>AI Match Reason</strong>
                      <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#334155', lineHeight: '1.5' }}>
                        {job.match_reason}
                      </p>
                    </div>

                    {job.missing_skills.length > 0 && (
                      <div style={{ marginBottom: '15px' }}>
                        <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 'bold', marginRight: '10px' }}>Missing Skills:</span>
                        {job.missing_skills.map((s, i) => (
                          <span key={i} style={{ display: 'inline-block', backgroundColor: '#fee2e2', color: '#991b1b', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', marginRight: '5px' }}>{s}</span>
                        ))}
                      </div>
                    )}

                    {job.linkedin_job_url ? (
                      <a href={job.linkedin_job_url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', padding: '8px 16px', backgroundColor: '#000', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 'bold' }}>
                        View on LinkedIn
                      </a>
                    ) : (
                      <span style={{ color: '#6b7280', fontSize: '14px' }}>LinkedIn job link unavailable</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle = { padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', width: '100%', boxSizing: 'border-box' };
const labelStyle = { fontSize: '12px', color: '#4b5563', marginBottom: '5px', display: 'block', fontWeight: 'bold', textTransform: 'uppercase' };
const btnStyle = { padding: '12px', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer', marginTop: '5px', transition: 'background-color 0.2s' };
