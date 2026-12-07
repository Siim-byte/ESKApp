import express from "express";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import UserCommentsController from "../controllers/UserCommentsController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";
import optionalJwtAuth from "../controllers/middleware/optionalJwtAuth.ts";

const router = express.Router();

router.get("/", UserCommentsController.GetAll);
router.post("/", jwtAuth, checkRequestBody, UserCommentsController.create);
router.get("/skatepark/:skateparkId", optionalJwtAuth, UserCommentsController.getBySkatepark);
router.get("/:id", UserCommentsController.getCommentById);
router.put("/:id",jwtAuth, checkRequestBody, UserCommentsController.modifyByID);
router.delete("/:id",jwtAuth, UserCommentsController.deleteByID);
router.delete("/:id/permanent", jwtAuth, UserCommentsController.hardDeleteByID);


export default router;