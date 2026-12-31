import express, { type Express, type Request, type Response } from "express";
import { identifyBug } from "./identify.ts";
import { saveBug, getHistory } from "./db.ts";

const app: Express = express();
const port = 3000;

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.post(
  "/photos",
  express.raw({ type: "image/jpeg", limit: "5mb" }),
  async (req: Request, res: Response) => {
    if (!Buffer.isBuffer(req.body)) {
      res.status(415).json({ error: "Please send an image or jpeg file" });
      return;
    }
    try {
      const answer = await identifyBug(req.body);
      try {
        await saveBug(answer);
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
    res.json({ history });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Could not load history"})
  }
});

app.listen(port, () => {
  console.log(`What is that bug is listening on port ${port}`);
});
