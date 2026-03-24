const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  console.log('Register request hit:', req.body);
  try {
    const { role, password, email, fullName: bodyFullName, companyName: bodyCompanyName } = req.body;
    const normalizedRole = role || 'student';

    const allowedRoles = ['student', 'admin', 'company'];
    if (!allowedRoles.includes(normalizedRole)) {
      return res.status(400).json({ success: false, message: 'Invalid role value' });
    }

    const nameToVerify = normalizedRole === 'company' ? bodyCompanyName : bodyFullName;

    if (!email || !password || !nameToVerify) {
      return res.status(400).json({ success: false, message: 'Name, Email and Password are required' });
    }

    let fullName = '';
    
    const trimValue = (val) => (val && typeof val === 'string' ? val.trim() : '');
    const isSymbolsOnly = (val) => /^[^a-zA-Z0-9]+$/.test(val);
    const hasAlphabetic = (val) => /[a-zA-Z]/.test(val);
    const isValidPhone = (val) => {
      const p = trimValue(val);
      if (!/^\d{10}$/.test(p)) return false;
      if (/^(\d)\1{9}$/.test(p)) return false;
      return true;
    };

    if (normalizedRole === 'student') {
      const { fullName: name, enrollmentNumber, phone, department, yearOrSemester, cgpa, backlogs, skills } = req.body;
      fullName = trimValue(name);
      if (!fullName) return res.status(400).json({ success: false, message: 'Full Name is required' });
      if (isSymbolsOnly(fullName) || !hasAlphabetic(fullName)) return res.status(400).json({ success: false, message: 'Full Name must contain alphabetic characters and cannot be only symbols' });
      
      const enr = trimValue(enrollmentNumber);
      if (!enr || !enr.startsWith('ENR-')) return res.status(400).json({ success: false, message: 'Enrollment Number must start with ENR-' });
      
      if (!isValidPhone(phone)) return res.status(400).json({ success: false, message: 'Provide a valid 10-digit phone number' });
      
      if (!trimValue(department)) return res.status(400).json({ success: false, message: 'Department is required' });
      if (!trimValue(yearOrSemester)) return res.status(400).json({ success: false, message: 'Year/Semester is required' });
      if (!trimValue(skills)) return res.status(400).json({ success: false, message: 'Skills are required' });
      
      const parsedCgpa = parseFloat(cgpa);
      if (isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) return res.status(400).json({ success: false, message: 'CGPA must be a number between 0 and 10' });
      
      const parsedBacklogs = parseInt(backlogs, 10);
      if (isNaN(parsedBacklogs) || parsedBacklogs < 0) return res.status(400).json({ success: false, message: 'Backlogs must be a non-negative number' });
      
    } else if (normalizedRole === 'company') {
      const { companyName, hrName, phone, location } = req.body;
      fullName = trimValue(companyName);
      if (!fullName) return res.status(400).json({ success: false, message: 'Company Name is required' });
      if (isSymbolsOnly(fullName)) return res.status(400).json({ success: false, message: 'Company Name cannot be only symbols' });
      
      const hr = trimValue(hrName);
      if (!hr || !hasAlphabetic(hr)) return res.status(400).json({ success: false, message: 'HR Name must contain alphabetic characters' });
      
      if (!isValidPhone(phone)) return res.status(400).json({ success: false, message: 'Provide a valid 10-digit phone number' });
      if (!trimValue(location)) return res.status(400).json({ success: false, message: 'Location is required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }
    
    if (normalizedRole === 'student') {
      const existingStudent = await Student.findOne({ enrollmentNumber: trimValue(req.body.enrollmentNumber) });
      if (existingStudent) {
         return res.status(409).json({ success: false, message: 'Enrollment Number already exists' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: fullName || 'Admin',
      email: email.toLowerCase(),
      password: hashedPassword,
      role: normalizedRole,
    });

    if (normalizedRole === 'student') {
      await Student.create({
        userId: user._id,
        enrollmentNumber: trimValue(req.body.enrollmentNumber),
        department: trimValue(req.body.department),
        yearOrSemester: trimValue(req.body.yearOrSemester),
        phone: trimValue(req.body.phone),
        cgpa: parseFloat(req.body.cgpa),
        backlogs: parseInt(req.body.backlogs, 10),
        skills: trimValue(req.body.skills || ''),
        resumeUrl: '',
      });
    }

    if (normalizedRole === 'company') {
      await Company.create({
        name: fullName,
        hrName: trimValue(req.body.hrName),
        email: email.toLowerCase(),
        phone: trimValue(req.body.phone),
        location: trimValue(req.body.location),
        userId: user._id,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
    });
  } catch (error) {
    console.error('--- REGISTRATION ERROR ---');
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is inactive' });
    }

    const tokenPayload = {
      id: user._id,
      role: user.role,
      email: user.email,
      name: user.name,
    };
    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
        },
      },
    });
  } catch (error) {
    console.error('--- LOGIN ERROR ---');
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

// GET /api/auth/me (Equivalent logic)
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }
    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      }
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token is not valid' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    // As per requirement, admin can't use this
    if (user.role === 'admin') {
       return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    console.log(`\n--- PASSWORD RESET OTP ---`);
    console.log(`Email: ${email}`);
    console.log(`OTP: ${otp}`);
    console.log(`---------------------------\n`);

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully (Check console)',
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ success: false, message: 'Email and OTP are required' });

    const user = await User.findOne({
      email: email.toLowerCase(),
      resetPasswordOTP: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });

    return res.status(200).json({ success: true, message: 'OTP verified successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
      resetPasswordOTP: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordOTP = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
