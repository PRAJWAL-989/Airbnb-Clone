require("dotenv").config();

const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const mongoose = require("mongoose")
const initData = require("./data.js")
const Listing = require("../models/listing.js")


const MONGO_URL = process.env.ATLASDB_URL;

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

const initDB = async () => {
    await Listing.deleteMany({})
    initData.data = initData.data.map((obj) => ({ ...obj, owner: "6b25662c1e8f707da5d2f02e"}))
    await Listing.insertMany(initData.data)
    console.log("data was initialized")
}

initDB();