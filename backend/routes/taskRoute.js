import express from "express";
import authMiddleware from "../middleware/auth.js";
import {createTask,deleteTask,getTaskById,getTasks, updateTask} from '../controllers/taskController.js';
const taskRouter= express.Router();
taskRouter
  .route("/gp")
  .get(authMiddleware, getTasks)
  .post(authMiddleware, createTask);

/* ---------- GET ONE | UPDATE | DELETE ---------- */
taskRouter
  .route("/:id/gp")
  .get(authMiddleware, getTaskById)
  .put(authMiddleware, updateTask)     // ✔ tick / edit works here
  .delete(authMiddleware, deleteTask); 


export default taskRouter;

