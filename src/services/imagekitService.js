const imagekit = require("../config/imagekit");


const uploadImage = async (file)=>{

    console.log("Uploading file:", file.originalname);


    const result = await imagekit.upload({

        file: file.buffer,

        fileName: file.originalname,

        folder:"/users"

    });


    console.log("ImageKit upload success");


    return result.url;

};


module.exports = uploadImage;