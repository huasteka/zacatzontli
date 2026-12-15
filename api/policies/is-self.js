const { can } = require('../utils/permissions');

// Users may only act on their own record, unless they manage users. Runs after is-authenticated.
module.exports = async function (req, res, next) {
  if (req.param('userId') !== String(req.user.id) && !can(req.user, 'auth.role.update')) {
    return res.forbidden();
  }
  next();
};
