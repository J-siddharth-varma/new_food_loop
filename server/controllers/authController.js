const User = require('../models/User');

exports.registerUser = async (req, res) => {
  try {
    const { username, email, password, role, phoneNumber, state, district } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // In a real app we'd hash the password here with bcrypt
    const newUser = new User({
      username,
      email,
      password, // Note: password should be hashed
      role,
      phoneNumber,
      state,
      district
    });

    await newUser.save();
    
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser._id,
        username: newUser.username,
        role: newUser.role,
        phoneNumber: newUser.phoneNumber,
        state: newUser.state,
        district: newUser.district
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Direct string comparison for demo. Real app should use bcrypt.compare
    if (user.password !== password) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    res.status(200).json({
      message: 'Login successful',
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        phoneNumber: user.phoneNumber,
        state: user.state,
        district: user.district
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
