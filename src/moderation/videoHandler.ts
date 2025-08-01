import OpenAI from "openai";
import { exec } from "child_process";
import { promisify } from "util";
import os from "os";
import fs from "fs";

export class VideoHandler {
  constructor(private readonly openai: OpenAI = new OpenAI()) {}
  async extractVideoFramesAndAudio(
    videoUrl: string
  ): Promise<{ frames: string[]; transcribedAudio: string }> {
    try {
      const tmpPath = `${os.tmpdir()}/tmp_video_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 15)}`;
      fs.mkdirSync(tmpPath, { recursive: true });
      const videoPath = `${tmpPath}/video.mp4`;
      const audioPath = `${tmpPath}/audio.wav`;
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const buffer = await blob.arrayBuffer();
      fs.writeFileSync(videoPath, Buffer.from(buffer));

      const execAsync = promisify(exec);
      const outputPattern = `${tmpPath}/frame_%04d.png`;
      const extractFramesCommand = `ffmpeg -i ${videoPath} -vf fps=1 ${outputPattern}`;
      const extractAudioCommand = `ffmpeg -i ${videoPath} -vn -acodec pcm_s16le -ar 44100 -ac 2 ${audioPath}`;

      const [framesResult, audioResult] = await Promise.all([
        execAsync(extractFramesCommand),
        execAsync(extractAudioCommand),
      ]);
      console.log(framesResult);
      console.log(audioResult);

      const frames = fs
        .readdirSync(tmpPath)
        .filter((file) => file.endsWith(".png"))
        .map((file) => {
          const buffer = fs.readFileSync(`${tmpPath}/${file}`);
          return `data:image/png;base64,${buffer.toString("base64")}`;
        });
      const transcribedAudio = await this.transcribeAudio(audioPath);
      return { frames, transcribedAudio };
    } catch (error) {
      console.error("Error extracting frames:", error);
      throw error;
    }
  }
  private async transcribeAudio(audioPath: string): Promise<string> {
    const transcription = await this.openai.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: "gpt-4o-transcribe",
    });
    return transcription.text;
  }
}
