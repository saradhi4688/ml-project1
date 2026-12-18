const express=require("express");
const mongoose=require("mongoose");
const app=express()

const MONGO_URL="mongodb://127.0.0.1:27017/test";
const listing=require("../models/listing.js");
const initdata=require("./data.js");



main().then(() => { console.log("connected to db")});



async function main() {
    await mongoose.connect(MONGO_URL);
}

const initdb= async()=>{
    await listing.deleteMany({});
    initdata.data=initdata.data.map((obj)=>({
        ...obj,
        owner:"6ae6f44fd8481dbfa5d02684",
    }));
    await listing.insertMany(initdata.data);
}

initdb();