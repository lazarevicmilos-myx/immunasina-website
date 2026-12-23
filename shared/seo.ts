import en from "../client/src/locales/en.json";
import sr from "../client/src/locales/sr.json";
import { languages, localizedPath, pageInfo } from "./localization";

export const siteUrl = "https://immunasina.com";
const image = "https://pub-6206b6e3cb7a4d918837c1fff3ffc368.r2.dev/rtanj_latte_bkg.webp";
const productImages = [
  "https://pub-6206b6e3cb7a4d918837c1fff3ffc368.r2.dev/Rtanj%20Wild%20Latte%20glass.webp",
  "https://pub-6206b6e3cb7a4d918837c1fff3ffc368.r2.dev/Rosehip%20Matcha%20Latte%20cup.webp",
  "https://pub-6206b6e3cb7a4d918837c1fff3ffc368.r2.dev/Immunasina%20Bio-Active%20protein%20shake%20promo%20banner.webp",
  "https://pub-6206b6e3cb7a4d918837c1fff3ffc368.r2.dev/Immunasina%20Gentle%20Vitality%20Blend%20promo%20banner.webp",
] as const;
const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

export function seoMarkup(pathname: string): string {
  const { language, path, isHome, isKnown, page } = pageInfo(pathname);
  const translations = language === "en" ? en : sr;
  const seo = translations.SEO;
  const content = page === "science" ? translations.SCIENCE : page === "partners" ? translations.PARTNERS : undefined;
  const title = isHome ? seo.TITLE : content ? `${content.TITLE} | Immunasina` : translations.NOT_FOUND.SEO_TITLE;
  const description = isHome ? seo.DESCRIPTION : content?.SEO_DESCRIPTION ?? translations.NOT_FOUND.DESCRIPTION;
  const url = siteUrl + path;
  const products = [
    {
      name: translations.PRODUCTS.PRODUCT_1_NAME,
      description: translations.PRODUCTS.PRODUCT_1_DESC,
      size: translations.ORDER.PRODUCT_1_SIZE,
      price: translations.ORDER.PRODUCT_1_PRICE,
      image: productImages[0],
    },
    {
      name: translations.PRODUCTS.PRODUCT_2_NAME,
      description: translations.PRODUCTS.PRODUCT_2_DESC,
      size: translations.ORDER.PRODUCT_6_SIZE,
      price: translations.ORDER.PRODUCT_6_PRICE,
      image: productImages[1],
    },
    {
      name: translations.PRODUCTS.PRODUCT_3_NAME,
      description: translations.PRODUCTS.PRODUCT_3_DESC,
      size: translations.ORDER.PRODUCT_3_SIZE,
      price: translations.ORDER.PRODUCT_3_PRICE,
      image: productImages[2],
    },
    {
      name: translations.PRODUCTS.PRODUCT_4_NAME,
      description: translations.PRODUCTS.PRODUCT_4_DESC,
      size: translations.ORDER.PRODUCT_4_SIZE,
      price: translations.ORDER.PRODUCT_4_PRICE,
      image: productImages[3],
    },
  ];
  const meta = (key: string, value: string, property = false) => `<meta data-seo ${property ? "property" : "name"}="${key}" content="${escape(value)}" />`;
  return [
    `<title data-seo>${escape(title)}</title>`,
    meta("description", description),
    meta("keywords", isHome ? Object.entries(seo).filter(([key]) => key.startsWith("KEYWORDS_")).map(([, value]) => value).join(", ") : ""),
    meta("robots", isKnown ? "index, follow" : "noindex, follow"),
    `<link data-seo rel="canonical" href="${escape(url)}" />`,
    ...(isKnown ? [...languages.map(lang => `<link data-seo rel="alternate" hreflang="${lang}" href="${siteUrl}${localizedPath(path, lang)}" />`), `<link data-seo rel="alternate" hreflang="x-default" href="${siteUrl}${localizedPath(path, "sr")}" />`] : []),
    meta("og:type", "website", true), meta("og:url", url, true),
    meta("og:title", title, true), meta("og:description", description, true),
    meta("og:image", image, true), meta("og:locale", language === "en" ? "en_US" : "sr_RS", true),
    meta("og:locale:alternate", language === "en" ? "sr_RS" : "en_US", true),
    meta("twitter:card", "summary_large_image"), meta("twitter:title", title),
    meta("twitter:description", description), meta("twitter:image", image),
    ...(isHome ? [
      `<script data-seo type="application/ld+json">${json({ "@context": "https://schema.org", "@type": "Organization", name: "Immunasina", url, logo: `${siteUrl}/favicon.ico`, description, sameAs: [] })}</script>`,
      `<script data-seo type="application/ld+json">${json({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `${translations.PRODUCTS.HEADING}${translations.PRODUCTS.HEADING_SPAN}`.trim(),
        numberOfItems: products.length,
        itemListElement: products.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: product.name,
            image: product.image,
            description: product.description,
            size: product.size,
            brand: { "@type": "Brand", name: "Immunasina" },
            offers: {
              "@type": "Offer",
              priceCurrency: "EUR",
              price: product.price.replace(/[^\d.]/g, ""),
            },
          },
        })),
      })}</script>`,
    ] : []),
  ].join("\n    ");
}

export function localizeHtml(html: string, pathname: string): string {
  return html.replace(/<html\s+lang="[^"]*"/, `<html lang="${pageInfo(pathname).language}"`)
    .replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, () => `<!-- SEO:START -->\n    ${seoMarkup(pathname)}\n    <!-- SEO:END -->`);
}
