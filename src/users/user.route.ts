import express from "express";
import { userController } from "./user.controller";
import { userValidation } from "./validations/user.validation";
import { transformMiddleware } from "../common/middlewares/transform.middleware";

export const router = express.Router();

router.get("/", transformMiddleware, userController.getAll);

router.get("/:id", userValidation.id, userController.getOne);

router.put("/:id", userValidation.id, userController.update);

router.post("/", userValidation.create, userController.create);

router.delete("/:id", userValidation.id, userController.delete);