const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {

    test('Viewing one stock: GET request to /api/stock-prices/', function (done) {
        chai.request(server)
            .get('/api/stock-prices')
            .query({ stock: 'goog' })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.stockData.stock, 'GOOG');
                assert.property(res.body.stockData, 'price');
                done();
            });
    });

    test('Viewing one stock and liking it: GET request to /api/stock-prices/', function (done) {
        chai.request(server)
            .get('/api/stock-prices')
            .query({ stock: 'aapl', like: true })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.stockData.likes, 1);
                done();
            });
    });

    test('Viewing the same stock and liking it again: GET request to /api/stock-prices/', function (done) {
        chai.request(server)
            .get('/api/stock-prices')
            .query({ stock: 'aapl', like: true })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.stockData.likes, 1); // Should still be 1 due to same IP
                done();
            });
    });

    test('Viewing two stocks: GET request to /api/stock-prices/', function (done) {
        chai.request(server)
            .get('/api/stock-prices')
            .query({ stock: ['msft', 'amzn'] })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.isArray(res.body.stockData);
                assert.property(res.body.stockData[0], 'rel_likes');
                done();
            });
    });

    test('Viewing two stocks and liking them: GET request to /api/stock-prices/', function (done) {
        chai.request(server)
            .get('/api/stock-prices')
            .query({ stock: ['tsla', 'meta'], like: true })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.body.stockData[0].rel_likes, 0);
                done();
            });
    });

});