const fs = require('fs');
const path = require('path');

const files = [
    'src/components/Chatbot.jsx',
    'src/components/Dashboard.jsx',
    'src/components/Planner.jsx',
    'src/components/PostModal.jsx',
    'src/components/SafeRouteMap.jsx',
    'src/components/SettingsModal.jsx',
    'src/components/SosModal.jsx'
];

files.forEach(file => {
    const filePath = path.join(__dirname, '..', file);
    if (!fs.existsSync(filePath)) {
        console.log(`File not found: ${file}`);
        return;
    }

    let content = fs.readFileSync(filePath, 'utf8');

    // Perform regex replacements for invalid React JSX properties
    content = content.replace(/\btabindex=/g, 'tabIndex=');
    content = content.replace(/\bfor=/g, 'htmlFor=');
    content = content.replace(/\breadonly=/g, 'readOnly=');
    content = content.replace(/\btext-anchor=/g, 'textAnchor=');

    // Also remove unused React import if needed or let eslint rule cover it
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed JSX properties in: ${file}`);
});
