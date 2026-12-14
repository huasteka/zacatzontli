const bcrypt = require('bcrypt');

module.exports = {
  friendlyName: 'Hash password',

  description: 'Hash a password using bcrypt library.',

  inputs: {
    password: {
      friendlyName: 'Password',
      description: 'A plain text password.',
      type: 'string',
      required: true,
    },
  },

  exits: {
    success: {
      outputFriendlyName: 'Hashed password',
      outputDescription: 'A hashed password using bcrypt library with `sails.config.custom.bcryptSaltRounds` salt rounds (default 12).',
    },
  },

  fn: async function (inputs, exits) {
    const hashedPassword = await bcrypt.hash(
      inputs.password,
      sails.config.custom.bcryptSaltRounds
    );
    return exits.success(hashedPassword);
  },
};
