const { can } = require('../utils/permissions');

const REQUIRED = {
  'users/find-all': 'auth.role.read',
  'users/update-user-role': 'auth.role.update',
  'users/find-by-token': 'auth.user.read',
  'users/find-by-id': 'auth.user.read',
  'users/update-user': 'auth.user.update',
  'users/update-user-password': 'auth.user.update',
  'users/delete-user': 'auth.user.delete',
};

// Runs after is-authenticated. An action missing from the list is refused.
module.exports = async function (req, res, next) {
  if (!can(req.user, REQUIRED[req.options.action])) {
    return res.forbidden();
  }
  next();
};
