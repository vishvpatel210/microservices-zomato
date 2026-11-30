const { getChannel , QUEUE} = require("./connection");

const publisherOrderEvent = async (event)=>{
    try{
        const channel = getChannel();

        if(!channel){
            console.log("Rebbitmq channel is not available");
        }

        channel.sendToQueue(QUEUE,Buffer.from(JSON.stringify(event)),{persistent:true});

        console.log("order event published succesfully");
    }
    catch(err){
        console.log(err);
    }
}

module.exports = {publisherOrderEvent};