const { getChannel , QUEUE} = require("./connection");

const publisherOrderEvent = async (event)=>{
    const channel = getChannel();

    if(!channel){
        throw new Error("RabbitMQ channel is not available");
    }

    channel.sendToQueue(QUEUE,Buffer.from(JSON.stringify(event)),{persistent:true});

    console.log("order event published succesfully");
}

module.exports = {publisherOrderEvent};
