import express from "express";
import { register, login, logout, updateProfile } from "../controllers/auth.controller.js";
import { chekAuth, protectRoute } from "../middleware/auth.middleware.js";
const router = express.Router();


router.post("/register", register);
router.post("/login", login); 
router.post("/logout", logout)
router.patch('/updateprofile', protectRoute, updateProfile);
router.get('/checkauth', protectRoute, chekAuth);

export default router;