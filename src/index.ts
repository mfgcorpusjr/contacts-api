import express, { type Request, type Response } from "express";
import "dotenv/config";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import authRoutes from "./features/auth/auth.routes.js";
import contactRoutes from "./features/contact/contact.routes.js";
import { catchAll, error } from "./middlewares/error.middlewares.js";

const app = express();

app.use(
  cors({
    credentials: true,
    origin: [],
  }),
);
app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req: Request, res: Response) => {
  res.json({
    success: true,
    service: "Contacts API",
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/contacts", contactRoutes);

app.use(catchAll);
app.use(error);

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}.`);
});
