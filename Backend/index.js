const cors = require('cors')
const express = require('express')
const env = require('dotenv').config()
const app = express()
app.use(cors());
app.use(express.json())
const bookRoute = require('./Routes/BookRoute')
const userRoute = require('./Routes/UserRoute')
const mongoose = require('mongoose');
const PORT = process.env.PORT || 3001
const MONGO_URI = process.env.MONGO_URI

try {
    mongoose.connect(MONGO_URI)
    console.log('Connected to MongoDB')
    
} catch (error) {
    console.error('Error connecting to MongoDB:')
}

app.use("/book", bookRoute);
app.use("/user", userRoute);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
