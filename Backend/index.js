// 1. THIS MUST BE LINE 1 - Before ANY other imports
require('dotenv').config(); 

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// 2. Initialize App
const app = express();

// 3. Middleware
// Cleaned up CORS: Use one or the other. This covers your React app.
app.use(cors({ 
    origin: "http://localhost:8001", // Use 5173 for Vite or 3000 for CRA
    credentials: true 
}));
app.use(express.json());

// 4. Import Routes (MUST happen after dotenv.config())
const bookRoute = require('./Routes/BookRoute');
const userRoute = require('./Routes/UserRoute');
const paymentRoute = require("./Routes/PaymentRoutes");
const solverRoute = require("./Routes/Solver");
// 5. Database Connection
// mongoose.connect is asynchronous; use the promise version for better error handling
const MONGO_URI = process.env.MONGO_URI;
mongoose.connect(MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => {console.error('MongoDB Connection Error:', err)
    process.exit(1)}
  )
  
// 6. Define Routes
app.use("/book", bookRoute);
app.use("/user", userRoute);
app.use("/api/payment", paymentRoute); // It's better to keep this under /api/payment
app.use("/api/ai", solverRoute ); // Keep AI routes under /api/ai for clarity

// 7. Start Server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});