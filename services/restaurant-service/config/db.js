const mongoose = require("mongoose");

const connectDB = ()=>{
    try{
        mongoose.connect("mongodb://localhost:27017/restaurant")
        .then(()=> console.log("database connected succesfully"))
        .catch((err)=> console.log(err))
    }
    catch(err){
        console.log(err);
    }
}

module.exports = connectDB;