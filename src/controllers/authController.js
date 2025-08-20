const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/Users'); 
const { transporter, from } = require('../config/mailer'); 

const register = async (req, res) => {
  try {
    const { fullname, username, password, email } = req.body;

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = uuidv4();

    await User.create({
      fullname,
      username,
      password: hashedPassword,
      email,
      verification_token: verificationToken,
    });

    const verificationUrl = `${req.protocol}://${req.get('host')}/api/auth/verify-email?token=${verificationToken}`;

    await transporter.sendMail({
      from,
      to: email,
      subject: 'Verify Your Email for EduCourse App',
      html: `
        <h1>Welcome to EduCourse App!</h1>
        <p>Please verify your email by clicking the link below:</p>
        <a href="${verificationUrl}">Verify Email</a>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email for verification.',
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Registration failed', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.is_verified !== 'verified')  {
      return res.status(401).json({ success: false, message: 'Please verify your email first' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect email or password' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '3h' }
    );

    const userData = {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      username: user.username,
      profilePicture: user.profile_picture ? `/uploads/${user.profile_picture}` : null,
    };

    res.json({ success: true, token, message: 'login success', user: userData });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed', error: error.message });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    const user = await User.findByVerificationToken(token);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid verification token' });
    }

    await User.markAsVerified(user.id);

    res.json({ success: true, message: 'Email successfully verified' });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ success: false, message: 'Email verification failed', error: error.message });
  }
};

module.exports = { 
    register, 
    login, 
    verifyEmail 
};
