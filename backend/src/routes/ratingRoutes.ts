import express from "express";
import RatingsController from "../controllers/RatingsController.ts";

const router = express.Router();

router.get("/", RatingsController.getAll);

export default router;