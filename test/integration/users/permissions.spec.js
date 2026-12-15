const chai = require('chai');
const { default: chaiHttp, request } = require('chai-http');

chai.should();
chai.use(chaiHttp);

describe('Roles and permissions', () => {
  let admin;
  let guest;

  const as = async (user, method, url) => request.execute(sails.hooks.http.app)[method](url)
    .set('Authorization', `Bearer ${await sails.helpers.security.createToken(user.id)}`);

  const session = (user) => JSON.parse(redisData.get(`auth::${user.id}`).value);

  before(async () => {
    admin = await User.create({ name: 'Admin', email: 'admin@test.com', password: 'Adm1n!', role: 'System Admin' }).fetch();
    guest = await User.create({ name: 'Guest', email: 'guest@test.com', password: 'Gu3st!' }).fetch();
  });

  after(async () => {
    await User.destroy({ id: [admin.id, guest.id] });
  });

  it('should store the permissions of a guest for as long as the token lasts', async () => {
    await request.execute(sails.hooks.http.app).post('/api/auth/sign-in').send({ email: 'guest@test.com', password: 'Gu3st!' });

    session(guest).should.deep.equal({ 'user_id': String(guest.id), role: 'Guest', permissions: ['auth.user.read', 'auth.user.update'] });
    redisData.get(`auth::${guest.id}`).ttl.should.equal(43200);
  });

  it('should not let a guest manage users or delete their account', async () => {
    (await as(guest, 'get', '/api/users')).should.have.status(403);
    (await as(guest, 'put', `/api/users/${admin.id}/role`).then((res) => res)).should.have.status(403);
    (await as(guest, 'delete', `/api/users/${guest.id}`)).should.have.status(403);
  });

  it('should let an admin give another user a role', async () => {
    const token = await sails.helpers.security.createToken(admin.id);
    const res = await request.execute(sails.hooks.http.app)
      .put(`/api/users/${guest.id}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'Sales Manager' });

    res.should.have.status(200);
    session(guest).permissions.should.include('sales.sale.create').and.not.include('procurement.purchase.read');
  });

  it('should not let an admin change their own role', async () => {
    const token = await sails.helpers.security.createToken(admin.id);
    const res = await request.execute(sails.hooks.http.app)
      .put(`/api/users/${admin.id}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'Guest' });

    res.should.have.status(400);
  });
});
