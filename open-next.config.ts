import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// No R2 cache needed: product data is read from Firestore in the browser.
export default defineCloudflareConfig();
