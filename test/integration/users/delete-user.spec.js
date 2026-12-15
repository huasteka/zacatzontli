const chai = require('chai');
const { default: chaiHttp, request } = require('chai-http');

chai.should();
chai.use(chaiHttp);

describe('DELETE /api/users/:userId', () => {
  it('should not delete another user', async () => {
    let validUser = await User.findOne({ email: 'test@test.com' });
    let token = await sails.helpers.security.createToken(validUser.id);

    const res = await request.execute(sails.hooks.http.app)
      .delete('/api/users/9999')
      .set('Authorization', `Bearer ${token}`);

    res.should.have.status(403);
  });

  it('should delete the user', async () => {
    const deleteUserPayload = { name: 'Deleted', email: 'deleted@test.com', password: 'D3le7Ed', role: 'System Admin' };
    const deleteUser = await User.create(deleteUserPayload).fetch();
    const deleteUserToken = await sails.helpers.security.createToken(deleteUser.id);
    redisData.set(`auth::${deleteUser.id}`, { value: '{}' });

    const res = await request.execute(sails.hooks.http.app)
      .delete(`/api/users/${deleteUser.id}`)
      .set('Authorization', `Bearer ${deleteUserToken}`);

    res.should.have.status(200);

    const deletedUser = await User.findOne({ id: deleteUser.id });
    chai.expect(deletedUser).to.be.undefined;
    chai.expect(redisData.has(`auth::${deleteUser.id}`)).to.be.false;
  });
});
