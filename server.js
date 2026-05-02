const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'reports.json');

// Temporary in-memory storage for messages
let messages = [];

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

app.use(bodyParser.json());
app.use(express.static('public'));

// Helper: Read/Write Reports
const getReports = () => {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE);
    return JSON.parse(data);
};

const saveReport = (report) => {
    const reports = getReports();
    reports.push({ id: Date.now(), ...report });
    fs.writeFileSync(DATA_FILE, JSON.stringify(reports, null, 2));
};

// AI Logic (Simple Keyword-Based)
function analyzeIncident(description) {
    const desc = description.toLowerCase();

    // Crime Classification
    let classification = "Normal Crime";
    if (desc.includes("attack") || desc.includes("murder")) {
        classification = "Restricted Crime";
    } else if (desc.includes("fear") || desc.includes("stress")) {
        classification = "Psycho Crime";
    }

    // Sentiment Analysis
    let sentiment = "Positive";
    if (desc.includes("help") || desc.includes("afraid")) {
        sentiment = "Negative";
    }

    return { classification, sentiment };
}

// Routes
app.post('/api/login', (req, res) => {
    const { role, username, password } = req.body;

    const credentials = {
        victim: { user: 'user', pass: 'user123' },
        admin: { user: 'admin', pass: 'admin123' }
    };

    if (credentials[role] && credentials[role].user === username && credentials[role].pass === password) {
        res.json({ success: true });
    } else {
        res.json({ success: false, message: 'Invalid credentials' });
    }
});

app.post('/api/submit-report', upload.single('image'), (req, res) => {
    const { name, location, time, description, lat, lng } = req.body;

    const analysis = analyzeIncident(description);
    const newReport = {
        name,
        location,
        time,
        description,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
        ...analysis,
        timestamp: new Date()
    };

    saveReport(newReport);
    res.json({ success: true, analysis });
});

app.get('/api/reports', (req, res) => {
    // In a real app, we'd check session/auth here
    res.json(getReports());
});

// Messaging Routes
app.post('/api/send-message', (req, res) => {
    const { sender, text, victimName } = req.body;
    const newMessage = {
        sender,
        text,
        victimName: victimName || 'System',
        timestamp: new Date()
    };
    messages.push(newMessage);
    res.json({ success: true, message: newMessage });
});

app.get('/api/messages', (req, res) => {
    res.json(messages);
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    // Create necessary directories
    if (!fs.existsSync(path.join(__dirname, 'data'))) fs.mkdirSync(path.join(__dirname, 'data'));
    if (!fs.existsSync(path.join(__dirname, 'public', 'uploads'))) fs.mkdirSync(path.join(__dirname, 'public', 'uploads'), { recursive: true });
});
