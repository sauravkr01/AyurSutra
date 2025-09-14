// Server entry point

const express  = require("express");
const app = express();
const monogoose = require("mongoose");
const Patient = require("./models/Patient");

const MONGO_URL =  'mongodb://127.0.0.1/Ayursutra';

main()
.then(()=>{
    console.log("connection is established")
}).catch((e)=>{
    console.log(e)
})

async function main() {
    await monogoose.connect(MONGO_URL);
}

