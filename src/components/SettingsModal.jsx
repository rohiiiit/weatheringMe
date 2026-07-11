import React, { useState } from 'react';

export default function SettingsModal({ settings, setSettings, onClose }) {
    const [key, setKey] = useState(settings.apiKey);
    const [lang, setLang] = useState(settings.language);
    const [tts, setTts] = useState(settings.voiceSynth);

    const handleSave = () => {
        setSettings({
            apiKey: key,
            language: lang,
            voiceSynth: tts
        });
        localStorage.setItem('jalsathi_settings', JSON.stringify({
            apiKey: key,
            language: lang,
            voiceSynth: tts
        }));
        onClose();
    };

    return (
        <div className="modal-overlay active" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title" onClick={(e) => e.target.classList.contains('modal-overlay') && onClose()}>
            <div className="modal-content glass-card">
                <div className="modal-header">
                    <h3 id="settings-modal-title" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--primary)' }}><i className="ri-settings-4-line" aria-hidden="true"></i> AI Configuration</h3>
                    <i className="ri-close-line modal-close" onClick={onClose} tabIndex="0" role="button" aria-label="Close Settings Panel"></i>
                </div>
                <div className="form-group">
                    <label htmlFor="gemini-api-key">Gemini Developer API Key</label>
                    <input 
                        type="password" 
                        id="gemini-api-key" 
                        className="form-control" 
                        placeholder="Enter your Gemini API key (optional)"
                        value={key}
                        onChange={(e) => setKey(e.target.value.trim())}
                    />
                    <span className="settings-hint">
                        Leave blank to run on the smart local fallback. Pasting your key runs actual live GenAI calls to the Gemini model!
                    </span>
                </div>
                
                <div className="form-group">
                    <label htmlFor="gemini-lang">Preferred AI Language</label>
                    <select 
                        id="gemini-lang" 
                        className="form-control"
                        value={lang}
                        onChange={(e) => setLang(e.target.value)}
                    >
                        <option value="en">English</option>
                        <option value="hi">हिन्दी (Hindi)</option>
                        <option value="mr">मराठी (Marathi)</option>
                        <option value="bn">বাংলা (Bengali)</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                    </select>
                </div>
                
                <div className="form-group">
                    <label htmlFor="gemini-tts">Voice Assistant Synthesis</label>
                    <select 
                        id="gemini-tts" 
                        className="form-control"
                        value={tts}
                        onChange={(e) => setTts(e.target.value)}
                    >
                        <option value="enabled">Speak replies aloud (Speech Synthesis)</option>
                        <option value="disabled">Do not speak replies (Mute)</option>
                    </select>
                </div>
                
                <button className="btn-primary" onClick={handleSave} aria-label="Save settings preferences">
                    Save Preferences
                </button>
            </div>
        </div>
    );
}
