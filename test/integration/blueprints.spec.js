const chai = require('chai');
const { default: chaiHttp, request } = require('chai-http');

chai.should();
chai.use(chaiHttp);

describe('Blueprint routes', () => {
  it('should not expose the user model without a token', async () => {
    const list = await request.execute(sails.hooks.http.app).get('/user');
    list.should.have.status(404);

    const update = await request.execute(sails.hooks.http.app).patch('/user/1').send({ name: 'x' });
    update.should.have.status(404);
  });
});
