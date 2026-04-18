const novels = require("../data/novels");

const getAllNovels = (req, res) => {
  res.status(200).json(novels);
};

const getNovelById = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const novel = novels.find((item) => item.id === id);

    if (!novel) {
      return res.status(404).json({ message: "Novel not found" });
    }

    return res.status(200).json(novel);
  } catch (error) {
    return next(error);
  }
};

const createNovel = (req, res, next) => {
  try {
    const { title, category, price, image, rating, tag } = req.body;

    if (!title || String(title).trim() === "") {
      return res.status(400).json({ message: "Title is required" });
    }

    const newNovel = {
      id: novels.length ? novels[novels.length - 1].id + 1 : 1,
      title: String(title).trim(),
      category: category || "Fiction",
      price: Number(price) || 0,
      image: image || "",
      rating: Number(rating) || 0,
      tag: tag || "New",
    };

    novels.push(newNovel);
    return res.status(201).json(newNovel);
  } catch (error) {
    return next(error);
  }
};

const updateNovel = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const novelIndex = novels.findIndex((item) => item.id === id);

    if (novelIndex === -1) {
      return res.status(404).json({ message: "Novel not found" });
    }

    const { title, category, price, image, rating, tag } = req.body;

    if (title !== undefined && String(title).trim() === "") {
      return res.status(400).json({ message: "Title is required" });
    }

    novels[novelIndex] = {
      ...novels[novelIndex],
      ...(title !== undefined ? { title: String(title).trim() } : {}),
      ...(category !== undefined ? { category } : {}),
      ...(price !== undefined ? { price: Number(price) } : {}),
      ...(image !== undefined ? { image } : {}),
      ...(rating !== undefined ? { rating: Number(rating) } : {}),
      ...(tag !== undefined ? { tag } : {}),
    };

    return res.status(200).json(novels[novelIndex]);
  } catch (error) {
    return next(error);
  }
};

const deleteNovel = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const novelIndex = novels.findIndex((item) => item.id === id);

    if (novelIndex === -1) {
      return res.status(404).json({ message: "Novel not found" });
    }

    const deletedNovel = novels.splice(novelIndex, 1)[0];
    return res.status(200).json({
      message: "Novel deleted successfully",
      novel: deletedNovel,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllNovels,
  getNovelById,
  createNovel,
  updateNovel,
  deleteNovel,
};
