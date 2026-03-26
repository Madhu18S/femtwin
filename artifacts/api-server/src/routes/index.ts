import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import femtwinRouter from "./femtwin";
import uploadsRouter from "./uploads";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(femtwinRouter);
router.use(uploadsRouter);

export default router;
