const express=require("express");
const router= express.Router();
const wrapasync=require("../utils/wrapasync.js");
const user=require("../models/user.js");
const passport=require("passport");
const {saveRedirecturl}=require("../middleware.js");


router.get("/signup",(req,res)=>{
    res.render("users");
})

router.post("/signup",wrapasync(async(req,res,next)=>{
    try{
        const {email,username,password}=req.body;
        const newuser=new user({email,username});
        const regUser=await user.register(newuser,password);
        return req.login(regUser,(err)=>{
            if(err){
                return next(err);
            }
            req.flash("success","welcome to the app");
            return res.redirect("/listing");
        })
    }   
    catch(e){
        console.error("Signup failed:",e);
        req.flash("error",e.message);
        return res.redirect("/signup");
    }
}));


router.get("/login",(req,res)=>{
    res.render("login");
})

router.post("/login",saveRedirecturl,passport.authenticate("local",{failureRedirect:"/login",failureFlash:true}),(req,res)=>{
req.flash("success","welcoooooooome");
let redirecturl= res.locals.redirectUrl || "/listing";
delete req.session.redirectUrl;

res.redirect(redirecturl);
})

router.get("/logout",(req,res)=>{
req.logout((err)=>{
if(err){
    next(err);
}
req.flash("success","logged out successfully");
res.redirect("/listing");
})
})
    


module.exports=router;