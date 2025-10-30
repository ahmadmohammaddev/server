import express from "express";
import "dotenv/config";
import router from "./router";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Use the router for handling routes
app.use(router);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
