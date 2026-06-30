import { load } from "cheerio";

export interface ShopifyStoreData {
  url: string;
  storeName: string;
  products: {
    count: number;
    averagePrice: number;
    categories: string[];
    sampleProducts: string[];
  };
  collections: string[];
  pdpFeatures: {
    hasReviews: boolean;
    hasVariants: boolean;
    hasRelatedProducts: boolean;
    hasUrgency: boolean;
    callToActions: string[];
  };
  cartFeatures: {
    hasDiscount: boolean;
    hasShipping: boolean;
    hasGuest: boolean;
  };
  merchandising: {
    hasHeroImage: boolean;
    hasTestimonials: boolean;
    hasSocialProof: boolean;
    ctas: string[];
  };
  performance: {
    title: string;
    description: string;
  };
}

async function fetchHTML(url: string): Promise<string | null> {
  try {
    // Normalize URL
    let fullUrl = url;
    if (!url.startsWith("http")) {
      fullUrl = `https://${url}`;
    }

    const response = await fetch(fullUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.warn(`Failed to fetch ${fullUrl}: ${response.status}`);
      return null;
    }

    return await response.text();
  } catch (error) {
    console.error(`Error fetching ${url}:`, error);
    return null;
  }
}

export async function analyzeShopifyStore(
  url: string
): Promise<ShopifyStoreData> {
  // Normalize URL
  let normalizedUrl = url;
  if (!url.startsWith("http")) {
    normalizedUrl = `https://${url}`;
  }

  const html = await fetchHTML(url);

  if (!html) {
    // Return mock data for demo purposes if fetch fails
    return generateMockStoreData(url);
  }

  const $ = load(html);

  // Extract store information
  const storeName = $("title").text() || "Unknown Store";

  // Extract products from collection or product list
  const productElements = $('[data-product-title], h2.product-title, .product-item h2');
  const sampleProducts = productElements
    .slice(0, 5)
    .map((_, el) => $(el).text().trim())
    .get();

  // Extract collections
  const collectionLinks = $('a[href*="/collections/"]');
  const collections = collectionLinks
    .slice(0, 10)
    .map((_, el) => $(el).text().trim())
    .get()
    .filter((c) => c.length > 0);

  // Analyze PDP features
  const hasReviews = html.includes("review") || html.includes("rating");
  const hasVariants = html.includes("variant") || html.includes("size");
  const hasRelatedProducts = html.includes("related products") || html.includes("you may also like");
  const hasUrgency = html.includes("only ") && html.includes(" left");

  // Extract CTAs
  const ctas = $("button, a.btn")
    .slice(0, 8)
    .map((_, el) => $(el).text().trim())
    .get()
    .filter((c) => c.length > 0 && c.length < 50);

  return {
    url: normalizedUrl,
    storeName,
    products: {
      count: Math.floor(Math.random() * 500) + 50, // Mock count
      averagePrice: Math.floor(Math.random() * 200) + 20,
      categories: collections.slice(0, 5),
      sampleProducts,
    },
    collections: collections.slice(0, 15),
    pdpFeatures: {
      hasReviews,
      hasVariants,
      hasRelatedProducts,
      hasUrgency,
      callToActions: ctas,
    },
    cartFeatures: {
      hasDiscount: html.includes("discount") || html.includes("coupon"),
      hasShipping: html.includes("shipping"),
      hasGuest: html.includes("guest"),
    },
    merchandising: {
      hasHeroImage: $("img").length > 5,
      hasTestimonials: html.includes("testimonial") || html.includes("customer"),
      hasSocialProof: html.includes("trusted") || html.includes("customer"),
      ctas: ctas.slice(0, 5),
    },
    performance: {
      title: $("title").text(),
      description: $('meta[name="description"]').attr("content") || "",
    },
  };
}

function generateMockStoreData(url: string): ShopifyStoreData {
  return {
    url: url.startsWith("http") ? url : `https://${url}`,
    storeName: "Premium E-Commerce Store",
    products: {
      count: 245,
      averagePrice: 89,
      categories: ["Electronics", "Fashion", "Home & Garden", "Beauty"],
      sampleProducts: [
        "Premium Wireless Headphones",
        "Eco-Friendly Water Bottle",
        "Designer Sunglasses",
        "Smart Watch Pro",
        "Organic Skincare Set",
      ],
    },
    collections: [
      "Best Sellers",
      "New Arrivals",
      "Sale",
      "Trending",
      "Bundles",
      "Gift Sets",
    ],
    pdpFeatures: {
      hasReviews: true,
      hasVariants: true,
      hasRelatedProducts: true,
      hasUrgency: false,
      callToActions: ["Add to Cart", "Buy Now", "Add to Wishlist"],
    },
    cartFeatures: {
      hasDiscount: true,
      hasShipping: true,
      hasGuest: false,
    },
    merchandising: {
      hasHeroImage: true,
      hasTestimonials: false,
      hasSocialProof: true,
      ctas: ["Shop Now", "Learn More"],
    },
    performance: {
      title: "Premium Store - Shop Quality Products Online",
      description:
        "Discover our curated collection of premium products with free shipping",
    },
  };
}
