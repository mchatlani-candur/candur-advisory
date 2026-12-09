# Candur Advisory

A single-page static website built with HTML, CSS, and JavaScript. The menu links to sections on the page. Explore Experience opens a centered dialog. Additional testimonials expand inline using a native disclosure control. On small screens, JavaScript enables a collapsible navigation menu; navigation remains visible without JavaScript. Each service also has a preview that opens on mouse hover or by activating its heading.

## Preview

Open `index.html` in a browser, or run `python3 -m http.server 8000` from this directory and visit [localhost:8000](http://localhost:8000).

## Contact and LinkedIn

The inquiry form currently opens a prepared draft in the visitor’s email app. GitHub Pages can host the form, and a separate endpoint can accept the submission and deliver it to Michael's inbox. Either service below works with the existing form.

| Service | Setup |
| --- | --- |
| Web3Forms | Request a Form ID at `MChatlani@CandurAdvisory.com`. Set `data-form-endpoint` on the inquiry form in `index.html` to `https://api.web3forms.com/submit/YOUR_FORM_ID`. |
| Formspree | Create a form and verify `MChatlani@CandurAdvisory.com` as the notification address. Set `data-form-endpoint` to the Formspree form URL. |

With either endpoint configured, the button becomes **Send message**. Verify delivery with a test inquiry from the published site. Mailbox forwarding can separately pass incoming mail to another inbox.

Both LinkedIn links in `index.html` currently use Michael’s personal profile. Replace both URLs when the company page is ready and update the link labels to name Candur Advisory.

[Web3Forms API reference](https://docs.web3forms.com/getting-started/api-reference) · [Formspree HTML integration](https://help.formspree.io/articles/building-your-form/building-an-html-form)

## Publish on GitHub Pages

1. Push the site files to the root of the `main` branch in your GitHub repository.
2. In **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/ (root)**, then save.
3. Open the Pages URL shown in Settings and verify the navigation, images, and contact links.

[GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Connect a GoDaddy domain

1. Verify the domain in your GitHub account or organization. Add the actual domain under **Settings → Pages → Custom domain** in the site repository before pointing DNS at GitHub.
2. In GoDaddy’s DNS manager, add the website records below if GoDaddy hosts the domain’s DNS. Keep existing email records. Resolve any competing web records for the same hosts.
3. After GitHub’s DNS check and certificate issuance, enable **Enforce HTTPS** in Pages. Check both the apex and `www` URLs and pull the `CNAME` commit GitHub creates when you save the custom domain.

| Type | Name | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `YOUR-GITHUB-OWNER.github.io` |

Replace `YOUR-GITHUB-OWNER` with the repository owner. For a project site, the `www` CNAME target still uses the owner’s hostname without the repository path.

[GitHub custom domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [GoDaddy DNS manager](https://www.godaddy.com/help/manage-dns-records-680)

## Images

The header uses unmodified official SVGs supplied in `/Users/chatlani/Documents/Candur Website/Logo/Stacked Left/`:

- `candur_stacked_left.svg` → `assets/candur.svg` for light backgrounds.
- `candur_stacked_left_light.svg` → `assets/candur-dark.svg` for dark backgrounds (the supplied colored light artwork, not the all-white variant).

The official artwork retains navy `#18364A`, forest green `#4F7D5B`, and slate `#64717A`. Interface text uses the existing darker green for contrast, with lighter theme variants in dark mode.

The portrait is the original `web crop square.jpg` attachment (without outline) from Michael’s December 8, 2026 email, “Photo for the website.” Its intrinsic dimensions are 480 × 489; no additional cropping or image processing was applied.

## Pending live domain and HTTPS configuration

Local changes do not fix DNS routing or provision certificates. Before publication:

- Inspect the authoritative DNS and GitHub Pages custom-domain settings for `canduradvisory.com` and `www.canduradvisory.com`.
- Remove conflicting parking/forwarding or web records for these hosts only, including obsolete A/AAAA records. Preserve Microsoft email MX, SPF, DKIM, DMARC and verification records.
- Follow the custom-domain procedure above, wait for DNS checks and certificate issuance, then enable Enforce HTTPS.
- Verify HTTP redirects to HTTPS, both hostnames reach the site, the certificate is valid, and no GoDaddy parking page appears. Recheck on an iPhone using cellular data and Wi-Fi.

Analytics and contact-form implementation are unchanged by this local update.
