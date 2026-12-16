import DeliveryService from '../services/delivery.service.js';
import { HTTP_STATUS, RESPONSE_STATUS } from '../constants/index.js';

export const createDeliveryController = async (req, res, next) => {
    try {
        const { order, courier } = req.body || {};
        const delivery = await DeliveryService.createDelivery({ order, courier });
        res.status(HTTP_STATUS.CREATED).json({
            status: RESPONSE_STATUS.SUCCESS,
            data: delivery
        });
    } catch (error) {
        next(error);
    }
};

export const getAllDeliveriesController = async (req, res, next) => {
    try {
        const { items, pagination } = await DeliveryService.getAllDeliveries(req.query);
        res.status(HTTP_STATUS.OK).json({ 
            status: RESPONSE_STATUS.SUCCESS, 
            data: items, pagination 
        });
    } catch (error) {
        next(error);
    }
};  

export const getDeliveryByIdController = async (req, res, next) => {
    try {
        const delivery = await DeliveryService.getDeliveryById(req.params.id);
        res.status(HTTP_STATUS.OK).json({
            status: RESPONSE_STATUS.SUCCESS,
            data: delivery
        });
    } catch (error) {
        next(error);
    }
};

export const updateDeliveryStatusController = async (req, res, next) => {
    try {
        const { status } = req.body || {};
        const updatedDelivery = await DeliveryService.updateDeliveryStatus(req.params.id, status);
        res.status(HTTP_STATUS.OK).json({
            status: RESPONSE_STATUS.SUCCESS,
            data: updatedDelivery
        });
    } catch (error) {
        next(error);
    }
};

export const uploadDeliveryReceiptController = async (req, res, next) => {
    try {
        const delivery = await DeliveryService.addReceipt(req.params.id, req.file);
        res.status(HTTP_STATUS.CREATED).json({
            status: RESPONSE_STATUS.SUCCESS,
            data: delivery
        });
    } catch (error) {
        next(error);
    }
};

export const deleteDeliveryController = async (req, res, next) => {
    try {
        const delivery = await DeliveryService.deleteDelivery(req.params.id);
        res.status(HTTP_STATUS.OK).json({ status: RESPONSE_STATUS.SUCCESS, data: delivery });
    } catch (error) {
        next(error);
    }
};