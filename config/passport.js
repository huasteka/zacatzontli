const path = require('path');
const passport = require('passport');
const passportJWT = require('passport-jwt');

const getSecretJWT = require(path.resolve(__dirname, '../', 'jwt'));

const ExtractJWT = passportJWT.ExtractJwt;
const StrategyJWT = passportJWT.Strategy;

const jwtOptions = {
  jwtFromRequest: ExtractJWT.fromAuthHeaderAsBearerToken(),
  secretOrKey: getSecretJWT(),
};

const strategy = new StrategyJWT(jwtOptions, (async (payload, next) => {
  let user;
  try {
    user = await User.findOne({ id: payload.user_id });
  } catch (err) {
    // Passport ignores the returned promise, so a rejection here would be
    // unhandled and would terminate the process.
    return next(err);
  }

  if (!user) {
    const err = {
      status: 401,
      code: 'unauthorized',
      message: 'Unauthorized',
    };
    return next(err, false);
  }

  next(null, user);
}));

passport.use(strategy);
