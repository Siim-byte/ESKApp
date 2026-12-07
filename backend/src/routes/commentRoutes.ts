import express from "express";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import UserCommentsController from "../controllers/UserCommentsController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";

const router = express.Router();

router.get("/", UserCommentsController.GetAll);
router.post("/", jwtAuth, checkRequestBody, UserCommentsController.create);
router.get("/skatepark/:skateparkId", UserCommentsController.getBySkatepark);
router.get("/:id", UserCommentsController.getCommentById);
router.put("/:id",jwtAuth, checkRequestBody, UserCommentsController.modifyByID);
router.delete("/:id",jwtAuth, UserCommentsController.deleteByID);

export default router;