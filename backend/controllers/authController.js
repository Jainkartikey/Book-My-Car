import User from "../models/userModel.js";
import bcryptjs from "bcryptjs";
import { errorHandler } from "../utils/error.js";
import Jwt from "jsonwebtoken";

const expireDate = new Date(Date.now() + 3600000);

// ---------------- SIGN UP ----------------
export const signUp = async (req, res, next) => {
  const { username, email, password } = req.body;
  try {
    if (!username || !email || !password) {
  return res.status(400).json({ success: false, message: "All fields are required" });
}

    const hashedPassword = bcryptjs.hashSync(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      isUser: true,
    });

   await newUser.save();
   return res.status(201).json({ success: true, message: "User added successfully" });
  } catch (error) {
    return next(error);
  }
};

// ---------------- REFRESH TOKEN ----------------
export const refreshToken = async (req, res, next) => {
  if (!req.headers.authorization) {
    return next(errorHandler(403, "No authorization header provided"));
  }

  const [refreshToken, accessToken] = req.headers.authorization
    .split(" ")[1]
    .split(",");

  if (!refreshToken) {
    return next(errorHandler(401, "No refresh token provided"));
  }

  try {
    const decoded = Jwt.verify(refreshToken, process.env.REFRESH_TOKEN);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      return next(errorHandler(403, "Invalid refresh token"));
    }

    const newAccessToken = Jwt.sign(
      { id: user._id },
      process.env.ACCESS_TOKEN,
      { expiresIn: "15m" }
    );
    const newRefreshToken = Jwt.sign(
      { id: user._id },
      process.env.REFRESH_TOKEN,
      { expiresIn: "7d" }
    );

    await User.updateOne({ _id: user._id }, { refreshToken: newRefreshToken });

    return res
      .cookie("access_token", newAccessToken, {
        httpOnly: true,
        maxAge: 900000,
        sameSite: "None",
        secure: true,
        domain: "localhost",
      })
      .cookie("refresh_token", newRefreshToken, {
        httpOnly: true,
        maxAge: 604800000,
        sameSite: "None",
        secure: true,
        domain: "localhost",
      })
      .status(200)
      .json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (error) {
    return next(errorHandler(500, "Error in refreshToken controller"));
  }
};

// ---------------- SIGN IN ----------------
export const signIn = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const validUser = await User.findOne({ email });
    if (!validUser) return next(errorHandler(404, "User not found"));

    const validPassword = bcryptjs.compareSync(password, validUser.password);
    if (!validPassword) return next(errorHandler(401, "Wrong credentials"));

    const accessToken = Jwt.sign({ id: validUser._id }, process.env.ACCESS_TOKEN, {
      expiresIn: "15m",
    });
    const refreshToken = Jwt.sign({ id: validUser._id }, process.env.REFRESH_TOKEN, {
      expiresIn: "7d",
    });

    const updatedData = await User.findByIdAndUpdate(
      { _id: validUser._id },
      { refreshToken },
      { new: true }
    );

    const { password: hashedPassword, isAdmin, ...rest } = updatedData._doc;

    const responsePayload = {
      refreshToken,
      accessToken,
      isAdmin,
      ...rest,
    };

    req.user = {
      ...rest,
      isAdmin: validUser.isAdmin,
      isUser: validUser.isUser,
    };

    return res.status(200).json(responsePayload);
    // ❌ removed next(); to avoid double response
  } catch (error) {
    console.error("SignIn error:", error);
    return next(error);
  }
};

// ---------------- GOOGLE AUTH ----------------
export const google = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).lean();

    if (user && !user.isUser) {
      return next(errorHandler(409, "Email already in use as a vendor"));
    }

    if (user) {
      const { password: hashedPassword, ...rest } = user;
      const token = Jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN);

      return res
        .cookie("access_token", token, {
          httpOnly: true,
          expires: expireDate,
          sameSite: "None",
          secure: true,
          domain: ".vercel.app",
        })
        .status(200)
        .json(rest);
    }

    // new user
    const generatedPassword =
      Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
    const hashedPassword = bcryptjs.hashSync(generatedPassword, 10);

    const newUser = new User({
      profilePicture: req.body.photo,
      password: hashedPassword,
      username:
        req.body.name.split(" ").join("").toLowerCase() +
        Math.random().toString(36).slice(-8) +
        Math.random().toString(36).slice(-8),
      email: req.body.email,
      isUser: true,
    });

    const savedUser = await newUser.save();
    const userObject = savedUser.toObject();

    const token = Jwt.sign({ id: newUser._id }, process.env.ACCESS_TOKEN);
    const { password: hashedPassword2, ...rest } = userObject;

    return res
      .cookie("access_token", token, {
        httpOnly: true,
        expires: expireDate,
        sameSite: "None",
        secure: true,
        domain: ".vercel.app",
      })
      .status(200)
      .json(rest);
  } catch (error) {
    return next(error);
  }
};
