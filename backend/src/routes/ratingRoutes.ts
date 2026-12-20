import express from "express";
import RatingsController from "../controllers/RatingsController.ts";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";

const router = express.Router();

router.get("/", RatingsController.getAll);
router.post("/", jwtAuth, checkRequestBody, RatingsController.create);
router.get("/:id", RatingsController.getById);
router.put("/:id", jwtAuth, checkRequestBody, RatingsController.modifyByID);
router.delete("/:id", jwtAuth, RatingsController.deleteById);
router.get("/skatepark/:skateparkId", RatingsController.getBySkatepark);
export default router;