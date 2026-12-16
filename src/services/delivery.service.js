import deliveryRepository from '../repositories/delivery.repository.js';
import { AppError } from '../errors/AppError.js';
import { DELIVERY_STATUS, RECEIPT_DOCUMENT_TYPE, USER_ROLES } from '../constants/index.js';
import { buildFileMetadata, removeFile } from '../utils/file.utils.js';
import logger from '../config/logger.js';
import { parsePagination, buildPagination, pickFilters } from '../utils/pagination.util.js';
import orderRepository from '../repositories/order.repository.js';
import userRepository from '../repositories/user.repository.js';

class DeliveryService {
    async createDelivery({ order, courier }) {
        if (!order) {
            throw new AppError('VALIDATION_ERROR');
        }
        const existingOrder = await orderRepository.getById(order);
        if (!existingOrder) {
            throw new AppError('ORDER_NOT_FOUND');
        }
        if (courier) {
            const user = await userRepository.getById(courier);
            if (!user) {
                throw new AppError('USER_NOT_FOUND');
            }
            if (user.role !== USER_ROLES.COURIER) {
                throw new AppError('VALIDATION_ERROR');
            }
        }
        return deliveryRepository.create({ order, courier });
    }
    async getAllDeliveries(query = {}) {
        const { page, limit, skip } = parsePagination(query);
        const filters = pickFilters(query, ['status']);
        const { items, total } = await deliveryRepository.getAll(filters, { skip, limit });
        const pagination = buildPagination({ page, limit, total });
        return { items, pagination };
    }   

    async getDeliveryById(id) {
        const delivery = await deliveryRepository.getById(id);
        if (!delivery) {
            throw new AppError('DELIVERY_NOT_FOUND');
        }
        return delivery;
    }

    async updateDeliveryStatus(id, status) {
        if (!Object.values(DELIVERY_STATUS).includes(status)) {
            throw new AppError('INVALID_STATUS');
        }
        const updatedDelivery = await deliveryRepository.update(id, { status });
        if (!updatedDelivery) {
            throw new AppError('DELIVERY_NOT_FOUND');
        }
        return updatedDelivery;
    }
    async deleteDelivery(id) {
        const deletedDelivery = await deliveryRepository.delete(id);
        if (!deletedDelivery) {
            throw new AppError('DELIVERY_NOT_FOUND');
        }
        return deletedDelivery;
    }
    async addReceipt(deliveryId, file) {
        if (!file) {
            throw new AppError('FILE_REQUIRED');
        }
        try {
            const delivery = await deliveryRepository.getById(deliveryId);
            if (!delivery) {
                throw new AppError('DELIVERY_NOT_FOUND');
            }
            const updatedDelivery = await deliveryRepository.addReceipt(deliveryId, buildFileMetadata(file, RECEIPT_DOCUMENT_TYPE));
            logger.info(`Comprobante asociado a la entrega ${deliveryId}: archivo ${file.filename} (${file.size} bytes)`);
            return updatedDelivery;
        } catch (error) {
            await removeFile(file.path);
            if (error instanceof AppError || error.name === 'CastError') {
                throw error;
            }
            logger.error(`Error al guardar el comprobante de la entrega ${deliveryId}: ${error.stack}`);
            throw new AppError('FILE_SAVE_FAILED');
        }
    }

}

export default new DeliveryService();