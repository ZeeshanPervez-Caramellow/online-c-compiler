import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware";
import { compile } from "../controller/compiler.controller";
import { upload } from "../middleware/multer.middleware";

const router = Router();

router.route("/compile").post(verifyJWT,upload.single("file"),compile);


export default router;