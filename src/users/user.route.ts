import express from "express";
import { userController } from "./user.controller";

export const router = express.Router();

router.get("/", userController.getAll);

router.get("/:id", userController.getOne);

router.put("/:id", userController.update);

router.post("/", userController.create);

router.delete("/:id", userController.delete);