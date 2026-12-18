const express=require("express");
const mongoose=require("mongoose");
const app=express()
const path=require("path");
const MONGO_URL="mongodb://127.0.0.1:27017/test";
if(process.env.NODE_ENV!=="production"){
    require("dotenv").config();
}



const { setgroups } = require("process");
const methodOverride = require('method-override');
const engine=require('ejs-mate');
const wrapasync=require("./utils/wrapasync.js");
const ExpressErrors=require("./utils/ExpressErrors.js");
const flash=require("connect-flash");
const passport=require("passport");
const localstrategy=require("passport-local");
const user=require("./models/user.js");

const reviewsrouter=require("./routes/review.js");
const listingsrouter=require("./routes/listing.js");
const userrouter=require("./routes/user.js");
const session=require("express-session");
app.use(express.urlencoded({ extended: true }));



main().then(() => {
    console.log("connected to db");
    app.listen(3000,()=> console.log("listening"));
}).catch((err) => {
    console.error("Failed to connect to database:", err);
    process.exitCode = 1;
});
async function main() {
    await mongoose.connect(MONGO_URL);
    
}

app.get('/',wrapasync(async(req,res)=>{
    res.redirect("/listing");
 console.log("went to root")}));



const sessionop={
  secret:"sixseven",
  resave:false,
  saveUninitialized:true,
  cookie:{
    expires:Date.now()+1000*60*60*24*7,
    age:1000*60*60*24*7,
    httpOnly:true,

  },

};
app.use(session(sessionop));
app.use(flash())

app.use(passport.initialize());
app.use(passport.session());
passport.use(new localstrategy(user.authenticate()));
passport.serializeUser(user.serializeUser());
passport.deserializeUser(user.deserializeUser());




app.use((req,res,next)=>{
  res.locals.success=req.flash("success");
  res.locals.error=req.flash("error");
  res.locals.currentuser=req.user;
  next();
})

app.get("/demouser",async(req,res)=>{
  let fakeuser=new user({
    email:"user@gmail.com",
    username:"user1",
  });
  let registereduser=await user.register(fakeuser,"password");
  res.send(registereduser);
  console.log("demouser created");
})








app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(methodOverride("_method"));
app.engine('ejs',engine);
app.use(express.static(path.join(__dirname,'public')))
app.use('/validation', express.static(path.join(__dirname, 'utils', 'validation')))


app.use("/listing",listingsrouter);
app.use("/listing/:id/reviews",reviewsrouter);
app.use("/",userrouter);







 
 app.use(wrapasync(async(req,res,next)=>{
   next(new ExpressErrors(404,"page not found"));
 }));

app.use((err,req,res,next)=>{
   let {statusCode=500,message="Internal Server Error"}=err;
   res.status(statusCode).send(message);
 });