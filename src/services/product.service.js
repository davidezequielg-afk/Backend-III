import productRepository from '../repositories/product.repository.js';
import  { PRODUCTS_STATUS } from '../constants/index.js';
import { AppError } from '../errors/AppError.js';
import { parsePagination, buildPagination, pickFilters } from '../utils/pagination.util.js';

const statusFromStock = (stock) =>
    stock > 0 ? PRODUCTS_STATUS.AVAILABLE : PRODUCTS_STATUS.OUT_OF_STOCK;

class ProductService {
    async createProduct(data) {
        const existingProduct = await productRepository.getByName(data.name);
        if (existingProduct) {
            throw new AppError('PRODUCT_ALREADY_EXISTS');
        }
        return productRepository.create({ ...data, status: statusFromStock(data.stock ?? 0) });
    }

    async getAllProducts(query = {}) {
        const { page, limit, skip } = parsePagination(query);
        const filters = pickFilters(query, ['name']);
        const { items, total } = await productRepository.getAll( { ...filters, status: PRODUCTS_STATUS.AVAILABLE }, { skip, limit }         );
        return { items, pagination: buildPagination({ page, limit, total }) };
    }

    async getProductById(id) {
        const product = await productRepository.getById(id);
        if (!product) {
            throw new AppError('PRODUCT_NOT_FOUND');
        }
        return product;
    }

    async updateProduct(id, data) {
        const changesProduct = data.stock !== undefined ? { ...data, status: statusFromStock(data.stock) } : { ...data };
        const updatedProduct = await productRepository.update(id, changesProduct);
        if (!updatedProduct) {
            throw new AppError('PRODUCT_NOT_FOUND');
        }
        return updatedProduct;
    }

    async deleteProduct(id) {
        const deletedProduct = await productRepository.delete(id);
        if (!deletedProduct) {
            throw new AppError('PRODUCT_NOT_FOUND');
        }
        return deletedProduct;
    }
}

export default new ProductService();