import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { compile } from "../controller/compiler.controller.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.route("/compile").post(verifyJWT,upload.single("file"),compile);


export default router;