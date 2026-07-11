import React, { useState } from 'react';

export default function PostModal({ onClose, aidPosts, setAidPosts, showToast }) {
    const [type, setType] = useState('request');
    const [item, setItem] = useState('');
    const [desc, setDesc] = useState('');
    const [loc, setLoc] = useState('');
    const [contact, setContact] = useState('');

    const handleFormSubmit = (e) => {
        e.preventDefault();

        const newPost = {
            id: Date.now(),
            type,
            item,
            desc,
            loc,
            contact,
            time: 'Just Now'
        };

        const updated = [newPost, ...aidPosts];
        setAidPosts(updated);
        localStorage.setItem('jalsathi_aid_posts', JSON.stringify(updated));

        onClose();
        showToast("Aid board registry post successfully published!", "success");
    };

    return (
        <div className="modal-overlay active" role="dialog" aria-modal="true" aria-labelledby="post-modal-title" onClick={(e) => e.target.classList.contains('modal-overlay') && onClose()}>
            <div className="modal-content glass-card">
                <div className="modal-header">
                    <h3 id="post-modal-title" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--primary)' }}><i className="ri-add-circle-line" aria-hidden="true"></i> Post to Community Board</h3>
                    <i className="ri-close-line modal-close" onClick={onClose} tabIndex="0" role="button" aria-label="Close Community Post Modal"></i>
                </div>
                <form id="aid-post-form" onSubmit={handleFormSubmit}>
                    <div className="form-group">
                        <label htmlFor="post-type">Post Classification</label>
                        <select 
                            id="post-type" 
                            className="form-control"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                        >
                            <option value="request">Request (I need assistance / supplies)</option>
                            <option value="offer">Offer (I can help / provide resources)</option>
                        </select>
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="post-item">Resource Name / Title</label>
                        <input 
                            type="text" 
                            id="post-item" 
                            className="form-control" 
                            placeholder="E.g., Drinking Water bottles, Inflatable Boat, High Ground Shelter" 
                            value={item}
                            onChange={(e) => setItem(e.target.value)}
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="post-desc">Detailed Description</label>
                        <textarea 
                            id="post-desc" 
                            className="form-control" 
                            rows="3" 
                            placeholder="Provide specifics (e.g., location details, quantites, accessibility)..." 
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            required
                        ></textarea>
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="post-loc">Neighborhood / Location Name</label>
                        <input 
                            type="text" 
                            id="post-loc" 
                            className="form-control" 
                            placeholder="E.g., Dadar West, Bandra Station Area" 
                            value={loc}
                            onChange={(e) => setLoc(e.target.value)}
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="post-contact">Contact Details (Name & Phone / Social)</label>
                        <input 
                            type="text" 
                            id="post-contact" 
                            className="form-control" 
                            placeholder="E.g., Rohit (Ph: +91 99999 88888)" 
                            value={contact}
                            onChange={(e) => setContact(e.target.value)}
                            required 
                        />
                    </div>
                    
                    <button type="submit" className="btn-primary" aria-label="Submit community aid post">
                        Publish to Board
                    </button>
                </form>
            </div>
        </div>
    );
}
