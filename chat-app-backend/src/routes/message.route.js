import exprees from "express";

import { protectRoute } from "../middleware/auth.middleware.js";
import { getMessagesBetweenUsers, getUserForSideBar, sendMessage } from "../controllers/message.controller.js";
const router = exprees.Router();    


router.get("/user/inbox", protectRoute, getUserForSideBar);
router.get('/user/messages/:id', protectRoute, getMessagesBetweenUsers);
router.post('/send/message/:id', protectRoute, sendMessage);

export default router;