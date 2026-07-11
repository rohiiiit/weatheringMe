import React, { useState } from 'react';


export default function Planner({ settings, weather, setIsSettingsOpen }) {
    const [location, setLocation] = useState('high-ground');
    const [familySize, setFamilySize] = useState(4);
    const [conditions, setConditions] = useState({
        elders: false,
        infants: false,
        pets: false,
        medical: false
    });
    const [supplies, setSupplies] = useState('');
    const [loading, setLoading] = useState(false);
    const [planMarkdown, setPlanMarkdown] = useState(null);

    const toggleCondition = (key) => {
        setConditions(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const suppliesArr = supplies ? supplies.split(',').map(s => s.trim()) : [];
        const prompt = `Create a custom, structured monsoon preparedness safety plan in markdown format. 
Geographic Hazard Zone: ${location}. 
Household Size: ${familySize} people. 
Special considerations present: ${conditions.elders ? 'Elderly members, ' : ''}${conditions.infants ? 'Infant/Child care, ' : ''}${conditions.pets ? 'Pets, ' : ''}${conditions.medical ? 'Chronic medical supplies needed, ' : ''}.
Already packed supplies: ${suppliesArr.length > 0 ? suppliesArr.join(', ') : 'None listed'}.
Create exactly three sections:
1. GEOGRAPHIC SPECIFIC RISKS - Detailed assessment for ${location}.
2. TAILORED CHECKLIST - Things to buy, pack or secure (specifically addressing family needs like ${conditions.elders ? 'elders' : ''} ${conditions.infants ? 'infants' : ''}).
3. EMERGENCY ACTIONS - Evacuation routing logic and dynamic safety guidelines before, during, and after severe weather.`;

        let planMD = '';

        if (settings.apiKey) {
            try {
                const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${settings.apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }]
                    })
                });
                const data = await res.json();
                if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                    planMD = data.candidates[0].content.parts[0].text;
                } else {
                    throw new Error("Invalid API response format");
                }
            } catch (err) {
                console.error("Gemini API error, running local fallback", err);
                planMD = getLocalFallbackPlan(location, familySize, conditions, suppliesArr);
            }
        } else {
            // Live computed Rules-Engine fallback (NOT static data)
            await new Promise(resolve => setTimeout(resolve, 1200));
            planMD = getLocalFallbackPlan(location, familySize, conditions, suppliesArr);
        }

        setPlanMarkdown(planMD);
        setLoading(false);
    };

    const getLocalFallbackPlan = (loc, fam, cond, suppliesArr) => {
        let output = `### Dynamic Preparedness Assessment\n`;
        if (loc === 'low-lying') {
            output += `* **Severe Waterlogging Danger:** Your neighborhood is in a flood-prone zone. Expect sewer backflow and ${weather === 'storm' ? '3-5' : '1-2'} feet of standing water on access routes.\n`;
            output += `* **Infrastructure Blockage:** Roads may block rapidly. Power lines may be disabled early for shock mitigation.\n\n`;
        } else if (loc === 'riverbank') {
            output += `* **Flash Swell Alert:** Rivers/canals swell within 45 minutes of heavy cloudbursts. Water velocity poses threat to structural walls.\n`;
            output += `* **Immediate Evacuation Plan:** Stay alert for official sirens and pre-plan evacuation routes to metro nodes.\n\n`;
        } else {
            output += `* **Vertical Evacuation Security:** High ground protects from direct water inundation, but vertical isolation is a hazard during power/water cutoffs.\n`;
            output += `* **Wind & Structural Damage:** High floors experience high storm wind shears. Secure all windows.\n\n`;
        }

        output += `### Critical Supply Checklist\n`;
        output += `* [ ] **Clean Water Reserve:** Storing ${fam * 3} litres of fresh water (minimum 3 days supply calculated for ${fam} family members).\n`;
        
        if (cond.medical) {
            output += `* [ ] **Prescription Drugs:** Lock medical supplies in waterproof zip bags at elevated shelves.\n`;
        }
        if (cond.elders) {
            output += `* [ ] **Elder Mobility Support:** Flashlights with easy buttons, non-slip footwear, emergency alarms.\n`;
        }
        if (cond.infants) {
            output += `* [ ] **Infant Supply Pack:** Sterile baby formula, thermal blankets, diapers, dry wipes.\n`;
        }
        if (cond.pets) {
            output += `* [ ] **Pet Evacuation Harness:** Dry pet feed stored in watertight boxes, pet leash/carrier ready.\n`;
        }
        
        const essentials = ['powerbank', 'torch', 'first aid', 'dry food'];
        essentials.forEach(item => {
            if (!suppliesArr.some(s => s.toLowerCase().includes(item))) {
                output += `* [ ] **Urgent Purchase:** Obtain ${item} (not detected in your current available supply log).\n`;
            }
        });

        output += `\n### Tactical Emergency Protocol\n`;
        output += `* **Phase 1 (Before):** Charge all communication devices. Keep documents, cash and medical supplies sealed in a plastic zip folder.\n`;
        output += `* **Phase 2 (During):** Disconnect main electrical breakers if water enters. Move families vertically upwards. Keep monitoring the SafeRoute map.\n`;
        output += `* **Phase 3 (After):** Avoid wading through water to prevent contracting leptospirosis. Clean all skin scratches with clean water & antiseptic.`;

        return output;
    };

    const parseBoldText = (text) => {
        const parts = text.split('**');
        return parts.map((part, idx) => {
            if (idx % 2 === 1) {
                return <strong key={idx}>{part}</strong>;
            }
            return part;
        });
    };

    const parseMarkdownToReact = (text) => {
        if (!text) return [];
        const lines = text.split('\n');
        const nodes = [];
        let listItems = [];

        const flushList = () => {
            if (listItems.length > 0) {
                nodes.push(
                    <ul key={`list-${nodes.length}`} style={{ paddingLeft: '15px', listStyleType: 'none', marginBottom: '15px' }}>
                        {listItems}
                    </ul>
                );
                listItems = [];
            }
        };

        lines.forEach((line, idx) => {
            const trimmed = line.trim();
            if (!trimmed) return;

            if (trimmed.startsWith('### ')) {
                flushList();
                const headingText = trimmed.replace('### ', '');
                nodes.push(
                    <h4 key={`h4-${idx}`} style={{ color: 'var(--primary)', marginTop: '20px', marginBottom: '10px', fontSize: '15px', fontWeight: '700', borderBottom: '1px solid var(--border-glass)', paddingBottom: '6px' }}>
                        {headingText}
                    </h4>
                );
            } else if (trimmed.startsWith('* [ ] ')) {
                const itemText = trimmed.replace('* [ ] ', '');
                const content = parseBoldText(itemText);
                listItems.push(
                    <li key={`li-${idx}`} style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                        <input type="checkbox" style={{ marginRight: '8px', cursor: 'pointer' }} />
                        <span style={{ fontSize: '13px', color: 'var(--text-main)' }}>{content}</span>
                    </li>
                );
            } else if (trimmed.startsWith('* ')) {
                const itemText = trimmed.replace('* ', '');
                const content = parseBoldText(itemText);
                listItems.push(
                    <li key={`li-${idx}`} style={{ display: 'flex', alignItems: 'start', marginBottom: '8px', gap: '6px' }}>
                        <span style={{ color: 'var(--primary)' }}>•</span>
                        <span style={{ fontSize: '13px', color: 'var(--text-main)' }}>{content}</span>
                    </li>
                );
            } else {
                flushList();
                const content = parseBoldText(trimmed);
                nodes.push(
                    <p key={`p-${idx}`} style={{ fontSize: '13px', lineHeight: 1.5, marginBottom: '10px', color: 'var(--text-main)' }}>
                        {content}
                    </p>
                );
            }
        });

        flushList();
        return nodes;
    };

    const printPlan = () => {
        const content = document.getElementById('plan-body-content').innerHTML;
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;
        printWindow.document.write(`
            <html>
                <head>
                    <title>JalSathi Custom Safety Plan</title>
                    <style>
                        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #333; line-height: 1.6; }
                        h4 { color: #0284c7; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-top: 30px; font-size: 1.2rem; }
                        ul { list-style-type: none; padding-left: 0; }
                        li { margin-bottom: 12px; display: flex; align-items: center; }
                        input[type="checkbox"] { margin-right: 12px; width: 18px; height: 18px; }
                    </style>
                </head>
                <body>
                    <h1 style="text-align: center; color: #0f172a;">JALSATHI AI EMERGENCY MONSOON PLAN</h1>
                    <p style="text-align: center; color: #64748b;">Generated dynamically for emergency citizen assistance.</p>
                    <div>${content}</div>
                    <script>window.print();</script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    return (
        <section id="view-planner" className="app-view active" aria-labelledby="planner-header-title">
            {/* Dynamic API warning banner */}
            {!settings.apiKey && (
                <div className="api-warning-banner" id="planner-api-banner">
                    <i className="ri-information-line" aria-hidden="true"></i>
                    <span>AI Planner running on <strong>Smart Local Rules-Engine</strong>. Provide a Gemini Key in <strong style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setIsSettingsOpen(true)}>AI Configuration</strong> to activate live, custom GenAI compile.</span>
                </div>
            )}

            <div className="view-header">
                <div className="view-title">
                    <h1 id="planner-header-title">AI Preparedness Planner</h1>
                    <p>Answer a few questions to generate your personalized family monsoon handbook.</p>
                </div>
            </div>
            
            <div className="planner-layout">
                {/* Questionnaire Form */}
                <div className="glass-card planner-form-card">
                    <form id="planner-form" onSubmit={handleFormSubmit}>
                        <div className="form-group">
                            <label htmlFor="plan-location">Geographic Location / Building Type</label>
                            <select 
                                id="plan-location" 
                                className="form-control" 
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                required
                            >
                                <option value="low-lying">Low-lying Residential Area (Prone to Waterlogging)</option>
                                <option value="high-ground">High Ground / Multi-Story Apartment Building</option>
                                <option value="riverbank">Proximity to Riverbank / Major Drainage Canal</option>
                                <option value="hilly">Hilly Terrain (Risk of Landslides / Blockages)</option>
                            </select>
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="plan-family">Household Size</label>
                            <input 
                                type="number" 
                                id="plan-family" 
                                className="form-control" 
                                min="1" 
                                max="20" 
                                value={familySize}
                                onChange={(e) => setFamilySize(parseInt(e.target.value, 10))}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Special Household Conditions (Select all that apply)</label>
                            <div className="checkbox-group">
                                <label className="checkbox-btn">
                                    <input 
                                        type="checkbox" 
                                        checked={conditions.elders} 
                                        onChange={() => toggleCondition('elders')} 
                                    />
                                    <span className="checkbox-tile"><i className="ri-shield-user-line" aria-hidden="true"></i> Elderly Members</span>
                                </label>
                                <label className="checkbox-btn">
                                    <input 
                                        type="checkbox" 
                                        checked={conditions.infants} 
                                        onChange={() => toggleCondition('infants')} 
                                    />
                                    <span className="checkbox-tile"><i className="ri-baby-line" aria-hidden="true"></i> Infants / Kids</span>
                                </label>
                                <label className="checkbox-btn">
                                    <input 
                                        type="checkbox" 
                                        checked={conditions.pets} 
                                        onChange={() => toggleCondition('pets')} 
                                    />
                                    <span className="checkbox-tile"><i className="ri-cactus-line" aria-hidden="true"></i> Pets / Animals</span>
                                </label>
                                <label className="checkbox-btn">
                                    <input 
                                        type="checkbox" 
                                        checked={conditions.medical} 
                                        onChange={() => toggleCondition('medical')} 
                                    />
                                    <span className="checkbox-tile"><i className="ri-capsule-line" aria-hidden="true"></i> Chronic Medical Needs</span>
                                </label>
                            </div>
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="plan-supplies">Supplies Available (Separate by commas)</label>
                            <input 
                                type="text" 
                                id="plan-supplies" 
                                className="form-control" 
                                value={supplies}
                                onChange={(e) => setSupplies(e.target.value)}
                                placeholder="E.g., Torches, Dry Food, Water Filter, Powerbank"
                            />
                        </div>
                        
                        <button type="submit" className="btn-primary" aria-label="Curate Safety Plan button">
                            <i className="ri-cpu-line" aria-hidden="true"></i> Curate Plan with JalSathi AI
                        </button>
                    </form>
                </div>
                
                {/* Result Display */}
                <div className="glass-card planner-plan-card" aria-live="polite">
                    {!planMarkdown && !loading && (
                        <div className="plan-placeholder" id="plan-placeholder">
                            <i className="ri-shake-hands-line" aria-hidden="true"></i>
                            <h4>Handbook Not Generated Yet</h4>
                            <p>Fill out the profile questionnaire to launch GenAI compiler.</p>
                        </div>
                    )}

                    {loading && (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', margin: 'auto' }}>
                            <div className="typing-indicator" style={{ marginBottom: '12px' }}>
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Compiling dynamic safety guidelines...</p>
                        </div>
                    )}
                    
                    {planMarkdown && !loading && (
                        <div className="plan-output active" id="plan-output">
                            <div className="flex-between border-bottom-glass">
                                <h3 id="plan-title-head">Custom Safety Plan</h3>
                                <div>
                                    <button className="settings-btn btn-small" onClick={printPlan} aria-label="Print generated safety plan">
                                        <i className="ri-printer-line" aria-hidden="true"></i> Print/PDF
                                    </button>
                                </div>
                            </div>
                            
                            <div className="plan-body" id="plan-body-content">
                                {parseMarkdownToReact(planMarkdown)}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
