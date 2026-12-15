const { ROLE_NAMES, permissionsFor } = require('../utils/permissions');

/**
 * @apiDefine UserModel
 * @apiSuccess (200) {Number} id
 * @apiSuccess (200) {String} name
 * @apiSuccess (200) {String} email
 * @apiSuccess (200) {String} role
 * @apiSuccess (200) {String[]} permissions
 * @apiSuccess (200) {Date} createdAt
 * @apiSuccess (200) {Date} updatedAt
 */

/**
 * @apiDefine ErrorHandler
 * @apiError {Object[]} errors
 * @apiError {Number} errors.status
 * @apiError {String} errors.code
 * @apiError {String} errors.message
 */
module.exports = {
  tableName: 'users',

  attributes: {
    name: {
      type: 'string',
      required: true,
      maxLength: 300,
    },

    email: {
      type: 'string',
      required: true,
      unique: true,
      isEmail: true,
    },

    password: {
      type: 'string',
      required: true,
      minLength: 6,
    },

    role: {
      type: 'string',
      isIn: ROLE_NAMES,
      defaultsTo: 'Guest',
    },
  },

  customToJSON: function () {
    const role = this.role || 'Guest';
    return { ..._.omit(this, ['password']), role, permissions: permissionsFor(role) };
  },

  // Must not be an `async function`: `createEach` runs this hook through
  // `async.each`, which does not pass `proceed` to async functions.
  beforeCreate: function (user, proceed) {
    sails.helpers.security.hashPassword(user.password).then((hashedPassword) => {
      user.password = hashedPassword;
      proceed();
    }, proceed);
  },
};
