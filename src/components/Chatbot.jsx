import React, { useState, useEffect, useRef } from 'react';

// Dynamic prompt definitions for weather status
const weatherDescriptions = {
    light: 'Light Monsoon Showers',
    heavy: 'Heavy Warning - Torrential Rain',
    storm: 'Flood Emergency - Cloudburst'
};

export default function Chatbot({ settings, weather }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            sender: 'bot',
            text: 'Namaste! I am your **JalSathi AI** assistant. How can I help you prepare for the monsoon or find assistance today?\n\n*Try asking: "What should be in my flood supply kit?" or "Give me a checklist for waterlogging."*'
        }
    ]);
    const [inputVal, setInputVal] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [typing, setTyping] = useState(false);

    const messageListRef = useRef(null);
    const recognitionRef = useRef(null);

    // Speech Recognition initialization handled dynamically on toggle

    // Scroll to bottom on message updates
    useEffect(() => {
        if (messageListRef.current) {
            messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
        }
    }, [messages, typing]);

    const toggleVoice = () => {
        if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            alert("Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
            return;
        }

        if (isListening) {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            setIsListening(false);
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;

        const localeMap = {
            en: 'en-US',
            hi: 'hi-IN',
            mr: 'mr-IN',
            bn: 'bn-IN',
            ta: 'ta-IN'
        };
        rec.lang = localeMap[settings.language] || 'en-US';

        rec.onstart = () => {
            setIsListening(true);
        };

        rec.onresult = (event) => {
            const text = event.results[0][0].transcript;
            setInputVal(text);
            handleSpeechSubmit(text);
        };

        rec.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
            if (event.error === 'not-allowed') {
                alert("Microphone permission denied. Please allow microphone access in your browser settings to speak to the assistant.");
            }
        };

        rec.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = rec;
        rec.start();
    };

    const handleSpeechSubmit = (text) => {
        processChatQuery(text);
    };

    const handleSend = () => {
        if (!inputVal.trim()) return;
        const text = inputVal.trim();
        setInputVal('');
        processChatQuery(text);
    };

    const processChatQuery = async (query) => {
        // Append user bubble
        setMessages(prev => [...prev, { sender: 'user', text: query }]);
        setTyping(true);

        const systemPrompt = `You are JalSathi AI, a professional emergency crisis chatbot assisting citizens in preparing for and surviving heavy monsoon seasons, flooding, and related hazards. Keep answers direct, helpful, and under 3-4 sentences maximum. 
Response language: Respond strictly in the language matched by key code '${settings.language}' (en = English, hi = Hindi, mr = Marathi, bn = Bengali, ta = Tamil).`;
        const prompt = `${systemPrompt}\n\nUser Question: ${query}`;

        let responseText = '';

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
                    responseText = data.candidates[0].content.parts[0].text;
                } else {
                    throw new Error("Invalid format");
                }
            } catch (err) {
                console.error("Gemini chatbot error, using local fallback", err);
                responseText = getLocalChatFallback(query, settings.language);
            }
        } else {
            await new Promise(resolve => setTimeout(resolve, 1000));
            responseText = getLocalChatFallback(query, settings.language);
        }

        setTyping(false);
        setMessages(prev => [...prev, { sender: 'bot', text: responseText }]);

        // Speak aloud
        if (settings.voiceSynth === 'enabled') {
            speakAloud(responseText, settings.language);
        }
    };

    const getLocalChatFallback = (query, lang) => {
        const q = query.toLowerCase();
        const responses = {
            en: {
                kit: "Your monsoon emergency kit should include: dry food (grains, biscuits), 3-4 liters of water per person, a portable powerbank, fully charged flashlights, first-aid medicine, antiseptic, and watertight bags for personal files.",
                evacuate: "If water enters your ground level, disconnect main electricity breakers to prevent short circuits. Move your family vertically to upper floors or coordinate safe transit to Municipal Shelter E via our SafeRoute map.",
                weather: `The current forecast displays ${weatherDescriptions[weather]}. The active warning status level is ${weather === 'light' ? 'Normal' : (weather === 'heavy' ? 'Orange Warning' : 'Red Alert')}. Avoid low-lying corridors.`,
                generic: "Thank you for asking. Please stay indoors during heavy showers, check our SafeRoute map for path waterlogging warnings, and keep critical emergency helplines ready."
            },
            hi: {
                kit: "आपके मानसून आपातकालीन किट में शामिल होना चाहिए: सूखा भोजन (बिस्कुट, चना), प्रति व्यक्ति 3-4 लीटर पीने का पानी, एक पावर बैंक, टॉर्च, प्राथमिक चिकित्सा दवाएं और दस्तावेज़ सुरक्षित रखने के लिए वॉटरप्रूफ बैग।",
                evacuate: "यदि आपके घर में पानी प्रवेश करता है, तो तुरंत मुख्य बिजली बोर्ड बंद कर दें। परिवार को ऊपरी मंजिल पर ले जाएं या सेफ-रूट (SafeRoute) नक्शे के जरिए नगर निगम शेल्टर E तक सुरक्षित रूप से पहुंचें।",
                weather: `वर्तमान पूर्वानुमान ${weatherDescriptions[weather]} दिखाता है। अभी अलर्ट का स्तर ${weather === 'light' ? 'सामान्य' : (weather === 'heavy' ? 'ऑरेंज अलर्ट' : 'रेड अलर्ट')} है। निचले इलाकों में जाने से बचें।`,
                generic: "पूछने के लिए धन्यवाद। भारी बारिश के दौरान घरों के अंदर रहें, जलभराव की स्थिति के लिए सेफ़रूट नक्शा देखें और आपातकालीन नंबर संभाल कर रखें।"
            },
            mr: {
                kit: "तुमच्या मान्सून आपत्कालीन किटमध्ये हे असावे: सुका आहार (बिस्किटे), प्रति व्यक्ती ३-४ लिटर पिण्याचे पाणी, पॉवर बँक, विजेरी (टॉर्च), प्रथमोपचार औषधे आणि महत्त्वाच्या कागदपत्रांसाठी वॉटरप्रूफ बॅग.",
                evacuate: "घरात पाणी शिरल्यास सर्वप्रथम मुख्य विद्युत पुरवठा (एमसीबी) बंद करा. कुटुंबाला वरच्या मजल्यावर हलवा किंवा सेफ-रूट नकाशाचा वापर करून सुरक्षित निवारा केंद्र E कडे कूच करा.",
                weather: `सध्याचा अंदाज ${weatherDescriptions[weather]} दर्शवतो. आताचा सतर्कतेचा इशारा ${weather === 'light' ? 'सामान्य' : (weather === 'heavy' ? 'नारिंगी इशारा' : 'लाल इशारा')} असा आहे. सखल भागात प्रवास करणे टाळा.`,
                generic: "धन्यवाद. मुसळधार पावसात घरातच राहा, रस्ते जलमय असण्याच्या इशाऱ्यांसाठी सेफ-रूट नकाशा तपासा आणि आपत्कालीन संपर्क क्रमांक जवळ ठेवा."
            },
            bn: {
                kit: "আপনার বর্ষার জরুরি কিটটিতে থাকা উচিত: শুকনো খাবার (বিস্কুট, মুড়ি), মাথাপিছু ৩-৪ লিটার পানীয় জল, পাওয়ার ব্যাংক, চার্জ দেওয়া টর্চলাইট, ফার্স্ট-এইড ওষুধ এবং জরুরি ফাইলের জন্য ওয়াটারপ্রুফ ব্যাগ।",
                evacuate: "যদি ঘরে জল ঢুকতে শুরু করে, তবে শর্ট সার্কিট এড়াতে মূল বিদ্যুৎ সংযোগ বন্ধ করুন। পরিবারের সদস্যদের নিয়ে অবিলম্বে বাড়ির উপরের তলায় চলে যান বা সেফ-রুট ম্যাপ দেখে শেল্টার E-তে যান।",
                weather: `বর্তমান পূর্বাভাসে ${weatherDescriptions[weather]} দেখাচ্ছে। সক্রিয় সতর্কতার স্তর হল ${weather === 'light' ? 'স্বাভাবিক' : (weather === 'heavy' ? 'কমলা সতর্কতা' : 'লাল সতর্কতা')}। নিচু এলাকাগুলি এড়িয়ে চলুন।`,
                generic: "জিজ্ঞাসা করার জন্য ধন্যবাদ। প্রবল বৃষ্টির সময় ঘরের ভেতরে থাকুন, আমাদের সেফ-রুট ম্যাপ দেখে রাস্তায় জল জমার পরিস্থিতি চেক করুন এবং হেল্পলাইন নম্বর সাথে রাখুন।"
            },
            ta: {
                kit: "உங்கள் பருவமழை அவசர உதவி பெட்டியில் இருக்க வேண்டியவை: உலர்ந்த உணவு (பிஸ்கட்), ஒருவருக்கு 3-4 லிட்டர் குடிநீர், பவர்பேங்க், சார்ஜ் செய்யப்பட்ட டார்ச்லைட், முதலுதவி மருந்துகள் மற்றும் ஆவணங்களை வைக்க நீர்ப்புகா பைகள்.",
                evacuate: "வீட்டிற்குள் தண்ணீர் புகுந்தால், மின் இணைப்பை உடனடியாக துண்டிக்கவும். குடும்பத்தினரை மேல் தளத்திற்கு அழைத்துச் செல்லவும் அல்லது எங்கள் பாதுகாப்பான வழி வரைபடத்தைப் பயன்படுத்தி தங்குமிடம் E-க்கு செல்லவும்.",
                weather: `தற்போதைய வானிலை ${weatherDescriptions[weather]} ஆகும். தற்போதைய அவசர எச்சரிக்கை நிலை ${weather === 'light' ? 'இயல்பு' : (weather === 'heavy' ? 'ஆரஞ்சு எச்சரிக்கை' : 'சிவப்பு எச்சரிக்கை')} ஆகும். தாழ்வான பகுதிகளுக்கு செல்வதை தவிர்க்கவும்.`,
                generic: "கேட்டதற்கு நன்றி. கனமழையின் போது வீட்டிற்குள்ளேயே இருங்கள், சாலையின் நீர் தேங்கும் எச்சரிக்கைகளுக்கு எங்களது வரைபடத்தை சரிபார்த்து அவசர எண்களை தயார் நிலையில் வைக்கவும்."
            }
        };

        const dict = responses[lang] || responses.en;
        if (q.includes('kit') || q.includes('supply') || q.includes('check') || q.includes('सामग्री') || q.includes('साहित्य')) return dict.kit;
        if (q.includes('evacuate') || q.includes('flood') || q.includes('shelter') || q.includes('पानी') || q.includes('பாணி')) return dict.evacuate;
        if (q.includes('weather') || q.includes('rain') || q.includes('alert') || q.includes('मौसम') || q.includes('மழை')) return dict.weather;
        return dict.generic;
    };

    const speakAloud = (text, lang) => {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        
        // Strip markdown formatting symbols (*, #, _) from spoken response
        const cleanText = text.replace(/[\*\#_]/g, '');
        
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const localeMap = {
            en: 'en-US',
            hi: 'hi-IN',
            mr: 'mr-IN',
            bn: 'bn-IN',
            ta: 'ta-IN'
        };
        const targetLocale = localeMap[lang] || 'en-US';
        const voices = window.speechSynthesis.getVoices();
        const voice = voices.find(v => v.lang.startsWith(targetLocale));
        
        if (voice) utterance.voice = voice;
        utterance.lang = targetLocale;
        window.speechSynthesis.speak(utterance);
    };

    return (
        <>
            <div 
                id="chatbot-trigger" 
                className={isOpen ? 'active' : ''} 
                onClick={() => setIsOpen(!isOpen)}
                tabindex="0" 
                role="button" 
                aria-label="Toggle JalSathi emergency AI assistant chatbot drawer"
            >
                <i className="ri-question-answer-line" id="chat-icon" aria-hidden="true"></i>
            </div>

            <div 
                className={`chatbot-container glass-card ${isOpen ? 'active' : ''}`}
                aria-label="JalSathi AI Voice Assistant Chat Drawer"
            >
                <div className="chat-header">
                    <div className="chat-title-group">
                        <div className="chat-status" aria-hidden="true"></div>
                        <div>
                            <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>JalSathi Assistant</h4>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                {isListening ? 'Listening to voice query...' : 'Voice-Active Multilingual AI'}
                            </span>
                        </div>
                    </div>
                    <i className="ri-close-line modal-close" onClick={() => setIsOpen(false)} role="button" aria-label="Close Chat Window"></i>
                </div>

                {!settings.apiKey && (
                    <div className="api-warning-banner" style={{ margin: '8px 0', borderRadius: '8px', padding: '6px 12px', fontSize: '11.5px' }}>
                        <i className="ri-information-line" aria-hidden="true"></i>
                        <span>Local smart assistant active. Enter your Gemini Key in settings to connect live GenAI conversation.</span>
                    </div>
                )}

                <div ref={messageListRef} className="chat-body" aria-live="polite">
                    {messages.map((m, idx) => (
                        <div key={idx} className={`chat-bubble ${m.sender}`}>
                            {m.text.split('\n').map((line, lIdx) => (
                                <React.Fragment key={lIdx}>
                                    {line}
                                    <br />
                                </React.Fragment>
                            ))}
                        </div>
                    ))}
                    {typing && (
                        <div className="chat-bubble bot typing-indicator">
                            <div className="typing-dot"></div>
                            <div className="typing-dot"></div>
                            <div className="typing-dot"></div>
                        </div>
                    )}
                </div>

                <div className="chat-input-area">
                    <button 
                        className={`btn-chat-action btn-voice ${isListening ? 'listening' : ''}`}
                        onClick={toggleVoice}
                        title="Start Voice Dictation"
                        aria-label="Trigger speech recognition dictation"
                    >
                        <i className="ri-mic-line" aria-hidden="true"></i>
                    </button>
                    <input 
                        type="text" 
                        className="chat-input"
                        placeholder="Ask in Hindi, English, etc..."
                        value={inputVal}
                        onChange={(e) => setInputVal(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        aria-label="Type message here"
                    />
                    <button className="btn-chat-action btn-send" onClick={handleSend} aria-label="Send message button">
                        <i className="ri-send-plane-2-line" aria-hidden="true"></i>
                    </button>
                </div>
            </div>
        </>
    );
}
