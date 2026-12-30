import { GoogleGenAI } from "@google/genai";

const client = new GoogleGenAI({});

export async function identifyBug(photo: Buffer) {
  const interaction = await client.interactions.create({
    model: "gemini-3.5-flash-lite",
    input: [
      {
        type: "text",
        text: "What insect, spider, or other bug is this? Answer in one sentence. Say so if you are not sure or if there is none of those in the photo",
      },
      {
        type: "image",
        data: photo.toString("base64"),
        mime_type: "image/jpeg",
      },
    ],
  });
  return interaction.output_text;
}
