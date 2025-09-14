const express = require("express");
const app = express();
const monogoose = require("mongoose");
const MONGO_URL =  'mongodb://127.0.0.1/Ayursutra';
const Patient = require("./models/Patient")

main()
.then(()=>{
    console.log("connected to DB")
})
.catch(()=>{
    console.log("error detected")
})

async function main() {
    await monogoose.connect(MONGO_URL);
}

app.get("/testPatient",async(req,res)=>{
    let samplePatient = new Patient({
        name:"disha patani",
    contact:"6202285568",
    blood_group:"B+",
    gender:"female",
    age:"23",
    location:"navi mumbai (east goregaon)"
    })
    await samplePatient.save();
    console.log("sample was saved");
    res.send("successful testing")
});

app.get("/",(req,res)=>{
    res.send("Ayurutra")
})

app.listen("8080",()=>{
    console.log("server is listining to the port")
})

