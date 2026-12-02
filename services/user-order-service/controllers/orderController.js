
const { pool } = require("../config/db");

const { publisherOrderEvent } = require("../rabbitmq/publisher");

// =====================================
// CREATE ORDER
// =====================================
const createOrder = async (req, res) => {
    try {
        const {
            restaurantId,
            items,
            totalAmount,
            deliveryAddress
        } = req.body;

        // Validate request
        if (
            !restaurantId ||
            !Array.isArray(items) ||
            items.length === 0 ||
            totalAmount === undefined ||
            !deliveryAddress
        ) {
            return res.status(400).json({
                message: "restaurantId, items, totalAmount and deliveryAddress are required"
            });
        }

        // Save order in PostgreSQL
        const result = await pool.query(
            `
            INSERT INTO orders
            (
                user_id,
                restaurant_id,
                items,
                total_amount,
                delivery_address
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
            `,
            [
                req.user.id,
                restaurantId,
                JSON.stringify(items),
                totalAmount,
                deliveryAddress
            ]
        );

        const order = result.rows[0];

        let eventPublished = false;

        try {
            await publisherOrderEvent({
                type: "order.created",
                orderId: order.id,
                userId: order.user_id,
                restaurantId: order.restaurant_id,
                items: order.items,
                totalAmount: order.total_amount,
                deliveryAddress: order.delivery_address
            });

            eventPublished = true;
        } catch (error) {
            console.error("Publish order.created failed:", error.message);
        }

        return res.status(201).json({
            message: "Order created successfully",
            order,
            eventPublished
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// GET MY ORDERS
// =====================================
const getOrders = async (req, res) => {
    try {
        const result = await pool.query(
            `
            SELECT
                id,
                restaurant_id,
                items,
                total_amount,
                delivery_address,
                status,
                created_at
            FROM orders
            WHERE user_id = $1
            ORDER BY created_at DESC
            `,
            [req.user.id]
        );

        return res.status(200).json({
            message: "Orders fetched successfully",
            orders: result.rows
        });

    } catch (error) {
        console.error("Get orders error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// GET SINGLE ORDER
// =====================================
const getOrderById = async (req, res) => {
    try {
        const result = await pool.query(
            `
            SELECT
                id,
                restaurant_id,
                items,
                total_amount,
                delivery_address,
                status,
                created_at
            FROM orders
            WHERE id = $1 AND user_id = $2
            `,
            [
                req.params.id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        return res.status(200).json({
            order: result.rows[0]
        });

    } catch (error) {
        console.error("Get single order error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// CANCEL ORDER
// =====================================
const cancelOrder = async (req, res) => {
    try {
        // Find order belonging to logged-in user
        const existing = await pool.query(
            `
            SELECT *
            FROM orders
            WHERE id = $1 AND user_id = $2
            `,
            [
                req.params.id,
                req.user.id
            ]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const order = existing.rows[0];

        // Only PLACED orders can be cancelled
        if (order.status !== "PLACED") {
            return res.status(400).json({
                message: "Only PLACED orders can be cancelled"
            });
        }

        // Update order status
        const result = await pool.query(
            `
            UPDATE orders
            SET status = 'CANCELLED'
            WHERE id = $1 AND user_id = $2
            RETURNING *
            `,
            [
                req.params.id,
                req.user.id
            ]
        );

        const updatedOrder = result.rows[0];

        let eventPublished = false;

        try {
            await publisherOrderEvent({
                type: "order.cancelled",
                orderId: updatedOrder.id,
                userId: updatedOrder.user_id,
                restaurantId: updatedOrder.restaurant_id
            });

            eventPublished = true;
        } catch (error) {
            console.error("Publish order.cancelled failed:", error.message);
        }

        return res.status(200).json({
            message: "Order cancelled successfully",
            order: updatedOrder,
            eventPublished
        });

    } catch (error) {
        console.error("Cancel order error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// EXPORT CONTROLLERS
// =====================================
module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    cancelOrder
};
