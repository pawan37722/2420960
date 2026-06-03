import { Router } from "express";
import { getAllTheData, fetchImportantOnes } from "../controllers/notificationController";

const router = Router();


router.get("/", getAllTheData);


router.get("/priority", fetchImportantOnes);

export default router;
