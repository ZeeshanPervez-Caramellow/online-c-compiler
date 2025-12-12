import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import path from "path";
import fs from "fs";
import { exec } from "child_process";

const compile = asyncHandler(async (req,res,next)=>{
    //get the file from req
    //save locally 
    //run the program and store output in a file
    //send response 
    //print value to the pseudo terminal
    const code = req.file;

    if(!code){
        throw new ApiError(400,"No file Uploaded")
    }
    const filepath = req.file.path
    const outputPath = path.format({
        ...path.parse(filepath),
        base: undefined,   // base overrides name+ext, so clear it
        ext: ".out"
    });  
    
    exec(`gcc "${filepath}" -o "${outputPath}"`, (err, stdout, stderr) => {
       if (err) {
            throw next(new ApiError(400, stderr || err.message));
        }
        exec(`"${outputPath}"`, (err, stdout, stderr) => {
            // optional: cleanup files
            fs.unlink(filepath, () => {});
            fs.unlink(outputPath, () => {});

            if (err) {
                return next(new ApiError(400, stderr || err.message));
            }
            res.status(200).json(new ApiResponse(200, { output: stdout }, "success"));
        })
    })
})

export {compile}