import React, { useState } from 'react';

export default function ResumeAnalyzer() {
  const [formData, setFormData] = useState({
    job_description: '',
    linkedin_url: '',
    github_url: '',
    codolio_url: ''
  });

  const [loadingStep, setLoadingStep] = useState(0); // 0=idle, 1=scraping, 2=analyzing, 3=done
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError(null);
    setResults(null);
    setLoadingStep(1); // Start scraping simulation

    // After 1.5 seconds, switch to "Analyzing AI" phase
    setTimeout(() => setLoadingStep(2), 1500);

    try {
      const response = await fetch('http://localhost:8000/api/analyze-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error("Failed to analyze CV. Please check your URLs.");
      }

      const data = await response.json();
      setResults(data);
      setLoadingStep(3); // Done
    } catch (err) {
      setError(err.message);
      setLoadingStep(0);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '30px', fontFamily: 'sans-serif' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>AI Resume & Profile Analyzer</h2>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '40px' }}>
        Paste the target Job Description and your profiles. We'll scrape the web and tell you exactly what you're missing.
      </p>

      {error && <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '15px', borderRadius: '6px', marginBottom: '20px' }}>{error}</div>}

      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        
        {/* Left Column: Form */}
        <div style={{ flex: '1 1 400px', backgroundColor: '#fff', padding: '25px', borderRadius: '8px', border: '1px solid #eaeaea' }}>
          <form onSubmit={handleAnalyze} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div>
              <label style={labelStyle}>Target Job Description</label>
              <textarea 
                name="job_description" 
                required 
                placeholder="Paste the full job description here..." 
                value={formData.job_description} 
                onChange={handleChange} 
                style={{ ...inputStyle, minHeight: '150px', resize: 'vertical' }} 
              />
            </div>

            <div>
              <label style={labelStyle}>LinkedIn URL</label>
              <input type="url" name="linkedin_url" required placeholder="https://linkedin.com/in/yourprofile" value={formData.linkedin_url} onChange={handleChange} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>GitHub URL</label>
              <input type="url" name="github_url" required placeholder="https://github.com/yourusername" value={formData.github_url} onChange={handleChange} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Codolio URL (Optional)</label>
              <input type="url" name="codolio_url" placeholder="https://codolio.com/profile/..." value={formData.codolio_url} onChange={handleChange} style={inputStyle} />
            </div>

            <button 
              disabled={loadingStep > 0} 
              type="submit" 
              style={{ ...btnStyle, backgroundColor: loadingStep > 0 ? '#999' : '#000' }}
            >
              {loadingStep === 0 ? 'Run Deep Analysis' : loadingStep === 1 ? '🔍 Scraping Profiles via Apify...' : '🧠 LLM Cross-Referencing JD...'}
            </button>
          </form>
        </div>

        {/* Right Column: Results */}
        <div style={{ flex: '1 1 400px', backgroundColor: loadingStep === 3 ? '#f8fafc' : '#fafafa', padding: '25px', borderRadius: '8px', border: '1px solid #eaeaea', display: 'flex', flexDirection: 'column' }}>
          
          {loadingStep === 0 && !results && (
            <div style={{ margin: 'auto', color: '#999', textAlign: 'center' }}>
              <h3>Awaiting Input</h3>
              <p>Fill out the form and hit analyze to see your results.</p>
            </div>
          )}

          {(loadingStep === 1 || loadingStep === 2) && (
            <div style={{ margin: 'auto', textAlign: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '20px' }}>{loadingStep === 1 ? '🕷️' : '🤖'}</div>
              <h3 style={{ color: '#000' }}>{loadingStep === 1 ? 'Scraping Web Data' : 'AI Analysis in Progress'}</h3>
              <p style={{ color: '#666' }}>
                {loadingStep === 1 
                  ? 'Fetching your LinkedIn history and GitHub repos to cross-reference with trending job data...' 
                  : 'Mapping your skills against the Job Description to find critical gaps...'}
              </p>
            </div>
          )}

          {loadingStep === 3 && results && (
            <div style={{ animation: 'fadeIn 0.5s ease-in' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>Analysis Complete</h3>
                <span style={{ backgroundColor: results.match_score > 75 ? '#dcfce7' : '#fef08a', color: results.match_score > 75 ? '#166534' : '#854d0e', padding: '5px 12px', borderRadius: '20px', fontWeight: 'bold' }}>
                  {results.match_score}% JD Match
                </span>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ color: '#b91c1c', marginBottom: '10px' }}>Missing Critical Keywords</h4>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {results.missing_keywords.map((kw, i) => (
                    <span key={i} style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '4px 10px', borderRadius: '4px', fontSize: '12px' }}>{kw}</span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ color: '#1d4ed8', marginBottom: '10px' }}>Scraped Profile Insights</h4>
                <ul style={{ paddingLeft: '20px', color: '#333', fontSize: '14px', lineHeight: '1.6' }}>
                  {results.scraped_insights.map((insight, i) => <li key={i} style={{ marginBottom: '6px' }}>{insight}</li>)}
                </ul>
              </div>

              <div>
                <h4 style={{ color: '#047857', marginBottom: '10px' }}>Resume Improvement Points</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {results.improvement_points.map((pt, i) => (
                    <div key={i} style={{ padding: '15px', backgroundColor: '#fff', border: '1px solid #d1d5db', borderRadius: '6px' }}>
                      <strong style={{ fontSize: '13px', color: '#6b7280', textTransform: 'uppercase' }}>{pt.category}</strong>
                      <p style={{ margin: '8px 0', fontSize: '14px' }}>{pt.suggestion}</p>
                      {pt.original_text && pt.improved_text && (
                        <div style={{ marginTop: '10px', fontSize: '13px', backgroundColor: '#f9fafb', padding: '10px', borderRadius: '4px' }}>
                          <div style={{ color: '#991b1b', textDecoration: 'line-through', marginBottom: '4px' }}>{pt.original_text}</div>
                          <div style={{ color: '#166534' }}>✨ {pt.improved_text}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

const inputStyle = { padding: '12px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', width: '100%', boxSizing: 'border-box' };
const labelStyle = { fontSize: '13px', color: '#333', marginBottom: '6px', display: 'block', fontWeight: 'bold' };
const btnStyle = { padding: '15px', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' };
