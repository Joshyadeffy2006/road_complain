const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const User = require('./models/User');
const Complaint = require('./models/Complaint');

const app = express();
const PORT = 5000;
const SECRET_KEY = 'road_damage_secret';
const MONGODB_URI = 'mongodb://localhost:27017/road_damage_db';

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true
}));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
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

// Middleware to authenticate user
const authenticateUser = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, SECRET_KEY);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Priority Formula
const calculatePriority = (complaint) => {
  const countEffect = (complaint.similarCount || 1) * 0.4;
  const severityEffect = (complaint.severity || 1) * 0.4;
  const importanceEffect = (complaint.roadImportance || 1) * 0.2;
  return (countEffect + severityEffect + importanceEffect).toFixed(2);
};

// Auth Routes
app.post('/api/register', async (req, res) => {
  try {
    console.log('\n=== REGISTER REQUEST ===');
    console.log('Body:', req.body);
    const { email, password, role } = req.body;

    if (!email || !password) {
      console.log('Missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Check if user already exists
    console.log('Checking if user exists:', email);
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.log('User already exists');
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    console.log('Creating new user');
    const newUser = new User({ 
      email: email.toLowerCase(), 
      password, 
      role: role || 'user' 
    });
    
    console.log('Saving user to database');
    await newUser.save();
    console.log('✓ User saved successfully:', email);

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('\n❌ REGISTRATION ERROR:');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    console.log('\n=== LOGIN REQUEST ===');
    console.log('Body:', req.body);
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('Missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user by email
    console.log('Finding user:', email);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log('User not found');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    console.log('Comparing passwords');
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      console.log('Invalid password');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    console.log('Generating token');
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      SECRET_KEY
    );

    console.log('✓ Login successful for:', email);
    res.json({
      token,
      user: { _id: user._id, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error('\n❌ LOGIN ERROR:');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Complaint Routes
app.post('/api/complaints', authenticateUser, upload.single('photo'), async (req, res) => {
  try {
    const { description, lat, lng, severity, roadImportance } = req.body;

    // Find similar complaints in the same location (approx)
    const similar = await Complaint.find({
      lat: { $gte: parseFloat(lat) - 0.001, $lte: parseFloat(lat) + 0.001 },
      lng: { $gte: parseFloat(lng) - 0.001, $lte: parseFloat(lng) + 0.001 }
    });

    const newComplaint = new Complaint({
      description,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      severity: parseInt(severity) || 1,
      roadImportance: parseInt(roadImportance) || 1,
      photo: req.file ? `/uploads/${req.file.filename}` : null,
      status: 'Pending',
      similarCount: similar.length + 1,
      user: req.user._id
    });

    newComplaint.priorityScore = calculatePriority(newComplaint);
    await newComplaint.save();

    // Update similar complaints count
    if (similar.length > 0) {
      await Complaint.updateMany(
        {
          lat: { $gte: parseFloat(lat) - 0.001, $lte: parseFloat(lat) + 0.001 },
          lng: { $gte: parseFloat(lng) - 0.001, $lte: parseFloat(lng) + 0.001 }
        },
        {
          $set: { similarCount: similar.length + 1 },
          $inc: { priorityScore: 0 } // This will trigger recalculation
        }
      );

      // Recalculate priority for similar complaints
      const updatedSimilar = await Complaint.find({
        lat: { $gte: parseFloat(lat) - 0.001, $lte: parseFloat(lat) + 0.001 },
        lng: { $gte: parseFloat(lng) - 0.001, $lte: parseFloat(lng) + 0.001 }
      });

      for (const complaint of updatedSimilar) {
        complaint.priorityScore = calculatePriority(complaint);
        await complaint.save();
      }
    }

    res.status(201).json(newComplaint);
  } catch (error) {
    console.error('Complaint creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('user', 'email')
      .sort({ priorityScore: -1 });
    res.json(complaints);
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/complaints/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, roadImportance, severity } = req.body;

    console.log('=== UPDATE COMPLAINT ===');
    console.log('Complaint ID:', id);
    console.log('Updates received:', { status, roadImportance, severity });

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      console.log('❌ Complaint not found:', id);
      return res.status(404).json({ message: 'Complaint not found' });
    }

    console.log('Before update:', { status: complaint.status, severity: complaint.severity, roadImportance: complaint.roadImportance });

    // Normalize status values to backend enum
    if (status !== undefined && status !== null) {
      const normalizedStatus = status === 'Solved' ? 'Resolved' : status;
      complaint.status = normalizedStatus;
      console.log('Updated status to:', normalizedStatus);
    }

    if (roadImportance !== undefined && roadImportance !== null) {
      const num = parseInt(roadImportance);
      if (isNaN(num) || num < 1 || num > 5) {
        return res.status(400).json({ message: 'Road Importance must be between 1 and 5' });
      }
      complaint.roadImportance = num;
      console.log('Updated roadImportance to:', num);
    }

    if (severity !== undefined && severity !== null) {
      const num = parseInt(severity);
      if (isNaN(num) || num < 1 || num > 5) {
        return res.status(400).json({ message: 'Severity must be between 1 and 5' });
      }
      complaint.severity = num;
      console.log('Updated severity to:', num);
    }

    complaint.priorityScore = calculatePriority(complaint);
    console.log('Calculated priority score:', complaint.priorityScore);
    
    await complaint.save();
    console.log('✓ Complaint saved successfully');

    res.json(complaint);
  } catch (error) {
    console.error('❌ Update complaint error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
