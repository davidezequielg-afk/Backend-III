import { expect } from "chai";
import { api, connectTestDB, clearDB, disconnectTestDB } from "./helpers.js";

describe('Products', () => {
    before(connectTestDB);
    beforeEach(clearDB);
    after(async () => {
        await clearDB();
        await disconnectTestDB();
    });

const createProduct = async (name = 'Teclado', stock = 5) => {
    const res = await api.post('/api/products').send({ name, price: 100, stock });
    return res.body.data;
};

    describe('POST /api/products', () => {
        it('devuelve 201 si se crea un producto', async () => {
            const res = await api.post('/api/products').send({ name: 'Teclado', price: 100, stock: 5 });
            expect(res.status).to.equal(201);
            expect(res.body).to.have.property('status', 'success');
            expect(res.body.data).to.have.property('name', 'Teclado');
            expect(res.body.data).to.have.property('status', 'available');
        });
        it('devuelve 409 PRODUCT_ALREADY_EXISTS si el nombre ya existe', async () => {
            await createProduct('Teclado');
            const res = await api.post('/api/products').send({ name: 'Teclado', price: 100, stock: 5 });
            expect(res.status).to.equal(409);
            expect(res.body).to.have.property('code', 'PRODUCT_ALREADY_EXISTS');
        });
    });

    describe('GET /api/products', () => {
        it('lista los productos con la paginación', async () => {
            await createProduct('Teclado');
            await createProduct('Mouse');
            const res = await api.get('/api/products');
            expect(res.status).to.equal(200);
            expect(res.body.data).to.be.an('array').with.lengthOf(2);
            expect(res.body.data[0]).to.have.property('name', 'Mouse');
            expect(res.body.pagination).to.deep.equal({
                page: 1, limit: 10, total: 2, totalPages: 1, hasNextPage: false, hasPrevPage: false
            });
        });
        it('no lista los productos sin stock', async () => {
            await createProduct('Teclado', 5);
            await createProduct('Mouse', 0);
            const res = await api.get('/api/products');
            expect(res.status).to.equal(200);
            expect(res.body.data).to.have.lengthOf(1);
            expect(res.body.data[0]).to.have.property('name', 'Teclado');
        });
        it('devuelve 400 INVALID_PAGINATION si el limite supera el maximo', async () => {
            const res = await api.get('/api/products?limit=101');
            expect(res.status).to.equal(400);
            expect(res.body).to.have.property('code', 'INVALID_PAGINATION');
        });
        it('devuelve 400 INVALID_FILTERS si el filtro intenta usar un operador', async () => {
            const res = await api.get('/api/products?name[$ne]=x');
            expect(res.status).to.equal(400);
            expect(res.body).to.have.property('code', 'INVALID_FILTERS');
        });
    });
});