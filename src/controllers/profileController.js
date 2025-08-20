const User = require('../models/Users');
const path = require('path');
const fs = require('fs');

const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found', success: false });
    }

    res.json({
      user: {
        id: user.id,
        fullname: user.fullname,
        username: user.username,
        email: user.email,
        profilePicture: user.profile_picture ? `/uploads/${user.profile_picture}` : null,
        isVerified: user.is_verified,
      },
      success: true,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error while fetching profile', error: error.message, success: false });
  }
};

const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded', success: false });
    }

    const userId = req.user.userId;
    const user = await User.findById(userId);

    if (user.profile_picture) {
      const oldImagePath = path.join(__dirname, '../uploads', user.profile_picture);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    await User.updateProfilePicture(userId, req.file.filename);
    const updatedUser = await User.findById(userId);

    res.json({
      message: 'Profile picture uploaded successfully',
      profilePicture: `/uploads/${req.file.filename}`,
      user: { id: updatedUser.id, fullname: updatedUser.fullname, email: updatedUser.email },
      success: true,
    });
  } catch (error) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({ message: 'Server error while uploading profile picture', error: error.message, success: false });
  }
};

const deleteProfilePicture = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    if (!user.profile_picture) {
      return res.status(400).json({ message: 'No profile picture to delete', success: false });
    }

    const imagePath = path.join(__dirname, '../uploads', user.profile_picture);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    await User.updateProfilePicture(userId, null);

    res.json({ message: 'Profile picture deleted successfully', success: true });
  } catch (error) {
    console.error('Delete profile picture error:', error);
    res.status(500).json({ message: 'Server error while deleting profile picture', error: error.message, success: false });
  }
};

module.exports = { 
    getProfile, 
    uploadProfilePicture, 
    deleteProfilePicture 
};
