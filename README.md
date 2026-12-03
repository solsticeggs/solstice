# Solstice Esports

This static site uses plain HTML, CSS, and JavaScript and requires no build.

## Publish on GitHub Pages

1. Extract the ZIP. Commit its contents to your repository root, so `index.html`, `content.js`, and `assets/` sit directly in the publishing folder. Include `.nojekyll`.
2. Open **Settings → Pages**. Choose **Deploy from a branch**, select your branch and **/(root)**, then save.
3. Open the site URL displayed in the Pages settings after deployment.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Edit content

1. At the bottom of any page, select **Admin Mode** and enter the configured PIN.
2. Edit the fields on that page. For a profile photo or sponsor banner, choose a PNG, JPEG, or WebP. The editor resizes the image and embeds it in the site content.
3. Select **Save draft** before moving to another page. Reopen Admin Mode on that page to continue with the same draft in the current browser.
4. Select **Export content.js** and replace the repository's existing `content.js` with the download. Commit the replacement to your publishing branch. GitHub Pages publishes the updated content for everyone.

The browser-side PIN can be read from the public site source. GitHub repository permissions control who can publish. For another editing session after someone else publishes changes, use a fresh browser profile or clear this site's local data before unlocking the editor to avoid reusing an earlier draft.

## Contact form

The contact form posts directly to the supplied Formspree endpoint. Manage message delivery and email verification in the Formspree account.
