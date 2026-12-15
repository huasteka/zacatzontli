/**
 * @api {get} /users List users
 * @apiVersion 2.0.0
 * @apiGroup User
 * @apiName ListUsers
 * @apiHeader {String} Authorization Generated JWT token
 *
 * @apiUse UserModel
 * @apiUse ErrorHandler
 */
module.exports = {
  friendlyName: 'List users',

  description: 'List every user with their role',

  exits: {
    success: {
      statusCode: 200,
    },
  },

  fn: async function () {
    // shortcut: returns every user, paginate when there are hundreds
    return await User.find().sort('id ASC');
  },
};
