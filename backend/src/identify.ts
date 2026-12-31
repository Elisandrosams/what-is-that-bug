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
          confidence: { 
            type: "string", 
            enum: ["high", "medium", "low"],
            description: "Judge each match individually. high: key features are clearly visible and fit this bug. medium: it fits, but similar bugs are possible. low: the photo is unclear or this is mostly a guess, even for the top match",
          },
          commonPest: { 
            type: "boolean",
            description: "true if widely considered a household or garden pest."
          },
          facts: {
            type: "array",
            maxItems: 3,
            items: { type: "string" },
            description: "list 2 or 3 interesting unique facts. Never give safety advice, do not say if it is safe to touch or not, do not say if it is venomous or poisonous, do not give bite or sting advice."
          }

        },
        required: [
          "commonName",
          "scientificName",
          "fictionalSource",
          "confidence",
          "facts",
          "commonPest",
        ],
      },
    },
  },
  required: ["bugFound", "features", "matches"],
};

export type BugResult = {
  bugFound: boolean;
  features: string[];
  matches: {
    commonName: string;
    scientificName: string;
    fictionalSource: string | null;
    commonPest: boolean;
    facts: string[];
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
