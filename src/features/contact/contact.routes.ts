import { Router } from "express";

import { createContact } from "./contact.controllers.js";
import { authenticate } from "../auth/auth.middlewares.js";

const contactRoutes = Router();

contactRoutes.use(authenticate);

contactRoutes.post("/", createContact);

export default contactRoutes;
