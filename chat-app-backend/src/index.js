import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import {app,server} from './lib/socket.js';
import path from "path";
dotenv.config();


import { connectDB } from "./lib/db.js";
import bodyParser from "body-parser";


const PORT = process.env.PORT || 3000;
const __dirname = path.resolve();

app.use(bodyParser.json({ limit: "200mb" }));
app.use(bodyParser.urlencoded({ limit: "200mb", extended: true }));

app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
}));

app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/message", messageRoutes);

if(process.env.NODE_ENV ==="production"){
    app.use(express.static(path.join(__dirname, '../chat-application-frontend/dist')))

    app.get("/:path*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../chat-application-frontend/dist/index.html"));
  });
}



server.listen(PORT, () => {
    console.log('Server is running on port ' + PORT);
    connectDB();
});