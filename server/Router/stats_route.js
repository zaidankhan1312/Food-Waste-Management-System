import express from "express";
import { getPlatformStats } from "../Controller/stats_controller.js";

const router = express.Router();

router.get("/stats", getPlatformStats);

export default router;
