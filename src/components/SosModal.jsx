import React, { useState } from 'react';

export default function SosModal({ locationLabel, onClose, aidPosts, setAidPosts, setView, showToast }) {
    const [helpType, setHelpType] = useState('flooding');
    const [contact, setContact] = useState('');

    const handleBroadcast = () => {
        if (!contact.trim()) {
            showToast("Please enter a valid phone number.", "warning");
            return;
        }

        const helpDescriptions = {
            flooding: 'RESIDENCE WATER INGRESS: Ground levels flooding rapidly. Families evacuated to upper level. Need rescue support.',
            medical: 'CRITICAL MEDICAL evacuation needed. Stranded patient with limited mobility needs hospital transit.',
            supplies: 'STRANDED: Food reserves completely exhausted. Clean potable drinking water required immediately.',
            infrastructure: 'STRUCTURAL DANGER: Fallen debris / tree blockage blocking exit doors.'
        };

        const newPost = {
            id: Date.now(),
            type: 'request',
            item: `SOS BEACON: ${helpType.toUpperCase()}`,
            desc: helpDescriptions[helpType] + ` (Responders, check safety route updates.)`,
            loc: locationLabel,
            contact: `Emergency Evacuation Target (Ph: ${contact})`,
            time: 'Active Alert'
        };

        const updated = [newPost, ...aidPosts];
        setAidPosts(updated);
        localStorage.setItem('jalsathi_aid_posts', JSON.stringify(updated));

        onClose();
        setView('aid');
        showToast("SOS Emergency Beacon Broadcasted Successfully!", "success");
    };

    return (
        <div className="modal-overlay active" role="dialog" aria-modal="true" aria-labelledby="sos-modal-title" onClick={(e) => e.target.classList.contains('modal-overlay') && onClose()}>
            <div className="modal-content glass-card" style={{ borderColor: 'var(--danger)' }}>
                <div className="modal-header">
                    <h3 id="sos-modal-title" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--danger)' }}><i className="ri-alarm-warning-line" aria-hidden="true"></i> Broadcast SOS Emergency Beacon</h3>
                    <i className="ri-close-line modal-close" onClick={onClose} tabIndex="0" role="button" aria-label="Close SOS Modal"></i>
                </div>
                <p className="modal-info">
                    Executing this action will simulate broadcasting your coordinates to local civil authorities, disaster relief control centers, and nearby citizen helpers.
                </p>
                
                <div className="form-group">
                    <label htmlFor="sos-gps-coord">GPS Coordinates (Mocked)</label>
                    <input type="text" id="sos-gps-coord" className="form-control" value="19.0760° N, 72.8777° E (Mumbai Area)" readOnly />
                </div>
                
                <div className="form-group">
                    <label htmlFor="sos-help-type">Nature of Emergency</label>
                    <select 
                        id="sos-help-type" 
                        className="form-control"
                        value={helpType}
                        onChange={(e) => setHelpType(e.target.value)}
                    >
                        <option value="flooding">Water ingress / flooding at residence</option>
                        <option value="medical">Medical emergency needing evacuation</option>
                        <option value="supplies">Stranded without food and drinking water</option>
                        <option value="infrastructure">Structural damage or tree fall blockage</option>
                    </select>
                </div>
                
                <div className="form-group">
                    <label htmlFor="sos-contact">Contact Phone Number</label>
                    <input 
                        type="text" 
                        id="sos-contact" 
                        className="form-control" 
                        placeholder="E.g., +91 98765 43210" 
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        required 
                    />
                </div>
                
                <button className="btn-primary" style={{ background: 'var(--danger-grad)', color: 'white' }} onClick={handleBroadcast} aria-label="Broadcast SOS Beacon">
                    <i className="ri-alert-line" aria-hidden="true"></i> Broadcast Live Emergency Alert
                </button>
            </div>
        </div>
    );
}
