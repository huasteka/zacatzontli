const { ROLE_NAMES } = require('../../utils/permissions');
const sessions = require('../../utils/sessions');

/**
 * @api {put} /users/:userId/role Set the role of a user
 * @apiVersion 2.0.0
 * @apiGroup User
 * @apiName UpdateUserRole
 * @apiHeader {String} Authorization Generated JWT token
 *
 * @apiParam {Number} userId
 * @apiBody {String="Guest","Financial Manager","Storage Manager","Procurement Manager","Sales Manager","System Admin"} role
 * @apiUse UserModel
 * @apiUse ErrorHandler
 */
module.exports = {
  friendlyName: 'Update user role',

  description: 'Set the role of another user',

  inputs: {
    userId: {
      type: 'number',
      required: true,
    },

    role: {
      type: 'string',
      required: true,
      isIn: ROLE_NAMES,
    },
  },

  exits: {
    success: {
      statusCode: 200,
    },

    ownRole: {
      description: 'Changing your own role could leave nobody able to manage users',
      statusCode: 400,
    },

    notFound: {
      description: 'User with informed ID could not be found',
      statusCode: 404,
    },
  },

  fn: async function ({ userId, role }) {
    if (userId === this.req.user.id) {
      throw 'ownRole';
    }

    const user = await User.updateOne({ id: userId }).set({ role });

    if (!user) {
      throw 'notFound';
    }

    // takes effect at once, without a new sign-in
    await sessions.save(user);

    return user;
  },
};
