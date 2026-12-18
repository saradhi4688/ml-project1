const express=require("express");
const router= express.Router();
const wrapasync=require("../utils/wrapasync.js");
const {listingSchema}=require("../schema.js");

const ExpressErrors=require("../utils/ExpressErrors.js");
const listing=require("../models/listing.js");
const passport=require("passport");
const { isloggedin,isowner } = require("../middleware.js");
const multer=require('multer')
const {storage}=require("../cloudconfig.js");
const upload=multer({storage})
const mbxgeocoding=require("@mapbox/mapbox-sdk/services/geocoding");
const maptoken=process.env.MAP_TOKEN;
const geocodingclient=mbxgeocoding({accessToken:maptoken});

const setListingImage=(req,res,next)=>{
if(req.file){
    req.body.list=req.body.list || {};
    req.body.list.image={
        filename:req.file.filename,
        url:req.file.path,
    };
}else if(req.listing){
    req.body.list=req.body.list || {};
    req.body.list.image={
        filename:req.listing.image.filename,
        url:req.listing.image.url,
    };
}
next();
}

const validatelisting=(req,res,next)=>{
const {error}=listingSchema.validate(req.body);
if(error){
   throw new ExpressErrors(400,error.details.map(detail=>detail.message).join(", "));

}
else{
   next();
}
}


router.get('/', wrapasync(async(req,res) =>{
     const alllistings=await listing.find({})
     res.render("index",{alllistings});
 }));

router.get("/new",isloggedin,wrapasync(async(req,res)=>{
    res.render("new");
 }));

router.get("/:id", wrapasync(async(req,res)=>{
let {id}=req.params;
const foundListing=await listing.findById(id).populate({path:"reviews",populate: {path:"author",},}).populate("owner");
if(!foundListing){
    req.flash("error","listing not found");
    return res.redirect("/listing");
}
res.render('show',{listing: foundListing});
 }));


 //create new listing
router.post("/",isloggedin,upload.single('list[image]'),setListingImage,validatelisting,wrapasync(async(req,res)=>{
    
   let coordinates= await geocodingclient.forwardGeocode({
      query: req.body.list.location,
      limit:1,
      })
      .send();
      
   const newlisting=new listing(req.body.list);
    newlisting.owner=req.user._id;
    newlisting.geometry=coordinates.body.features[0].geometry;
    await newlisting.save();
    req.flash("success","new listing added");
    res.redirect("/listing")
 }));

router.get("/:id/edit",isloggedin,isowner,wrapasync(async(req,res)=>{
    let {id}=req.params;
    const findlisting=await listing.findById(id);
    res.render("edit",{listing: findlisting});
 }));
 
router.put("/:id",isloggedin,isowner,upload.single('list[image]'),setListingImage,validatelisting,wrapasync(async(req,res)=>{
    let {id}=req.params;
    await listing.findByIdAndUpdate(id,{...req.body.list});
    res.redirect(`/listing/${id}`);
    req.flash("success","listing updated");
    console.log("updated !!");
 }));

router.delete("/:id",isloggedin ,wrapasync(async(req,res)=>{
    let{id}=req.params;
    await listing.findByIdAndDelete(id);
    console.log("item deleted");
    req.flash("success","listing deleted");
    res.redirect("/listing");
 }));


 module.exports =router;