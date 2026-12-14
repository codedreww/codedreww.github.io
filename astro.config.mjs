// @ts-check
import { defineConfig } from "astro/config";

// On GitHub Actions this is "owner/repository". A repository named
// "<user>.github.io" is served from the root of that address; any other
// repository is served from "/<repository>", so links need that prefix.
const repository = process.env.GITHUB_REPOSITORY?.split("/")[1];
const base = repository && !repository.endsWith(".github.io") ? `/${repository}` : "/";

// https://astro.build/config
export default defineConfig({
  site: "https://codedreww.github.io",
  base,
  markdown: {
    syntaxHighlight: false,
  },
});
