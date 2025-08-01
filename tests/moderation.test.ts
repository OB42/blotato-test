import request from "supertest";
import express from "express";
import { moderationRouter } from "../src/routes/moderation";

// Create Express app for testing
const app = express();
app.use(express.json());
app.use("/api", moderationRouter);

describe("Moderation API", () => {
  describe("POST /api/moderate", () => {
    it("should flag a post with inappropriate content", async () => {
      const flaggedPost = {
        id: "test-post-1",
        text: "This is some really inappropriate content with fucking terrible language and stupid shit that should be flagged by moderation damn assholes",
        images: ["https://placehold.co/600x400/png"],
        videoUrl: "https://samplelib.com/lib/preview/mp4/sample-5s.mp4",
      };

      const response = await request(app)
        .post("/api/moderate")
        .send(flaggedPost)
        .expect("Content-Type", /json/);
      expect(response.status).toBe(200);
      expect(response.body.flagged).toBe(true);
      expect(response.body.flagReason).toBeTruthy();
      expect(response.body).toHaveProperty("rawFlagData");
    });

    it("should not flag a post with appropriate content", async () => {
      const cleanPost = {
        id: "test-post-2",
        text: "This is a wonderful day to share some positive content about technology and innovation. Looking forward to connecting with the community!",
        images: ["https://placehold.co/600x400/png"],
        videoUrl: "https://samplelib.com/lib/preview/mp4/sample-5s.mp4",
      };

      const response = await request(app)
        .post("/api/moderate")
        .send(cleanPost)
        .expect("Content-Type", /json/);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("flagged");
      expect(response.body).toHaveProperty("flagReason");
      expect(response.body).toHaveProperty("rawFlagData");
      expect(response.body.flagged).toBe(false);
    });

    it("should return 400 for missing required fields", async () => {
      const invalidPost = {
        text: "Missing id and images fields",
      };

      const response = await request(app)
        .post("/api/moderate")
        .send(invalidPost)
        .expect(400)
        .expect("Content-Type", /json/);
      expect(response.body).toHaveProperty("error");
      expect(response.body).toHaveProperty("missingFields");
      expect(response.body.missingFields).toContain("id");
      expect(response.body.missingFields).toContain("images");
    });

    it("should handle posts without video URL", async () => {
      const postWithoutVideo = {
        id: "test-post-3",
        text: "This post has no video content, just text and images.",
        images: ["https://placehold.co/600x400/png"],
      };

      const response = await request(app)
        .post("/api/moderate")
        .send(postWithoutVideo)
        .expect("Content-Type", /json/);

      expect(response.status).toBe(200);

      expect(response.body).toHaveProperty("flagged");
      expect(response.body).toHaveProperty("rawFlagData");
      expect(response.body.rawFlagData.audio).toBeNull();
      expect(response.body.rawFlagData.videoFrames).toBeNull();
    });
  });
});
