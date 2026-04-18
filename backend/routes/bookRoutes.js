const express = require("express");
const {
  searchBooks,
  getPlatformPriceComparisons,
} = require("../controllers/bookController");

const router = express.Router();

router.get("/search", searchBooks);
router.get("/compare-prices", getPlatformPriceComparisons);

module.exports = router;
