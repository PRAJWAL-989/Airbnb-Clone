const express = require("express");
const app = express();
const path = require("path")
const methodOverride = require("method-override")

const mongoose = require("mongoose");
const Listing = require("./models/listing.js")

const ejsMate = require("ejs-mate")

const wrapAsync = require("./utils/wrapAsync.js")
const ExpressError = require("./utils/ExpressError.js")
const { listingSchema, reviewSchema } = require("./schema.js")
const Review = require("./models/review.js");
const { request } = require("http");

app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))

app.use(methodOverride("_method"))
app.engine('ejs', ejsMate)

app.use(express.urlencoded({extended: true}))
app.use(express.json());

app.use(express.static(path.join(__dirname, "/public")))

const MONGO_URL = "mongodb://localhost:27017/wanderlust";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });


async function main() {
    await mongoose.connect(MONGO_URL)
}

app.get("/", (req, res) => {
  res.send("hi , i am root!!");
});



const validateListing = (req, res, next) => {
    const { error, value } = listingSchema.validate(req.body, { abortEarly: false })
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",")
        throw new ExpressError(400, errMsg)
    } else {
        next()
    }

}

const validateReview = (req, res, next) => {
    const { error, value } = reviewSchema.validate(req.body, { abortEarly: false })
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",")
        throw new ExpressError(400, errMsg)
    } else {
        next()
    }

}



//Index Route
app.get("/listings", wrapAsync(async (req, res) => {
    const allListings = await Listing.find({})
    res.render("listings/index.ejs", {allListings})
}))


// New Route
app.get("/listings/new", (req, res) => {
    res.render("listings/new.ejs")
})



// Show Route 
app.get("/listings/:id", wrapAsync(async (req, res) => {
    let {id} = req.params
    const listing = await Listing.findById(id).populate("reviews")
    res.render("listings/show.ejs", { listing })
}))


//Create Route
app.post("/listings", validateListing, wrapAsync(async (req, res, next) => {
    
    const newListing = new Listing(value.listing)
    await newListing.save();
    res.redirect("/listings")
}))

//Edit Route
app.get("/listings/:id/edit", wrapAsync(async(req, res) => {
    let {id} = req.params
    const listing = await Listing.findById(id)
    res.render("listings/edit.ejs", { listing })
}))

//update route
app.put("/listings/:id", validateListing, wrapAsync(async (req, res) => {
    
    let { id } = req.params
    await Listing.findByIdAndUpdate(id, { ...req.body.listing })
    res.redirect(`/listings/${id}`)
}))

//Delete Route
app.delete("/listings/:id", wrapAsync(async (req, res) => {
    let { id } = req.params
    let Deleted_content= await Listing.findByIdAndDelete(id)
    console.log(Deleted_content)
    res.redirect("/listings")
}))

//reviews---------------
//Post Route
app.post("/listings/:id/reviews", validateReview, wrapAsync(async(req, res) => {
    let listing = await Listing.findById(req.params.id)
    let newReview = new Review(req.body.review)

    listing.reviews.push(newReview)
    await newReview.save()
    await listing.save()

    res.redirect(`/listings/${listing._id}`)
}))

//Delete Review Route
app.delete("/listings/:id/reviews/:reviewId", wrapAsync(async (req, res) => {
    let { id, reviewId } = req.params;

    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } })
    await Review.findByIdAndDelete(reviewId);

    res.redirect(`/listings/${id}`)
}))

// app.get("/testlisting", async (req, res) => {
//     let sampleListing = new Listing({
//         title: "My new Villa",
//         description: "By the beach",
//         price: 1200,
//         location: "Calanfute, Goa",
//         country: "India",
//     })

//     await sampleListing.save()
//     console.log("sample was saved");
//     res.send("sucessfull testing")
    

// })

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!!"))
})


app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("listings/error.ejs", {err});
})


app.listen(8080, () => {
  console.log("Server is running on port 8080");
});
