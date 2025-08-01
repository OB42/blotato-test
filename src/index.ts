import express from "express";

import { moderationRouter } from "./routes/moderation";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", moderationRouter);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`🛡️  Moderation API: http://localhost:${PORT}/api/moderate`);
});
