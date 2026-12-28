import express, { type Request, type Response } from "express";
import "dotenv/config";
import cors from "cors";
import helmet from "helmet";

const app = express();

app.use(
  cors({
    credentials: true,
    origin: [],
  }),
);
app.use(helmet());

app.get("/health", (req: Request, res: Response) => {
  res.json({
    success: true,
    service: "Contacts API",
  });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}.`);
});
