import {Router} from "express";
import { loginUesr, logOutUser, refreshAccessToken, registerUser } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middileware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const router=Router()

router.route("/register").post(
    upload.fields([
        {name:'avatar',maxCount:1},
        {name:"coverimage",maxCount:1}
    ]),
    registerUser)

router.route('/login').post(loginUesr)

//secured router
router.route('/logout').post(verifyJWT,logOutUser)

router.route('/refreshToken').post(refreshAccessToken)

export default router