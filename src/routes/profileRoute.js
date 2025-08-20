const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const upload = require('../services/profileUpload');
const profileController = require('../controllers/profileController');

router.get('/', verifyToken, profileController.getProfile);
router.post('/upload', verifyToken, upload.single('profilePicture'), profileController.uploadProfilePicture);
router.delete('/delete-picture', verifyToken, profileController.deleteProfilePicture);

module.exports = router;
