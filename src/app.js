import express from "express";
import { userRouter } from "./routes/user.routes.js"
import { compilerRouter } from "./routes/compiler.routes.js";
import cookieParser from "cookie-prser";

const app = express();


app.use(cookieParser());
app.use("/api/v1/users",userRouter);

app.use("/api/v1/compile",compilerRouter);


export {app}