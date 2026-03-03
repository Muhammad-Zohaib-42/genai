import {Router} from "express"
import { getMeController, loginUserController, logoutUserController, registerUserController } from "../controllers/auth.controller.js"
import authUser from "../middlewares/auth.middleware.js"

const router = Router()

/**
 * @route POST /api/auth/register
 * @description Register new user
 * @access public
 */

router.post("/register", registerUserController)

/**
 * @route POST /api/auth/login
 * @description login user with email and password
 * @access public
 */

router.post("/login", loginUserController)

/**
 * @route GET /api/auth/logout
 * @description clear token from user cookie and add token in the blacklist
 * @access public
 */

router.get("/logout", logoutUserController)

/**
 * @route GET /api/auth/get-me
 * @description get the current loggedIn user details
 * @access private
 */

router.get("/get-me", authUser, getMeController)

export default router