import mongoose from "mongoose";
export const connectDB=async()=>{
    await mongoose.connect('mongodb+srv://abinayabalachandar_db_user:taskflow26@cluster0.zy5cjvk.mongodb.net/Taskflow').then(()=>console.log('DB CONNECTED'));
}