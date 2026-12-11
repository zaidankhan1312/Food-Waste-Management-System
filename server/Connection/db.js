import mongoose from "mongoose";
import 'dotenv/config'


const URL = process.env.MONGOURL


const Connectdb =async (req,res) =>{

try {
    mongoose.connect(URL)
    console.log("connection has been made")
    
} catch (error) {
    console.log(error);
    
}


}

export default Connectdb ;