const Course = require('../models/Courses');

const getCourses = async (req, res) => {
  try {
    const result = await Course.getAll(req.query);
    res.json({ data: result.data, pagination: result.pagination, success: true });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Server error while fetching courses', error: error.message, success: false });
  }
};

const createCourse = async (req, res) => {
  try {
    const { title, description, topic, rating } = req.body;
    if (!title || !description || !topic) {
      return res.status(400).json({ success: false, message: 'title, description, and topic are required' });
    }
    const courseId = await Course.create({ title, description, topic, rating: rating ?? null });
    res.status(201).json({ success: true, message: 'Course created successfully', courseId });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ success: false, message: 'Failed to create course', error: error.message });
  }
};

const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, topic, rating } = req.body;
    const updated = await Course.update(id, { title, description, topic, rating });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, message: 'Course updated successfully' });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ success: false, message: 'Failed to update course', error: error.message });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Course.delete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete course', error: error.message });
  }
};

module.exports = { 
    getCourses, 
    createCourse, 
    updateCourse, 
    deleteCourse 
};
