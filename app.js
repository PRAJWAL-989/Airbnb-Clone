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

const MONGO_URL = "mongodb://localhost:27017/wanderlust";

const listings = require("./routes/listing.js")

app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))

app.use(methodOverride("_method"))
app.engine('ejs', ejsMate)

app.use(express.urlencoded({extended: true}))
app.use(express.json());

app.use(express.static(path.join(__dirname, "/public")))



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





const validateReview = (req, res, next) => {
    const { error, value } = reviewSchema.validate(req.body, { abortEarly: false })
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",")
        throw new ExpressError(400, errMsg)
    } else {
        next()
    }

}

app.use("/listings", listings)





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
