const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/mydb');
        console.log("DB connected");
    } catch (err) {
        console.log(err);
    }
};

module.exports = connectDB;