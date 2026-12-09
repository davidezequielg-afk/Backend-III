import Product from '../models/Product.js';

const DEFAULT_PROJECTION = '-__v';

class ProductRepository {
    async create(data) {
        const product = new Product(data);
        return product.save();
    }
    async getAll(filter = {}, { skip, limit } = {}) {
        const [products, count] = await Promise.all([
            Product.find(filter)
                .select(DEFAULT_PROJECTION)
                .sort({ _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Product.countDocuments(filter)
        ]);
        return { items: products, total: count };
    }
    async getByName(name) {
        return Product.findOne({ name }).select(DEFAULT_PROJECTION).lean();
    }
    async getById(id) {
        return Product.findById(id).select(DEFAULT_PROJECTION).lean();
    }
    async update(id, data) {
        return Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    }
    async delete(id) {
        return Product.findByIdAndDelete(id);
    }
}

export default new ProductRepository();