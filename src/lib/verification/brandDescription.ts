import siteFacts from '../../../data/site-facts.json';

/**
 * Canonical brand descriptions. `data/site-facts.json` is the single source;
 * llms.txt, llms-full.txt, ai-catalog.json, Organization JSON-LD, the home
 * FAQ, and brand-facts.json all consume these strings verbatim.
 */
const brand = (siteFacts as { brand: { shortDescription: string; longDescription: string } }).brand;

export const BRAND_SHORT_DESCRIPTION: string = brand.shortDescription;
export const BRAND_LONG_DESCRIPTION: string = brand.longDescription;
