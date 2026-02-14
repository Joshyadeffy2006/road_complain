const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;
const SECRET_KEY = 'road_damage_secret';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// In-memory "Database"
let users = [];
let complaints = [];

// Priority Formula
const calculatePriority = (complaint) => {
  const countEffect = (complaint.similarCount || 1) * 0.4;
  const severityEffect = (complaint.severity || 1) * 0.4;
  const importanceEffect = (complaint.roadImportance || 1) * 0.2;
  return (countEffect + severityEffect + importanceEffect).toFixed(2);
};

// Auth Routes
app.post('/api/register', (req, res) => {
  const { email, password, role } = req.body;
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'User already exists' });
  }
  const newUser = { id: users.length + 1, email, password, role: role || 'user' };
  users.push(newUser);
  res.status(201).json({ message: 'User registered successfully' });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET_KEY);
  res.json({ token, user: { email: user.email, role: user.role } });
});

// Complaint Routes
app.post('/api/complaints', upload.single('photo'), (req, res) => {
  const { description, lat, lng, severity, roadImportance } = req.body;

  // Find similar complaints in the same location (approx)
  const similar = complaints.filter(c =>
    Math.abs(c.lat - lat) < 0.001 && Math.abs(c.lng - lng) < 0.001
  );

  const newComplaint = {
    id: complaints.length + 1,
    description,
    lat: parseFloat(lat),
    lng: parseFloat(lng),
    severity: parseInt(severity) || 1,
    roadImportance: parseInt(roadImportance) || 1,
    photo: req.file ? `/uploads/${req.file.filename}` : null,
    status: 'Pending',
    createdAt: new Date(),
    similarCount: similar.length + 1
  };

  newComplaint.priorityScore = calculatePriority(newComplaint);
  complaints.push(newComplaint);

  // Update similar complaints count
  similar.forEach(c => {
    c.similarCount = newComplaint.similarCount;
    c.priorityScore = calculatePriority(c);
  });

  res.status(201).json(newComplaint);
});

app.get('/api/complaints', (req, res) => {
  res.json(complaints.sort((a, b) => b.priorityScore - a.priorityScore));
});

app.patch('/api/complaints/:id', (req, res) => {
  const { id } = req.params;
  const { status, roadImportance, severity } = req.body;
  const complaint = complaints.find(c => c.id === parseInt(id));

  if (complaint) {
    if (status) complaint.status = status;
    if (roadImportance !== undefined) complaint.roadImportance = parseInt(roadImportance);
    if (severity !== undefined) complaint.severity = parseInt(severity);

    complaint.priorityScore = calculatePriority(complaint);
    res.json(complaint);
  } else {
    res.status(404).json({ message: 'Complaint not found' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
