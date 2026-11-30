
const amqp = require("amqplib");

let channel;

const QUEUE = "order_events";

const connectRabbitmq = async () => {
    try {
        const connection = await amqp.connect(
            process.env.RABBITMQ_URL
        );

        channel = await connection.createChannel();

        await channel.assertQueue(QUEUE, {
            durable: true
        });

        console.log("RabbitMQ connected successfully");
    }
    catch (err) {
        console.log("RabbitMQ connection failed:", err.message);
        throw err;
    }
};

const getChannel = () => {
    return channel;
};

module.exports = {
    connectRabbitmq,
    getChannel,
    QUEUE
};
