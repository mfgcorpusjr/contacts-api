import { Router } from "express";

import { getContacts, createContact } from "./contact.controllers.js";
import { authenticate } from "../auth/auth.middlewares.js";

const contactRoutes = Router();

contactRoutes.use(authenticate);

contactRoutes.get("/", getContacts);
contactRoutes.post("/", createContact);

export default contactRoutes;
