const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const coursesController = require('../controllers/coursesController');


router.get('/', coursesController.getCourses);
router.post('/', verifyToken, coursesController.createCourse);
router.put('/:id', verifyToken, coursesController.updateCourse);
router.delete('/:id', verifyToken, coursesController.deleteCourse);

module.exports = router;
