import express from "express";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import SkateparksController from "../controllers/SkateparksController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";

const router = express.Router();

router.get("/", SkateparksController.getAll);
router.post("/", jwtAuth ,checkRequestBody, SkateparksController.create);
router.get("/:id", SkateparksController.getByID);
router.put("/:id", jwtAuth, checkRequestBody, SkateparksController.modifyByID);
router.delete("/:id", jwtAuth, SkateparksController.deleteByID);

export default router;