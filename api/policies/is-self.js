// Users may only act on their own record. Runs after is-authenticated.
module.exports = async function (req, res, next) {
  if (req.param('userId') !== String(req.user.id)) {
    return res.forbidden();
  }
  next();
};
