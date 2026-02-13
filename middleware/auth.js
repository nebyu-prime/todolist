function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.session.flash = {
      type: "error",
      message: "Please log in to continue.",
    };
    return res.redirect("/login");
  }
  return next();
}

module.exports = { requireAuth };
