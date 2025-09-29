import exprees from "express";

import { protectRoute } from "../middleware/auth.middleware.js";
import { getMessagesBetweenUsers, getUserForSideBar, sendMessage } from "../controllers/message.controller.js";
const router = exprees.Router();    


router.get("/users", protectRoute, getUserForSideBar);
router.get('/user/chat/:id', protectRoute, getMessagesBetweenUsers);
router.post('/send/:id', protectRoute, sendMessage);

export default router;