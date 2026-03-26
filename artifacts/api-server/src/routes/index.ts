import { Router, type IRouter } from "express";
import healthRouter from "./health";
import femtwinRouter from "./femtwin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(femtwinRouter);

export default router;
