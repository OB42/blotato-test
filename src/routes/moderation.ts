import express from "express";
import { ModerationController } from "../controllers/moderation.controller";

export const moderationRouter = express.Router();
const moderationController = new ModerationController();

moderationRouter.post("/moderate", (req, res) => {
  moderationController.moderate(req, res);
});
