import dotenv from 'dotenv'
import getdata from './db/index.js'
import { app } from './app.js'

dotenv.config({
    path:'./.env'

})

getdata()

.then(()=>{
    app.listen(process.env.PORT || 8000,()=>{
        console.log(`Server is running at port:${process.env.PORT}`);
        
    })
})

.catch((err)=>{
    console.log("database connection error");
    
})