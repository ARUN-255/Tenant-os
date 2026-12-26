// Role model: Defines company-specific roles with permissions and system-role status. Written by Sonika.
const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
{
    name:{
        type:String,
        required:true,
        trim:true,
    },
    permissions:{
        type:[String],
        required:true,
        default:[],
    },

    isSystem:{
        type:Boolean,
        default:false,
    }
},
    {

        timestamps:true,

    }
    
);
roleSchema.index({name:1},{unique:true});

const getRoleModel = (connection) => {
    if(!connection){
        throw new Error('tenant database is required');
    }
    return connection.models.Role||connection.model("Role",roleSchema);
};

module.exports = getRoleModel;
