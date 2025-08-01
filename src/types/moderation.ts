import OpenAI from "openai";

export type Option<T> = T | null;

//I know that I'm technically supposed to pick a single social media platform, but it seems like this could handle almost any social media platform.
export type SocialMediaPostToModerate = {
  id: string;
  text: string;
  images: string[];
  videoUrl?: Option<string>;
};

export type FlagOutput = {
  flagged: boolean;
  flagReason: Option<string>;
};

export type ModerationResult = {
  rawFlagData: {
    text: OpenAIModerationResponse;
    audio: Option<OpenAIModerationResponse>;
    videoFrames: Option<OpenAIModerationResponse[]>;
    images: Option<OpenAIModerationResponse[]>;
  };
} & FlagOutput;

export type OpenAIModerationResponse =
  OpenAI.Moderations.ModerationCreateResponse & {
    _request_id?: string | null;
  };
