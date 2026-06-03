import express from "express";
import { fetchUsers, fetchUserById } from "../controllers/userController.js";
import { verifyAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", verifyAuth, fetchUsers);
router.get("/:id", verifyAuth, fetchUserById);

export default router;
