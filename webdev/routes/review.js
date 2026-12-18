const express=require("express");
const router= express.Router({ mergeParams: true });
const wrapasync=require("../utils/wrapasync.js");

const{reviewschema}=require("../schema.js");
const ExpressErrors=require("../utils/ExpressErrors.js");
const review=require("../models/review.js");
const listing=require("../models/listing.js");
const { isloggedin,isauthor } = require("../middleware.js");

const validatereview=(req,res,next)=>{
const {error}=reviewschema.validate(req.body);
if(error){
   throw new ExpressErrors(400,error.details.map(detail=>detail.message).join(", "));

}
else{
   next();
}
}

//reviews-post
 router.post("/",isloggedin,validatereview,wrapasync(async(req,res)=>{
  let foundlisting=await listing.findById(req.params.id);
  let newreview=new review(req.body.review);
  newreview.author=req.user._id;

  foundlisting.reviews.push(newreview);

  await newreview.save();
  await foundlisting.save();
  console.log("reviews-post-request-executed");

res.redirect(`/listing/${foundlisting._id}`); 
}));


//delete review
router.delete("/:reviewId",isloggedin,isauthor,wrapasync(async(req,res)=>{
   let{id,reviewId}=req.params;
   await listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
   await review.findByIdAndDelete(reviewId)
   res.redirect(`/listing/${id}`);
   console.log("an review deleted");

}));

module.exports = router;