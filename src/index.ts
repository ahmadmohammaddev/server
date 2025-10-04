import express from "express";
import type { Request, Response } from "express";
import "dotenv/config";
import { chatController } from "./controllers/chat.controller";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World");
});

app.post("/api/chat", chatController.createChatHandler);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
