import { Router } from "express";

import { signUp, signIn, signOut, refresh, me } from "./auth.controllers.js";
import { authenticate } from "./auth.middlewares.js";

const authRoutes = Router();

authRoutes.post("/sign-up", signUp);
authRoutes.post("/sign-in", signIn);
authRoutes.post("/sign-out", authenticate, signOut);
authRoutes.post("/refresh", refresh);
authRoutes.get("/me", authenticate, me);

export default authRoutes;
