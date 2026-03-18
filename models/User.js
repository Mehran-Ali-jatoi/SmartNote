const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid'); // npm install uuid

const userSchema = new mongoose.Schema({
        email: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        default: uuidv4,  // 👈 automatic unique ID
        unique: true
    }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

module.exports = User;