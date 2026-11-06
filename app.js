const express = require("express");
const app = express();
const path = require("path")
const methodOverride = require("method-override")
const mongoose = require("mongoose");
const ejsMate = require("ejs-mate")
const ExpressError = require("./utils/ExpressError.js")
const Review = require("./models/review.js");
const { request } = require("http");
const MONGO_URL = "mongodb://localhost:27017/wanderlust";
const listings = require("./routes/listing.js");
const review = require("./routes/review.js");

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

app.use("/listings", listings)

app.use("/listings/:id/reviews", review)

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
