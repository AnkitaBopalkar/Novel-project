const axios = require("axios");

const GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes";
const FALLBACK_IMAGE = "https://via.placeholder.com/150";

const randomInrPrice = () => Math.floor(Math.random() * (500 - 100 + 1)) + 100;

const getPlatformPriceComparisons = async (req, res) => {
  try {
    const title = String(req.query.title || "").trim();
    const basePriceRaw = Number(req.query.basePrice);
    const basePrice = Number.isFinite(basePriceRaw) && basePriceRaw > 0 ? basePriceRaw : 299;

    const seededValue = title
      .split("")
      .reduce((total, char) => total + char.charCodeAt(0), 0);

    const allPlatforms = [
      { name: "Amazon", url: "https://www.amazon.in/s?k=" },
      { name: "Flipkart", url: "https://www.flipkart.com/search?q=" },
      { name: "Bookswagon", url: "https://www.bookswagon.com/search-books/" },
      { name: "Crossword", url: "https://www.crossword.in/search?q=" },
      { name: "Snapdeal", url: "https://www.snapdeal.com/search?keyword=" },
      { name: "AbeBooks", url: "https://www.abebooks.com/servlet/SearchResults?kn=" },
      { name: "Google Play Books", url: "https://play.google.com/store/search?q=" },
    ];

    const availablePlatforms = allPlatforms.filter((_, index) => {
      const value = (seededValue + index * 13) % 9;
      return value !== 0;
    });

    const selectedPlatforms = (availablePlatforms.length >= 3
      ? availablePlatforms
      : allPlatforms
    ).slice(0, 5);

    const offers = selectedPlatforms
      .map((platform, index) => {
        const variation = ((seededValue + index * 17) % 28) - 10;
        const listedPrice = Math.max(99, Math.round(basePrice + variation));
        const discountAmount = Math.max(0, Math.round(basePrice - listedPrice));
        const discountPercent = basePrice > 0 ? Math.round((discountAmount / basePrice) * 100) : 0;
        return {
          platform: platform.name,
          price: listedPrice,
          discount: discountAmount > 0 ? `${discountPercent}% OFF` : "No discount",
          buyUrl: `${platform.url}${encodeURIComponent(title || "books")}`,
        };
      })
      .sort((a, b) => a.price - b.price);

    return res.status(200).json({
      title,
      basePrice,
      offers,
      offersAvailable: offers.length,
    });
  } catch (error) {
    console.error("[PRICE COMPARISON ERROR]", error.message);
    return res.status(500).json({ message: "Failed to fetch price comparison" });
  }
};

const searchBooks = async (req, res) => {
  try {
    const query = (req.query.q || "").trim();
    const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
    const requestedLimit = Number(req.query.limit) || 10;
    const limit = Math.min(Math.max(requestedLimit, 1), 40);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const startIndex = (page - 1) * limit;

    console.log("Search Query:", query);
    console.log("Using API Key:", apiKey ? "YES" : "NO");

    if (!query) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const requestUrl = `${GOOGLE_BOOKS_URL}?q=${encodeURIComponent(
      query
    )}&maxResults=${limit}&startIndex=${startIndex}${apiKey ? `&key=${apiKey}` : ""}`;

    const response = await axios.get(requestUrl);

    const books = (response.data.items || []).map((item) => {
      const volumeInfo = item.volumeInfo || {};
      const saleInfo = item.saleInfo || {};
      const listPrice = saleInfo.listPrice;
      const imageLinks = volumeInfo.imageLinks || {};
      const frontCover =
        imageLinks.thumbnail ||
        imageLinks.smallThumbnail ||
        imageLinks.medium ||
        imageLinks.small ||
        FALLBACK_IMAGE;
      // Google Books rarely provides a true back cover URL, so we map best
      // available alternate first and fall back to front cover.
      const backCover =
        imageLinks.smallThumbnail ||
        imageLinks.medium ||
        imageLinks.small ||
        imageLinks.thumbnail ||
        frontCover;
      const price =
        listPrice && Number.isFinite(Number(listPrice.amount))
          ? Number(listPrice.amount)
          : randomInrPrice();

      return {
        id: item.id || "",
        title: volumeInfo.title || "Untitled",
        authors: volumeInfo.authors || ["Unknown"],
        category: volumeInfo.categories?.[0] || "General",
        thumbnail: frontCover,
        frontCover,
        backCover,
        price,
        rating: volumeInfo.averageRating || 4,
      };
    });

    // If Google returns no items, frontend still gets an empty array.
    return res.status(200).json(books);
  } catch (error) {
    console.error("[BOOK SEARCH ERROR]", error.message);
    return res.status(500).json({ message: "Failed to fetch books" });
  }
};

module.exports = { searchBooks, getPlatformPriceComparisons };
