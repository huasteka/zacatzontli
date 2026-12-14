const chai = require('chai');
const { default: chaiHttp, request } = require('chai-http');

chai.should();
chai.use(chaiHttp);

describe('GET /api/users/profile', () => {
  it('should return an user by authentication token', async () => {
    let validUser = await User.findOne({ email: 'test@test.com' });
    let token = await sails.helpers.security.createToken(validUser.id);

    const res = await request.execute(sails.hooks.http.app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`);

    res.should.have.status(200);
    res.body.should.have.property('id');
    res.body.should.have.property('name');
    res.body.should.have.property('email');
  });

  it('should return a 500 status if the user lookup fails', async () => {
    const validUser = await User.findOne({ email: 'test@test.com' });
    const token = await sails.helpers.security.createToken(validUser.id);
    const findOne = User.findOne;
    User.findOne = () => Promise.reject(new Error('Database unavailable'));

    try {
      const res = await request.execute(sails.hooks.http.app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${token}`);

      res.should.have.status(500);
    } finally {
      User.findOne = findOne;
    }
  });
});
