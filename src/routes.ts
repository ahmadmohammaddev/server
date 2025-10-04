import { Router } from "express";
import type { Request, Response } from "express";
import { chatController } from "./controllers/chat.controller";

const router = Router();

// Root route
router.get("/", (req: Request, res: Response) => {
  res.send("Hello World");
});

// Chat API route
router.post("/api/chat", chatController.createChatHandler);

export default router;
