const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js")
const ExpressError = require("../utils/ExpressError.js")
const { listingSchema, reviewSchema } = require("../schema.js")
const Listing = require("../models/listing.js")


const validateListing = (req, res, next) => {
    const { error, value } = listingSchema.validate(req.body, { abortEarly: false })
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",")
        throw new ExpressError(400, errMsg)
    } else {
        next()
    }

}


//Index Route
router.get("/", wrapAsync(async (req, res) => {
    const allListings = await Listing.find({})
    res.render("listings/index.ejs", {allListings})
}))


// New Route
router.get("/new", (req, res) => {
    res.render("listings/new.ejs")
})



// Show Route 
router.get("/:id", wrapAsync(async (req, res) => {
    let {id} = req.params
    const listing = await Listing.findById(id).populate("reviews")
    res.render("listings/show.ejs", { listing })
}))





//Create Route
router.post("/", validateListing, wrapAsync(async (req, res, next) => {
    
    const newListing = new Listing(value.listing)
    await newListing.save();
    res.redirect("/listings")
}))

//Edit Route
router.get("/:id/edit", wrapAsync(async(req, res) => {
    let {id} = req.params
    const listing = await Listing.findById(id)
    res.render("listings/edit.ejs", { listing })
}))

//update route
router.put("/:id", validateListing, wrapAsync(async (req, res) => {
    
    let { id } = req.params
    await Listing.findByIdAndUpdate(id, { ...req.body.listing })
    res.redirect(`/listings/${id}`)
}))

//Delete Route
router.delete("/:id", wrapAsync(async (req, res) => {
    let { id } = req.params
    let Deleted_content= await Listing.findByIdAndDelete(id)
    console.log(Deleted_content)
    res.redirect("/listings")
}))

module.exports = router;