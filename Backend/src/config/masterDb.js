const mongoose=require('mongoose'); 

let masterConnection = null;

const connectMasterDb = async () => {
    try{
        if (masterConnection && masterConnection.readyState === 1) {
          return masterConnection;
       }
         const uri = process.env.MONGO_URI;
        const dbName = process.env.MASTER_DB_NAME||"tenanantos_master";

        if(!uri){
            throw new Error("MONGO_URI is not defined in the environment variables");
        }

        if(!dbName){
            throw new Error("MASTER_DB_NAME is not defined in the environment variables");
        }

        masterConnection = mongoose.createConnection(uri,{dbName,maxPoolSize:10,serverSelectionTimeoutMS:10000});

        await masterConnection.asPromise();

        console.log(
            `Master Database Connected: ${dbName}`
        );

        return masterConnection;
    }
    catch(err){
        console.error("Error connecting to the master database:", err.message);
        masterConnection = null;
        throw err;
    }
    
};

const getMasterDB = () => {
    if (!masterConnection || masterConnection.readyState !== 1) {
        throw new Error("Master Database is not connected");
    }

    return masterConnection;
};

module.exports = { connectMasterDb, getMasterDB };