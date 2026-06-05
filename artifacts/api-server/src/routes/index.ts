import { Router, type IRouter } from "express";
import healthRouter from "./health";
import diagnoseRouter from "./diagnose";
import examplesRouter from "./examples";

const router: IRouter = Router();

router.use(healthRouter);
router.use(diagnoseRouter);
router.use(examplesRouter);

export default router;
