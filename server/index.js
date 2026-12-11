import express from 'express'
import router from './Router/Auth_router.js'
import Connectdb from './Connection/db.js'
import adminRouter from "./Router/admin_router.js";
import donationRouter from "./Router/donation_routes.js";
import notificationRouter from "./Router/notification_routes.js";
import cors from "cors";
import userProfileRoutes from './Router/userProfileRoutes.js';
import statsRoutes from './Router/stats_route.js';
import contactRoutes from "./Router/Contact_routes.js";
import analyticsRoutes from './Router/analyticsRoutes.js'; // Add this line
import ngoAnalyticsRoutes from './Router/ngoAnalyticsRoutes.js';
import chatRoutes from "./Router/chat_routes.js";







const app = express()

// middleware
app.use(express.json())
app.use(cors());


// routes

app.use("/api/auth",router)

//adminRoutes
app.use("/api/admin", adminRouter);

// DONATION ROUTE
app.use("/api/donations", donationRouter);


// Notification routes
app.use("/api/notifications", notificationRouter);

// user profile
app.use('/api/profile', userProfileRoutes);


app.use("/api/stats", statsRoutes);

app.use("/api/contact", contactRoutes);

app.use('/api/analytics', analyticsRoutes); // Add this line

app.use('/api/analytics/ngo', ngoAnalyticsRoutes); 


app.use("/api/chat", chatRoutes);











Connectdb()
    .then(() => {
        app.listen(3000, () => {
            console.log("Server is running on port 3000");
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error);
    });