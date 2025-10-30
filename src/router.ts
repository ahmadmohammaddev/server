import express from "express";
import { chatController } from "./chat.controller";

const router = express.Router();

// Define routes for the chat application
router.get("/", chatController.getHome);
router.post("/api/chat", chatController.postChat);

export default router;