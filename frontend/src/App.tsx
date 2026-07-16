import React, { useState, useRef, useEffect } from 'react';
import './App.css';
import { AnalyzeResponse, Preference } from './types';

type AppStatus = 'EMPTY' | 'READY' | 'ANALYZING' | 'RESULT_COMPLETE' | 'RESULT_NEEDS_MORE' | 'RESULT_UNSUPPORTED' | 'RESULT_ERROR';

const PREFERENCES: { value: Preference, label: string }[] = [
  { value: 'EASIEST', label: 'Easiest for first-time visitors' },
  { value: 'SUBWAY_ONLY', label: 'Subway only' },
  { value: 'NO_SEPARATE_TICKET', label: 'No separate railway ticket' },
  { value: 'FASTEST_VISIBLE', label: 'Fastest visible option' }
];

const MAX_IMAGES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

function App() {
  const [status, setStatus] = useState<AppStatus>('EMPTY');
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [preference, setPreference] = useState<Preference>('EASIEST');
  const [response, setResponse] = useState<AnalyzeResponse | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Generate previews
    const urls = images.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
    
    // Cleanup previews
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [images]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setValidationError(null);

    const newFiles = Array.from(e.target.files);
    
    // Validate number of files
    if (images.length + newFiles.length > MAX_IMAGES) {
      setValidationError(`You can upload up to ${MAX_IMAGES} screenshots.`);
      return;
    }

    // Validate type and size
    for (const file of newFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setValidationError('Please use PNG, JPG, or WebP images.');
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setValidationError('Each image must be 5 MB or smaller.');
        return;
      }
    }

    setImages(prev => [...prev, ...newFiles]);
    setStatus('READY');
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => {
      const newImages = [...prev];
      newImages.splice(index, 1);
      if (newImages.length === 0) {
        setStatus('EMPTY');
      }
      return newImages;
    });
  };

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    
    setStatus('ANALYZING');
    setValidationError(null);
    
    const formData = new FormData();
    images.forEach(img => {
      formData.append('images', img);
    });
    formData.append('preference', preference);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData
      });

      const data: AnalyzeResponse = await res.json();
      setResponse(data);

      if (res.ok) {
        if (data.status === 'COMPLETE') setStatus('RESULT_COMPLETE');
        else if (data.status === 'NEEDS_MORE_IMAGES') setStatus('RESULT_NEEDS_MORE');
        else if (data.status === 'UNSUPPORTED') setStatus('RESULT_UNSUPPORTED');
        else if (data.status === 'ERROR') setStatus('RESULT_ERROR');
      } else {
        setStatus('RESULT_ERROR');
      }
    } catch (err) {
      console.error(err);
      setStatus('RESULT_ERROR');
      setResponse({
        status: 'ERROR',
        code: 'NETWORK_ERROR',
        message: 'We couldn\'t analyze these screenshots right now. Your images were not saved. Please try again.',
        retryable: true
      });
    }
  };

  const startOver = () => {
    setImages([]);
    setResponse(null);
    setValidationError(null);
    setStatus('EMPTY');
  };

  const renderUploadArea = () => (
    <>
      <div 
        className={`upload-area ${images.length > 0 ? 'has-images' : ''}`}
        onClick={() => {
          if (images.length < MAX_IMAGES) {
            fileInputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileSelect}
          className="upload-input"
          multiple
          accept="image/png, image/jpeg, image/webp"
          aria-label="Upload screenshots"
        />
        <p className="upload-text">Upload Google Maps screenshots</p>
        <p className="upload-hint">Add 1–3 images. PNG, JPG, or WebP.</p>
      </div>

      {validationError && (
        <div className="error-message" role="alert">
          {validationError}
        </div>
      )}

      {images.length > 0 && (
        <div className="image-preview-container">
          {previewUrls.map((url, i) => (
            <div key={i} className="image-preview-card">
              <img src={url} alt={`Screenshot ${i + 1}`} />
              <button 
                className="remove-btn" 
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage(i);
                }}
                aria-label={`Remove screenshot ${i + 1}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
      
      {images.length > 0 && images.length < MAX_IMAGES && (
        <p className="upload-hint" style={{textAlign: 'right', marginTop: '-8px', marginBottom: '16px'}}>
          {images.length} of {MAX_IMAGES} screenshots
        </p>
      )}
    </>
  );

  const renderPreferences = () => (
    <div className="preferences-area">
      <h2>What matters most?</h2>
      <div className="radio-group" role="radiogroup" aria-label="Preferences">
        {PREFERENCES.map(pref => (
          <label 
            key={pref.value} 
            className={`radio-label ${preference === pref.value ? 'selected' : ''}`}
          >
            <input
              type="radio"
              name="preference"
              value={pref.value}
              checked={preference === pref.value}
              onChange={(e) => setPreference(e.target.value as Preference)}
              className="radio-input"
            />
            {pref.label}
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="glass-panel" aria-live="polite">
        <header className="app-header">
          <img src="/logo.png" alt="Rail Lens" className="app-logo" />
          <h1 className="app-title">Rail Lens</h1>
        </header>

        {(status === 'EMPTY' || status === 'READY') && (
          <>
            <p className="subtitle">Understand Seoul's subway and railway routes from your screenshots.</p>
            
            {renderUploadArea()}
            {renderPreferences()}

            <button 
              className="btn-primary" 
              disabled={images.length === 0}
              onClick={handleAnalyze}
            >
              Analyze routes
            </button>
            
            <p className="notice-text">
              Rail Lens analyzes subway and railway options only.<br/>
              Bus routes are not included in recommendations.<br/><br/>
              Your screenshots are processed for this analysis and are not permanently stored by Rail Lens.
            </p>
          </>
        )}

        {status === 'ANALYZING' && (
          <div className="analyzing-container">
            <div className="spinner"></div>
            <h2 style={{marginTop: 0}}>Reading your route screenshots…</h2>
            <p>Comparing visible subway and railway options.</p>
          </div>
        )}

        {status === 'RESULT_COMPLETE' && response?.status === 'COMPLETE' && (
          <div className="result-complete">
            <div className="result-section">
              <h3 className="result-section-title">Trip detected</h3>
              <div className="trip-route-nodes">
                <div className="station-node origin">
                  <span className="station-dot"></span>
                  <span className="station-name">{response.trip.origin || 'Origin'}</span>
                </div>
                <div className="route-line-connector"></div>
                <div className="station-node destination">
                  <span className="station-dot"></span>
                  <span className="station-name">{response.trip.destination || 'Destination'}</span>
                </div>
              </div>
            </div>

            <div className="result-section recommendation-card">
              <h3 className="result-section-title">Recommended for you</h3>
              <div className="recommendation-title">{response.recommendation.title}</div>
              <div className="recommendation-meta">
                {response.recommendation.durationText} · {response.recommendation.transferCount === 0 ? '0 transfers' : `${response.recommendation.transferCount} transfers`}
              </div>
              <div className="badge-group">
                {response.recommendation.transportCategories.map((cat, idx) => (
                  <span key={idx} className={`badge cat-${cat.toLowerCase()}`}>{cat.replace(/_/g, ' ')}</span>
                ))}
                <span className={`badge req-${response.recommendation.ticketRequirement.toLowerCase()}`}>
                  {response.recommendation.ticketRequirement.replace(/_/g, ' ')}
                </span>
              </div>
              <h4 style={{fontSize: '15px', marginBottom: '8px', marginTop: '16px'}}>Why this route</h4>
              <ul className="reasons-list">
                {response.recommendation.reasons.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>

            {response.visibleAlternatives && response.visibleAlternatives.length > 0 && (
              <div className="result-section">
                <h3 className="result-section-title">Other visible rail options</h3>
                {response.visibleAlternatives.map((alt, i) => (
                  <div key={i} className="alt-item">
                    <div className="alt-title">{alt.title}</div>
                    <div className="alt-meta" style={{marginBottom: '6px'}}>{alt.durationText} · {alt.transferCount === 0 ? '0 transfers' : `${alt.transferCount} transfers`}</div>
                    <div className="badge-group" style={{marginBottom: '8px'}}>
                      {alt.transportCategories.map((cat, idx) => (
                        <span key={idx} className={`badge cat-${cat.toLowerCase()}`}>{cat.replace(/_/g, ' ')}</span>
                      ))}
                      <span className={`badge req-${alt.ticketRequirement.toLowerCase()}`}>
                        {alt.ticketRequirement.replace(/_/g, ' ')}
                      </span>
                    </div>
                    {alt.notes && alt.notes.length > 0 && (
                      <div className="badge warning">{alt.notes[0]}</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="result-section">
              <h3 className="result-section-title">Know before you board</h3>
              {response.transportExplanations.map((exp, i) => (
                <div key={i} style={{marginBottom: '12px'}}>
                  <strong>{exp.label}</strong>
                  <p style={{marginBottom: 0, fontSize: '14px'}}>{exp.explanation}</p>
                </div>
              ))}
            </div>

            <div className="result-section">
              <h3 className="result-section-title">Visible in your screenshots</h3>
              <ul className="bullet-list">
                {response.visibleFacts.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>

            <div className="result-section">
              <h3 className="result-section-title">Needs confirmation</h3>
              <ul className="bullet-list">
                {response.needsConfirmation.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            </div>

            <p className="notice-text">{response.disclaimer}</p>
            <button className="btn-secondary" onClick={startOver}>Start over</button>
          </div>
        )}

        {status === 'RESULT_NEEDS_MORE' && response?.status === 'NEEDS_MORE_IMAGES' && (
          <div className="result-needs-more">
            <h2 style={{color: 'var(--accent-color)', marginTop: 0}}>{response.request.title}</h2>
            <p>{response.request.reason}</p>
            
            <div className="result-section" style={{background: 'rgba(0, 102, 255, 0.05)', border: '1px solid rgba(0, 102, 255, 0.2)'}}>
              <strong style={{color: 'var(--accent-color)'}}>Please upload:</strong>
              <p style={{marginBottom: 0}}>{response.request.requestedCapture}</p>
            </div>

            {renderUploadArea()}

            <button 
              className="btn-primary" 
              onClick={handleAnalyze}
              disabled={images.length === 0}
            >
              Analyze again
            </button>
            <button className="btn-secondary" onClick={startOver}>Start over</button>
          </div>
        )}

        {status === 'RESULT_UNSUPPORTED' && response?.status === 'UNSUPPORTED' && (
          <div className="result-unsupported">
            <h2 style={{marginTop: 0}}>{response.title}</h2>
            <p>{response.message}</p>
            <p><strong>{response.suggestion}</strong></p>
            <button className="btn-secondary" onClick={startOver}>Start over</button>
          </div>
        )}

        {status === 'RESULT_ERROR' && response?.status === 'ERROR' && (
          <div className="result-error">
            <h2 style={{marginTop: 0, color: 'var(--error-color)'}}>Analysis Failed</h2>
            <p>{response.message}</p>
            {response.retryable && (
              <button className="btn-primary" onClick={handleAnalyze}>Try again</button>
            )}
            <button className="btn-secondary" onClick={startOver}>Start over</button>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
