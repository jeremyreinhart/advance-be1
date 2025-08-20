const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


const authRoute = require('./src/routes/authRoute');
const courseRoute = require('./src/routes/courseRoute');
const profileRoute = require('./src/routes/profileRoute');

app.use('/api/auth', authRoute);
app.use('/api/courses', courseRoute);
app.use('/api/profile', profileRoute);


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
