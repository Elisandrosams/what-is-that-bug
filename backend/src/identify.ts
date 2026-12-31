import { GoogleGenAI } from "@google/genai";

const client = new GoogleGenAI({});
const bugSchema = {
  type: "object",
  properties: {
    bugFound: { type: "boolean" },
    features: {
      type: "array",
      items: { type: "string" },
      description:
        "clearly identifiable features (number of legs, wings, unusual colors, patterns, or other identifying features)",
    },
    matches: {
      type: "array",
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          commonName: { type: "string" },
          scientificName: { type: "string" },
          fictionalSource: { 
            type: ["string", "null"],
            description: "the origin of this bug if it is fictional, or null if it is not"
          },
          confidence: { type: "string", enum: ["high", "medium", "low"] },
        },
        required: [
          "commonName",
          "scientificName",
          "fictionalSource",
          "confidence",
        ],
      },
    },
  },
  required: ["bugFound", "features", "matches"],
};

type BugResult = {
  bugFound: boolean;
  features: string[];
  matches: {
    commonName: string;
    scientificName: string;
    fictionalSource: string | null;
    confidence: "high" | "medium" | "low";
  }[];
};

export async function identifyBug(photo: Buffer) {
  const interaction = await client.interactions.create({
    model: "gemini-3.5-flash-lite",
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: bugSchema,
    },
    input: [
      {
        type: "text",
        text: "What insect, spider, or other bug is this? only list features you can actually see, put the most likely match first, if the picture is of a fictional bug identify where it is from, and return no matches if there is no bug",
      },
      {
        type: "image",
        data: photo.toString("base64"),
        mime_type: "image/jpeg",
      },
    ],
  });
  if (!interaction.output_text) {
    throw new Error("Failure to get a response")
  }
  const result: BugResult = JSON.parse(interaction.output_text);
  return result;
}
