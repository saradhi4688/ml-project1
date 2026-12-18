const listing=require("./models/listing");
const review=require("./models/review");

module.exports.isloggedin=(req,res,next)=>{
    if(!req.isAuthenticated()){
      req.session.redirectUrl=req.originalUrl;
      req.flash("error","login required");
      return res.redirect("/login");
   }
   next();
};

module.exports.saveRedirecturl=(req,res,next)=>{
   if(req.session.redirectUrl){
      res.locals.redirectUrl = req.session.redirectUrl;
      
   }
   next();
};

module.exports.isowner=async(req,res,next)=>{
   const {id}=req.params;
   const foundListing=await listing.findById(id);
   if(!foundListing){
      req.flash("error","listing not found");
      return res.redirect("/listing");
   }
   if(!req.user || !foundListing.owner.some(ownerId=>ownerId.equals(req.user._id))){
      req.flash("error","you are not authorized to do this");
      return res.redirect(`/listing/${id}`);

   }
   req.listing=foundListing;
   next();
}


module.exports.isauthor=async(req,res,next)=>{
   let{id,reviewId}=req.params;
   let foundreview=await review.findById(reviewId);
   if(    !foundreview.author.equals(res.locals.currentuser._id)){
      req.flash("error","you are not authorized to do this");
      return res.redirect(`/listing/${id}`);
   }
   next();
}