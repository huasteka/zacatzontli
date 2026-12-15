/**
 * @api {post} /users/:userId/change-password Change user password
 * @apiVersion 2.0.0
 * @apiGroup User
 * @apiName UpdateUserPassword
 * @apiHeader {String} Authorization Generated JWT token
 *
 * @apiParam {Number} userId
 * @apiBody {String} currentPassword
 * @apiBody {String} password
 * @apiBody {String} passwordConfirmation
 * @apiUse UserModel
 * @apiUse ErrorHandler
 */
module.exports = {
  friendlyName: 'Update password',

  description: 'Change a user password using a plain text new password.',

  inputs: {
    userId: {
      description: 'The unique user identificator.',
      type: 'number',
      required: true,
    },

    currentPassword: {
      description: 'The password in use now. A token alone must not be enough to change it.',
      type: 'string',
      required: true,
    },

    password: {
      description: 'The plain text new password.',
      type: 'string',
      // the model's minLength only ever sees the hash
      minLength: 6,
      required: true,
    },

    passwordConfirmation: {
      description: 'The confirmation of the same plain text password.',
      type: 'string',
      required: true,
    },
  },

  exits: {
    success: {
      description: 'Password was changed successfully.',
      statusCode: 200,
    },

    passwordConfirmationDoesntMatch: {
      description: 'The password confirmation doesn\'t match the informed password.',
      statusCode: 400,
    },

    wrongCurrentPassword: {
      description: 'The current password is wrong.',
      // not 401 or 403: the UI logs the user out on those
      statusCode: 400,
    },

    notFound: {
      description: 'User could not be found.',
      statusCode: 404,
    },
  },

  fn: async function (inputs, exits) {
    if (inputs.password !== inputs.passwordConfirmation) {
      throw 'passwordConfirmationDoesntMatch';
    }

    const foundUser = await User.findOne({ id: inputs.userId });

    if (!foundUser) {
      throw 'notFound';
    }

    const isCurrent = await sails.helpers.security.isValidPassword.with({
      password: inputs.currentPassword,
      hashedPassword: foundUser.password,
    });

    if (!isCurrent) {
      throw 'wrongCurrentPassword';
    }

    const hashedPassword = await sails.helpers.security.hashPassword(
      inputs.password
    );

    await User.updateOne({ id: inputs.userId }).set({ password: hashedPassword });

    exits.success(foundUser);
  },
};
