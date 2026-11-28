import dotenv from 'dotenv'
import getdata from './db/index.js'

dotenv.config({
    path:'./.env'

})

getdata()