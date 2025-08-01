import { Request, Response } from "express";
import { ModerationService } from "../moderation/moderation.service";
import {
  SocialMediaPostToModerate,
  ModerationResult,
} from "../types/moderation";
import dotenv from "dotenv";
dotenv.config();
export class ModerationController {
  private moderationService: ModerationService;

  constructor() {
    this.moderationService = new ModerationService();
  }

  async moderate(req: Request, res: Response): Promise<void> {
    try {
      const post: SocialMediaPostToModerate = req.body;
      if (!post) {
        res.status(400).json({
          error: "Request body is required",
          message: "Please provide a post to moderate",
        });
        return;
      }

      const missingFields: string[] = [];
      if (!post.id) missingFields.push("id");
      if (!post.text) missingFields.push("text");
      if (!Array.isArray(post.images)) missingFields.push("images");
      if (post.videoUrl && typeof post.videoUrl !== "string")
        missingFields.push("videoUrl");
      if (missingFields.length > 0) {
        res.status(400).json({
          error: "Missing required fields",
          missingFields,
          message: `The following fields are required: ${missingFields.join(
            ", "
          )}`,
        });
        return;
      }

      const moderationResult: ModerationResult =
        await this.moderationService.moderate(post);
      res.status(200).json(moderationResult);
    } catch (error) {
      console.error("Error moderating post:", error);

      res.status(500).json({
        error: "Internal server error",
        message: "An unexpected error occurred while moderating the post",
      });
    }
  }
}
