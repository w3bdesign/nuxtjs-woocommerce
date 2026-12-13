import { catalogSitemap } from "../utils/catalogSitemap";

const cachedCatalog = defineCachedFunction(catalogSitemap, {
  name: "catalogSitemap",
  maxAge: 3600,
});

export default defineEventHandler(async (event) => {
  const endpoint = useRuntimeConfig(event).public.graphqlURL;
  if (!endpoint) return [];
  try {
    return await cachedCatalog(endpoint);
  } catch (error) {
    console.warn("Unable to load catalog URLs for the sitemap", error);
    return [];
  }
});
