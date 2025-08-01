import OpenAI from "openai";
import {
  FlagOutput,
  ModerationResult,
  OpenAIModerationResponse,
  Option,
  SocialMediaPostToModerate,
} from "../types/moderation";
import { ModerationMultiModalInput } from "openai/resources/moderations";
import { VideoHandler } from "./videoHandler";

export class ModerationService {
  constructor(private readonly openai: OpenAI = new OpenAI()) {}

  async moderate(post: SocialMediaPostToModerate): Promise<ModerationResult> {
    const videoHandler = new VideoHandler();
    let transcribedAudio: Option<string> = null;
    let videoFrames: Option<string[]> = null;
    if (post.videoUrl) {
      const videoData = await videoHandler.extractVideoFramesAndAudio(
        post.videoUrl
      );
      videoFrames = videoData.frames;
      transcribedAudio = videoData.transcribedAudio;
    }
    const [textModeration, audioModeration, videoModeration, imagesModeration] =
      await Promise.all([
        this.callModerationAPI([{ type: "text", text: post.text }]),
        transcribedAudio
          ? this.callModerationAPI([{ type: "text", text: transcribedAudio }])
          : null,
        videoFrames
          ? Promise.all(
              videoFrames.map((frame) =>
                this.callModerationAPI([
                  { type: "image_url", image_url: { url: frame } },
                ])
              )
            )
          : null,
        post.images.length > 0
          ? Promise.all(
              post.images.map((image) =>
                this.callModerationAPI([
                  { type: "image_url", image_url: { url: image } },
                ])
              )
            )
          : null,
      ]);
    const flags = {
      text: this.getFlagReason([textModeration]),
      audio: this.getFlagReason(audioModeration ? [audioModeration] : []),
      videoFrames: this.getFlagReason(videoModeration || []),
      images: this.getFlagReason(imagesModeration || []),
    };

    return {
      rawFlagData: {
        text: textModeration,
        audio: audioModeration,
        videoFrames: videoModeration,
        images: imagesModeration,
      },
      ...this.generatePostFlagOutput(flags),
    };
  }

  async callModerationAPI(input: ModerationMultiModalInput[]): Promise<
    OpenAI.Moderations.ModerationCreateResponse & {
      _request_id?: string | null;
    }
  > {
    try {
      const moderation = await this.openai.moderations.create({
        model: "omni-moderation-latest",
        input: input,
      });

      return moderation;
    } catch (error) {
      console.error("Error calling moderation API for input: ", input);
      console.error("Error: ", error);
      throw error;
    }
  }

  generatePostFlagOutput(flags: {
    text: FlagOutput;
    audio: FlagOutput;
    videoFrames: FlagOutput;
    images: FlagOutput;
  }): FlagOutput {
    const flagged = Object.values(flags).some((flag) => flag.flagged);
    const flagString = flagged
      ? `${
          flags.text.flagged
            ? `The post's text was flagged for the following reasons: ${flags.text.flagReason}.\n`
            : ""
        }${
          flags.audio.flagged
            ? `The post's audio was flagged for the following reasons: ${flags.audio.flagReason}.\n`
            : ""
        }${
          flags.videoFrames.flagged
            ? `The post's video was flagged for the following reasons: ${flags.videoFrames.flagReason}.\n`
            : ""
        }${
          flags.images.flagged
            ? `The post's images were flagged for the following reasons: ${flags.images.flagReason}`
            : ""
        }`
      : null;
    return {
      flagged,
      flagReason: flagString,
    };
  }
  getFlagReason(moderation: OpenAIModerationResponse[]): FlagOutput {
    const flagged = moderation.some((moderation) =>
      moderation.results.some((result) => result.flagged)
    );
    if (!flagged) {
      return { flagged: false, flagReason: null };
    }
    const flagReason = Object.entries(
      moderation
        .find((moderation) =>
          moderation.results.find((result) => result.flagged)
        )
        ?.results.find((result) => result.flagged)?.categories || {}
    )
      .filter(([_, flagged]) => flagged)
      .map(([flagReason]) => flagReason)
      .filter((x, i, a) => a.indexOf(x) === i)
      .join(", ");
    return { flagged: true, flagReason };
  }
}
