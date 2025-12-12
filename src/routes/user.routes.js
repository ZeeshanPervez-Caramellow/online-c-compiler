import {Router} from "express";
import {loginUser} from "../controller/user.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import {compile} from "../controller/compiler.controller.js";
import {logoutUser} from "../controller/user.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { registerUser } from "../controller/user.controller.js";
import { app } from "../app.js";

const router = Router();




router.route("/compile").post(
    upload.fields([
        {name: "Cfile",maxCount: 1},
    ]),
    compile
);

router.route("/login").post(loginUser);

router.route("/logout").post(verifyJWT,logoutUser);

router.route("/register").post(registerUser);


export default router;