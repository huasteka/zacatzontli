const chai = require('chai');
const { default: chaiHttp, request } = require('chai-http');

chai.should();
chai.use(chaiHttp);

describe('POST /api/users/:userId/change-password', () => {
  let validUser;
  let token;

  beforeEach(async () => {
    const payload = { name: 'Updated', email: 'updated@test.com', password: 'Upd4t3d' };
    validUser = await User.create(payload).fetch();
    token = await sails.helpers.security.createToken(validUser.id);
  });

  it('should update the user\'s password', async () => {
    const payload = { currentPassword: 'Upd4t3d', password: 'ch4ng3r', passwordConfirmation: 'ch4ng3r' };

    const res = await request.execute(sails.hooks.http.app)
      .post(`/api/users/${validUser.id}/change-password`)
      .send(payload)
      .set('Authorization', `Bearer ${token}`);

    res.should.have.status(200);

    const updatedUser = await User.findOne({ id: validUser.id });
    const isEqual = await sails.helpers.security.isValidPassword.with({
      password: payload.password,
      hashedPassword: updatedUser.password,
    });
    chai.expect(isEqual).to.be.true;
  });

  it('should not change the password of another user', async () => {
    const payload = { password: 'ch4ng3r', passwordConfirmation: 'ch4ng3r' };

    const res = await request.execute(sails.hooks.http.app)
      .post('/api/users/9999/change-password')
      .send(payload)
      .set('Authorization', `Bearer ${token}`);

    res.should.have.status(403);
  });

  it('should return a 400 bad request status', async () => {
    const updated = { currentPassword: 'Upd4t3d', password: 'ch4ng3r', passwordConfirmation: 'r3gn4hc' };

    const res = await request.execute(sails.hooks.http.app)
      .post(`/api/users/${validUser.id}/change-password`)
      .send(updated)
      .set('Authorization', `Bearer ${token}`);

    res.should.have.status(400);
  });

  it('should reject a password shorter than 6 characters', async () => {
    const res = await request.execute(sails.hooks.http.app)
      .post(`/api/users/${validUser.id}/change-password`)
      .send({ currentPassword: 'Upd4t3d', password: 'a', passwordConfirmation: 'a' })
      .set('Authorization', `Bearer ${token}`);

    res.should.have.status(400);
  });

  it('should require the current password', async () => {
    const payload = { currentPassword: 'wr0ng-0ne', password: 'ch4ng3r', passwordConfirmation: 'ch4ng3r' };

    const res = await request.execute(sails.hooks.http.app)
      .post(`/api/users/${validUser.id}/change-password`)
      .send(payload)
      .set('Authorization', `Bearer ${token}`);

    res.should.have.status(400);

    const unchanged = await User.findOne({ id: validUser.id });
    chai.expect(await sails.helpers.security.isValidPassword.with({
      password: 'Upd4t3d',
      hashedPassword: unchanged.password,
    })).to.be.true;
  });

  afterEach(async () => {
    await User.destroyOne({ id: validUser.id });
  });
});
