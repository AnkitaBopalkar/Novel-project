const express = require("express");
const {
  getAllNovels,
  getNovelById,
  createNovel,
  updateNovel,
  deleteNovel,
} = require("../controllers/novelController");

const router = express.Router();

router.get("/", getAllNovels);
router.get("/:id", getNovelById);
router.post("/", createNovel);
router.put("/:id", updateNovel);
router.delete("/:id", deleteNovel);

module.exports = router;
