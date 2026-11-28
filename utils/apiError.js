class APIerror extends Error{
    constructor(
        statusCode,
        messege="something went Wrong",
        error=[],
        statck=""
    ){super(messege) 
        this.statusCode=statusCode
    this.data=null 
    this.message=messege
    this.success=false
    this.error=error 
if(statck){
    this.stack=statck
}else{
    Error.captureStackTrace(this, this.constructor)
}}
        
}

export {APIerror}