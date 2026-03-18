const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    title: String,
    content: String,
    userId: String // 👈 kis user ka note hai
}, { timestamps: true });

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;