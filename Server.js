const express = require('express');
const path = require('path');
const session = require('express-session');
const connectDB = require('./config/db');
const Note = require('./models/Note');
const User = require('./models/User');
const { v4: uuidv4 } = require('uuid');

const app = express();

// Body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session
app.use(session({
    secret: 'secretKey',
    resave: false,
    saveUninitialized: true
}));

// Connect Database
connectDB();

// Views engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// --- Routes ---

// Signup page
app.get('/', (req, res) => {
    res.render('index'); // Signup form
});

// Create new user (signup)
app.post('/home', async (req, res) => {
    const { email, username, password } = req.body;

    try {
        // Check if email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            // Show error on signup page
            return res.render('index', { error: 'This email is already registered' });
        }

        const newUser = new User({
            userId: uuidv4(),
            email,
            username,
            password
        });

        await newUser.save();
        console.log("User saved with ID:", newUser.userId);

        res.redirect('/home');
    } catch (err) {
        console.log(err);
        res.render('index', { error: 'Something went wrong' });
    }
});

// Home page
app.get('/home', ensureLoggedIn, async (req, res) => {
    try {
        // Find user by session userId
        const user = await User.findOne({ userId: req.session.userId });

        if (!user) {
            // If user not found (should not happen), redirect to login
            return res.redirect('/login');
        }

        res.render('home', { user });
    } catch (err) {
        console.log(err);
        res.redirect('/login');
    }
});

// Login page
app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// Login action
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) return res.render('login', { error: 'User not found' });
        if (user.password !== password) return res.render('login', { error: 'Incorrect password' });

        req.session.userId = user.userId;
        res.redirect('/home');
    } catch (err) {
        console.log(err);
        res.render('login', { error: 'Something went wrong' });
    }
});

// Notes API
app.get('/notes', async (req, res) => {
    try {
        const latestUser = await User.findOne().sort({ createdAt: -1 });
        const notes = await Note.find({ userId: latestUser.userId });
        res.json(notes);
    } catch (err) {
        console.log(err);
        res.json([]);
    }
});

// Add note
app.post('/add-note', async (req, res) => {
    const { title, content } = req.body;

    try {
        const latestUser = await User.findOne().sort({ createdAt: -1 });
        const newNote = new Note({ title, content, userId: latestUser.userId });
        await newNote.save();
        res.json({ success: true });
    } catch (err) {
        console.log(err);
        res.json({ success: false });
    }
});

// Delete note
app.delete('/delete-note/:id', async (req, res) => {
    try {
        const noteId = req.params.id;
        await Note.findByIdAndDelete(noteId);
        res.json({ success: true });
    } catch (err) {
        console.log(err);
        res.json({ success: false });
    }
});
app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.log(err);
            return res.send('Error logging out');
        }
        res.redirect('/login'); // redirect to login page after logout
    });
});

function ensureLoggedIn(req, res, next) {
  if (req.session.userId) {
    // user is logged in
    next();
  } else {
    // redirect to login if not logged in
    res.redirect('/login');
  }
}

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));