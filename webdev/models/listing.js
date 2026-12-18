const mongoose=require("mongoose")
const Schema=mongoose.Schema;
const review=require("./review.js");

const DEFAULT_IMG="https://en.wikipedia.org/wiki/Nature_photography"

const listingschema =new Schema({
    title: {
        type:String,
        required:true,
    },
    description: String,
    
    image: {
        filename: {
            type: String,
            default: "listingimage",
        },
        url: {
            type: String,
            default: DEFAULT_IMG,
            
        },
    },
    price:Number,
    location:String,
    country:String,
    reviews:[{
        type: Schema.Types.ObjectId,
        ref: "review"
    }],
    owner:[{
        type:Schema.Types.ObjectId,
        ref:"User",
    }],
    geometry:{
        type:{
            type:String,
            enum:["Point"],
            required:true,
        },
        coordinates:{
            type:[Number],
            required:true
        }
    }
});

listingschema.post("findOneAndDelete",async (listing)=>{
    if(listing){
        await review.deleteMany({ _id: { $in:listing.reviews}});
    }
    console.log("reviews deleted with listing");
})


const listing=mongoose.model("listing",listingschema);
module.exports= listing;
