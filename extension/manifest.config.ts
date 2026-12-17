import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
  manifest_version: 3,
  name: "TermsGuard",
  version: "0.1.0",
  description: "Finds and analyses terms and privacy documents.",
  action: {
    default_title: "TermsGuard",
    default_popup: "src/popup/index.html",
  },
  permissions: ["activeTab", "storage"],
  host_permissions: ["<all_urls>"],
  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["src/content/content.ts"],
      run_at: "document_idle",
    },
  ],
});