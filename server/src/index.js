import { app } from "./app.js";

const PORT = 3001;

app.listen(PORT, (error) => {
  if (error) throw error;
  console.log(`API running at http://localhost:${PORT}`);
});
