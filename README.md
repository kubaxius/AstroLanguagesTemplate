# Simple Astro template for multilingual support

- [Simple Astro template for multilingual support](#simple-astro-template-for-multilingual-support)
  - [About](#about)
  - [Quick start](#quick-start)
  - [Limitations](#limitations)
  - [Roadmap](#roadmap)
  - [Usage](#usage)
    - [1. Settings](#1-settings)
      - [languages](#languages)
      - [default language](#default-language)
      - [fallbackToDefault](#fallbacktodefault)
    - [2. Page setup](#2-page-setup)
    - [3. Translation files](#3-translation-files)
    - [4. UI Translation](#4-ui-translation)
  - [TypeScript Functions](#typescript-functions)
    - [`getStaticLanguagePaths(): GetStaticPathsResult`](#getstaticlanguagepaths-getstaticpathsresult)
    - [`getTranslationFromUrl(url: URL): Record<string, any>`](#gettranslationfromurlurl-url-recordstring-any)
    - [`getLangFromUrl(url: URL): keyof typeof languages`](#getlangfromurlurl-url-keyof-typeof-languages)
    - [`getUITranslation(lang?: keyof typeof languages): Record<string, any>`](#getuitranslationlang-keyof-typeof-languages-recordstring-any)
    - [`localizePath(lang: string, path: string): string`](#localizepathlang-string-path-string-string)

## About

Previous versions of Astro did not provide built-in dynamic translation support. This template is an attempt to address this issue. It allows you to create websites with language-based subpaths without duplicating page files.

## Quick start

Create a new project using this template:

```bash
npm create astro@latest -- --template kubaxius/AstroLanguagesTemplate
```

## Limitations

- Static site approach - not suited for pages with frequently changing content, like blogs.
- JSON-based translations only
- No TypeScript autocomplete for translation files

## Roadmap

- [x] Dynamic translations
- [x] Nested subpages support
- [x] Fallback to default language
- [ ] Language detection based on user system
- [ ] Support for more complex translation formats
- [ ] Make use of the new Astro i18n support

## Usage

### 1. Settings

After installing the template, you should first take a look at the settings file, in **/src/i18n/settings.ts**:

```ts
export const languages = {
  en: "English",
  pl: "Polski",
};

export const defaultLang = "pl";
export const fallbackToDefault = true;
```

#### languages

Here, you define your supported languages. Keys are used in the URL (for example, the homepage will be available at bearworks.pl/pl or bearworks.pl/en, if you leave the settings unchanged).

#### default language

The default language is used when a visitor accesses a non-localized URL, and when there's no file for the language selected by the user. In our example, if the language for /en/nesting/test.astro was missing, the user would see the Polish version.

#### fallbackToDefault

If you do not want pages to fall back to the default language when a translation is missing, and instead you just want them to show 404, set this to **false**. Note that you can still use `getUITranslation()` without specifying language, and it will give you UI in the default language.

**NOTE: Right now there is no automatic language detection based on the user locale. I am planning to add it in the future.**

### 2. Page setup

To create a new page you can just copy and paste the **index.astro** from _/src/pages/[lang]_ directory. The minimum required to create a new page is this:

```ts
---
// Not really needed, but you will probably want to use some layout
import Layout from "@layouts/Layout.astro";

import {
  getTranslationFromUrl,
  getStaticLanguagePaths,
} from "@i18n/utils";

// Set up routing so Astro can translate your file structure into pages
export const getStaticPaths = () => {
  return getStaticLanguagePaths();
};

// This will be the translation data
const t = await getTranslationFromUrl(Astro.url);
---
```

Then, when you want to use the translation, you should do it like this:

```html
<h1>{t.greeting.title}</h1>
<p>{t.greeting.text}</p>
```

### 3. Translation files

Your translation files should have the same structure as your pages:

| URL              | Page file                       | Translation file          |
| ---------------- | ------------------------------- | ------------------------- |
| /pl              | pages/[lang]/index.astro        | i18n/pl/index.json        |
| /en/nesting/test | pages/[lang]/nesting/test.astro | i18n/en/nesting/test.json |

If there is no translation file for a page, in neither the selected nor default languages, AND you will try to access the file for it, the page will throw an error. It will show error 404 in prod.

Translation files are plain JSON files. Their structure doesn't really matter. Just remember, different translation files for the same website should follow the same structure, otherwise, you may encounter unexpected behavior.

### 4. UI Translation

This template offers a simple way of creating shared translations for recurring UI elements such as popups or navigation bars. If you want them to be translated, put the data in _/src/i18n/[lang]/ui.json_, and then you can access it simply like this:

```ts
const t = getUITranslation(lang);
```

## TypeScript Functions

### `getStaticLanguagePaths(): GetStaticPathsResult`

Returns a list of static language paths, needed for [Astro routing](https://docs.astro.build/en/guides/routing/). Add this to the frontmatter of each page in [lang] directory:

```ts
export const getStaticPaths = () => {
  return getStaticLanguagePaths();
};
```

### `getTranslationFromUrl(url: URL): Record<string, any>`

Returns translation file for the page.

`bearworks.pl/en/about` will return the English translation file for that page.

**NOTE:** This function returns `Record<string, any>`, because the structure is defined by the JSON file with translation, so the output will be a dictionary containing all the translation for given page.

### `getLangFromUrl(url: URL): keyof typeof languages`

Returns language shorthand from the url. The shorthands are defined in /src/i18n/settings.ts

`bearworks.pl/en/about` -> en

### `getUITranslation(lang?: keyof typeof languages): Record<string, any>`

Returns translation for persistent UI (navbar, for example), that is stored in /src/i18n/[lang]/ui.json If no language is requested, returns default language.

### `localizePath(lang: string, path: string): string`

When provided with a path, it returns the path with the language prefix applied.

- /subpage/home -> /en/subpage/home
- subpage/home -> /en/subpage/home
- /pl/subpage/home -> /en/subpage/home

This should be used when creating links on the website:

```ts
<a href={localizePath(getLangFromUrl(Astro.url), "/user/settings")}>Settings</a>
```
