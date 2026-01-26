import type { GetStaticPathsResult } from "astro";
import { languages, defaultLang, fallbackToDefault } from "./settings";

const allTranslations = import.meta.glob("./**/*.json", { eager: true });

type TranslationFileInfo = {
  path: String;
  lang: keyof typeof languages;
};

// Returns path without lang in it
function getPathFromUrl(url: URL): String {
  let path = url.pathname;
  // Remove "/" from start and end of the route.
  path = path.replace(/^\/|\/$/g, "");
  let lang: keyof typeof languages;

  const parts = path.split("/");

  // Check if the route has language in it.
  const firstPart = parts[0];
  if (firstPart in languages) {
    // Remove the lang from the route for JSON path.
    parts.shift();
    path = parts.join("/");
  }

  return path;
}

// Use get translation instead
function fetchTranslation(
  path: String,
  lang: keyof typeof languages,
): Record<string, any> {
  // Options: /en/index.json (if the path is empty), otherwise check /en/{path}/index.json and /en/{path}.json
  const candidates = [
    path === "" ? `./${lang}/index.json` : `./${lang}/${path}.json`,
    `./${lang}/${path}/index.json`,
  ];

  for (const key of candidates) {
    const module = allTranslations[key];
    if (module) return module;
  }

  throw new Error(`Translation not found for ${lang} at ${path}`);
}

function getTranslation(
  path: String,
  lang: keyof typeof languages,
): Record<string, any> {
  try {
    return fetchTranslation(path, lang);
  } catch (e) {
    if (lang === defaultLang) {
      // Already tried default language, throw error.
      throw new Error(
        `No translation found for path: "${path}". Tried default (${defaultLang}) and requested (${lang}))`,
      );
    }
    if (!fallbackToDefault) {
      // Default language fallback is disabled.
      throw new Error(
        `No translation found for path: "${lang}/${path}". Fallback to default language is disabled.`,
      );
    }
    try {
      console.warn(
        `No translation for path: "${lang}/${path}". Falling back to default language (${languages[defaultLang]}).`,
      );
      return fetchTranslation(path, defaultLang);
    } catch (e) {
      throw new Error(
        `No translation found for path: "${path}". Tried default (${defaultLang}) and requested (${lang}))`,
      );
    }
  }
}

export function getLangFromUrl(url: URL): keyof typeof languages {
  const [, lang] = url.pathname.split("/");
  if (lang in languages) return lang as keyof typeof languages;
  return defaultLang;
}

export function getTranslationFromUrl(url: URL): Record<string, any> {
  const path = getPathFromUrl(url);
  const lang = getLangFromUrl(url);

  return getTranslation(path, lang);
}

export function getStaticLanguagePaths(): GetStaticPathsResult {
  return Object.keys(languages).map((lang) => ({
    params: { lang: lang as keyof typeof languages },
  }));
}

export function getUITranslation(
  lang?: keyof typeof languages,
): Record<string, any> {
  if (!lang) lang = defaultLang;
  return getTranslation("ui", lang);
}

export function localizePath(lang: string, path: string): string {
  // Ensure proper slashes and remove any accidental doubles.
  let cleanPath = path.replace(/^\/+|\/+$/g, "");
  const parts = cleanPath.split("/");

  // Check if the route has language in it.
  const firstPart = parts[0];
  if (firstPart in languages) {
    // Remove the lang from the route for JSON path.
    parts.shift();
    cleanPath = parts.join("/");
  }
  return `/${lang}/${cleanPath}`;
}
