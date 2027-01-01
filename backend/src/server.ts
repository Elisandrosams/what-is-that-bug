import app from "./app.ts";

const port = 3000;

app.listen(port, () => {
  console.log(`What is that bug is listening on port ${port}`);
});
