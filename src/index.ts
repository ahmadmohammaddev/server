import express from "express";
import "dotenv/config";
import { chatController } from "./chat.controller";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/", chatController.getHome);

app.post("/api/chat", chatController.postChat);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
