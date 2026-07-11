import React, { useState } from 'react';

/**
 * Escapes characters to defend against cross-site scripting (XSS) attacks.
 */
function escapeHTML(rawString) {
    if (!rawString) return '';
    return rawString
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

export default function AidBoard({ city, aidPosts, setAidPosts, setIsPostOpen }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState('all');

    const handleConnectClick = (contactDetails) => {
        alert(`Emergency Contact Protocol:\n\nReach out directly via: ${contactDetails}`);
    };

    const filteredPosts = aidPosts.filter(post => {
        // Search matches
        const s = searchQuery.toLowerCase();
        const matchesSearch = post.item.toLowerCase().includes(s) || 
                              post.desc.toLowerCase().includes(s) ||
                              post.loc.toLowerCase().includes(s);
        
        // Filter matches
        const matchesFilter = filter === 'all' || post.type === filter;

        return matchesSearch && matchesFilter;
    });

    return (
        <section id="view-aid" className="app-view active" aria-labelledby="aid-header-title">
            <div className="view-header">
                <div className="view-title">
                    <h1>Citizen Solidarity Board</h1>
                    <p>Community aid registry. Peer-to-peer assistance coordination in {city}.</p>
                </div>
                <button className="btn-primary btn-auto" onClick={() => setIsPostOpen(true)} aria-label="Create new community listing post">
                    <i className="ri-add-line" aria-hidden="true"></i> Create Post
                </button>
            </div>
            
            <div className="aid-header">
                <div className="search-bar">
                    <i className="ri-search-2-line" aria-hidden="true"></i>
                    <input 
                        type="text" 
                        className="form-control" 
                        placeholder="Search resources (e.g., Food, Boat)..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="Search community listings"
                    />
                </div>
                
                <div className="sim-buttons margin-zero">
                    <button 
                        className={`btn-sim ${filter === 'all' ? 'active' : ''}`} 
                        onClick={() => setFilter('all')} 
                        aria-label="Filter board to show all posts"
                    >
                        All Posts
                    </button>
                    <button 
                        className={`btn-sim ${filter === 'request' ? 'active' : ''}`} 
                        onClick={() => setFilter('request')} 
                        aria-label="Filter board to show requests"
                    >
                        Requests
                    </button>
                    <button 
                        className={`btn-sim ${filter === 'offer' ? 'active' : ''}`} 
                        onClick={() => setFilter('offer')} 
                        aria-label="Filter board to show resource offers"
                    >
                        Offers
                    </button>
                </div>
            </div>
            
            <div className="aid-grid" id="aid-board-grid" aria-live="polite">
                {filteredPosts.length === 0 ? (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        <i className="ri-file-search-line" style={{ fontSize: '36px', display: 'block', marginBottom: '12px' }}></i>
                        No matching peer assistance listings found.
                    </div>
                ) : (
                    filteredPosts.map(post => (
                        <div key={post.id} className={`glass-card aid-card ${post.type}`}>
                            <div>
                                <span className={`aid-badge ${post.type === 'request' ? 'req' : 'off'}`}>{post.type}</span>
                                <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '8px' }}>{post.item}</h3>
                                <p className="aid-card-desc">{post.desc}</p>
                                <div style={{ fontSize: '12px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--primary)' }}>
                                    <i className="ri-map-pin-line"></i> {post.loc}
                                </div>
                            </div>
                            <div className="aid-meta">
                                <span><i className="ri-time-line"></i> {post.time}</span>
                                <button className="aid-contact-btn" onClick={() => handleConnectClick(post.contact)}>Connect</button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
}
