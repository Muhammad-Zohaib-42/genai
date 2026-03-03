import User from "../models/user.model.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import BlacklistToken from "../models/blacklist.model.js"

/**
 * @name registerUserController
 * @description register a new user, expects username , email and password in request body  
 * @access public 
 */

async function registerUserController(req, res) {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        })
    }

    const isUserAlreadyExist = await User.findOne({
        $or: [{username}, {email}]
    })

    if (isUserAlreadyExist) {
        return res.status(400).json({
            message: "Account already exist with this username or email"
        })
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await User.create({ username, email, password: hash })

    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token)
    return res.status(201).json({
        message: "user registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

/**
 * @name loginUserController
 * @description login a user, expects email and password in request body
 * @access public
 */

async function loginUserController(req, res) {
    const {email, password} = req.body

    const user = await User.findOne({email})

    if (!user) {
        return res.status(400).json({
            message: "invalid email"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "invalid password"
        })
    }

    const token = jwt.sign(
        {id: user._id, username: user.username},
        process.env.JWT_SECRET,
        {expiresIn: "1d"}
    )

    res.cookie("token", token)

    return res.status(200).json({
        message: "user loggedIn successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

/**
 * @name logoutUserController
 * @description clear token from user cookies and add token in blacklist
 * @access public
 */

async function logoutUserController(req, res) {
    const {token} = req.cookies

    if (token) {
        await BlacklistToken.create({token})
    }

    res.clearCookie("token")

    return res.status(200).json({
        message: "user loggedOut successfully"
    })
}

/**
 * @name getMeController
 * @description get the current loggedIn user details
 * @access private
 */

async function getMeController(req, res) {
    const user = await User.findById(req.user.id)

    return res.status(200).json({
        message: "user details fetched successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

export { registerUserController, loginUserController, logoutUserController, getMeController }