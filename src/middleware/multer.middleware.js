import multer from "multer";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './public/temp')
  },
  filename: function (req, file, cb) {
    const baseName = path.parse(file.originalname).name;
    cb(null,`${baseName}.c`);
  }
})

export const upload = multer({storage: storage});

