// Patient schema

const mongoose = require("mongoose");
const schema = mongoose.Schema;

const PatientSchema = new schema({
    name: {
        type : String,
        required: true,
    },
    image:{
        type:String,
        default:"https://tse3.mm.bing.net/th?id=OIF.n8JW6H%2fNWSRBVN%2bElWVZXg&pid=Api&P=0&h=220",
        set:(v)=>
            v==""?"https://tse3.mm.bing.net/th?id=OIF.n8JW6H%2fNWSRBVN%2bElWVZXg&pid=Api&P=0&h=220":v,
    },
    contact:{
        type:String,
    },
    blood_group :{
        type: String,
    },
    age:{
        type:String,
    },
    gender:{
        type:String,
    },
    location:{
        type: String,
    } ,

})

const Patient = mongoose.model("Patient",PatientSchema);
module.exports = Patient;