
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check whether user is authenticated
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      // Check user's role
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied. You are not authorized.",
        });
      }

      // Allow request if role matches
      next();

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Authorization failed",
      });
    }
  };
};

export default authorizeRoles;
