import app from "./app.ts";

const port = Number( process.env.PORT || 3000);

app.listen(port, () => {
  console.log(`What is that bug is listening on port ${port}`);
});
