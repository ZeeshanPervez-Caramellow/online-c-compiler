import {Router} from "express";
import {loginUser} from "../controller/user.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import {compile} from "../controller/compiler.controller.js";
import {logoutUser} from "../controller/user.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
const router = Router();

router.route("/login").post(
    upload.fields([
        {name: "Cfile",maxCount: 1},
    ]),
    compile
);

router.route("/login").post(loginUser);

router.route("/logout").post(verifyJWT,logoutUser);

export default router;