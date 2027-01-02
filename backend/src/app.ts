import express, { type Express, type Request, type Response } from "express";
import { identifyBug } from "./identify.ts";
import { saveBug, getHistory, getBug } from "./db.ts";
import { savePhoto, getPhotoUrl } from "./storage.ts";
import { rateLimit } from "express-rate-limit";

const app: Express = express();
app.set("trust proxy", 2);


const photoLimiter = rateLimit({
  windowMs: 60000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {"error": "Too many uploads, please try again later."}
});

const allPhotosLimiter = rateLimit({
  windowMs: 60000,
  limit: 5,
  keyGenerator: () => "all",
  standardHeaders: true,
  legacyHeaders: false,
  message: {"error": "Temporarily busy, try again later."}
});

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/ip", (req: Request, res: Response) => {
  res.json({ ip: req.ip });
});

app.post(
  "/photos",
  photoLimiter,
  allPhotosLimiter,
  express.raw({ type: "image/jpeg", limit: "5mb" }),
  async (req: Request, res: Response) => {
    if (!Buffer.isBuffer(req.body)) {
      res.status(415).json({ error: "Please send an image or jpeg file" });
      return;
    }
    try {
      const answer = await identifyBug(req.body);
      try {
        if (answer.bugFound && answer.matches.length > 0) {
          const path =await savePhoto(req.body);
          console.log("photo saved", path);
          await saveBug(answer, path);
        }
      } catch (err) {
        console.log("could not save to history", err);
      }

      res.json({ answer });
    } catch (err) {
      console.log(err);
      res
        .status(502)
        .json({ error: "Could not identify that small creeping thing" });
    }
  },
);

app.get("/history", async (req: Request, res: Response) => {
  try {
    const history = await getHistory();
    const withLinks = await Promise.all(
      history.map(async (item) => ({
        ...item,
        photoUrl: await getPhotoUrl(item.photo_path)
      }))
    )
    res.json({ history: withLinks });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Could not load history" });
  }
});

app.get("/history/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "The id must be a whole number" });
    return;
  }
  try {
    const bug = await getBug(id);
    if (!bug) {
      res.status(404).json({ error: "Bug not found" });
      return;
    }
    const photoUrl = await getPhotoUrl(bug.photo_path);
    res.json({ result: bug.result, photoUrl });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Could not load that bug" });
  }
});

export default app;