import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization; // "Bearer <token>"
  const refreshHeader = req.headers["x-refresh-token"];

  if (!authHeader) {
    return res.status(403).json({ success: false, message: "No token provided" });
  }

  const accessToken = authHeader.split(" ")[1];

  try {
    // ✅ Verify access token
    const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN);
    req.user = decoded.id;
    return next();
  } catch (err) {
    // Token expired — try refresh
    if (err.name === "TokenExpiredError" && refreshHeader) {
      try {
        const decoded = jwt.verify(refreshHeader, process.env.REFRESH_TOKEN);
        const user = await User.findById(decoded.id);

        if (!user || user.refreshToken !== refreshHeader) {
          return res.status(403).json({ success: false, message: "Invalid refresh token" });
        }

        // 🔑 Generate new tokens
        const newAccessToken = jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN, { expiresIn: "15m" });
        const newRefreshToken = jwt.sign({ id: user._id }, process.env.REFRESH_TOKEN, { expiresIn: "7d" });

        // Save new refresh token
        await User.updateOne({ _id: user._id }, { refreshToken: newRefreshToken });

        // ✅ Send new tokens in response (safer than headers)
        return res.status(200).json({
          success: true,
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        });
      } catch (refreshErr) {
        return res.status(403).json({ success: false, message: "Refresh token expired" });
      }
    }

    return res.status(403).json({ success: false, message: "Invalid or expired token" });
  }
};
