import express, { type Express, type Request, type Response } from "express";

const app: Express = express();
const port = 3000;

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.post("/photos",
  express.raw({ type: "image/jpeg", limit: "5mb"}),
  (req: Request, res: Response) => {
    if (!Buffer.isBuffer(req.body)) {
      res.status(415).json({ error: "Please send an image or jpeg file"});
      return;
    }
    console.log(`Received a photo: ${req.body.length} bytes`);
    res.json({ receivedBytes: req.body.length })
  },
);

app.listen(port, () => {
  console.log(`What is that bug is listening on port ${port}`);
});
