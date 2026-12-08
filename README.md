# Way4Technology – redesigned website

Static, multi-page EdTech website (HTML5, CSS3, vanilla JS, GSAP, Font Awesome, Google Fonts).
No WordPress, no PHP, no build step, no API keys. Your live WordPress site is untouched.

## 1. Add the original images (do this first)
The photos live on your WordPress site, so they must be copied into `images/`.
From this folder, on a computer with internet access:

```bash
python3 tools/download_images.py
```

It downloads the original full-size files into `images/<folder>/` (and `favicon/`) and lists any it could not fetch.
Until a file exists the site shows a clearly labelled placeholder (`images/placeholder.svg`) instead of a broken image.
Gallery and Projects use their own copies in `images/gallery/` and `images/projects/`.

## 2. Preview locally
```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## 3. What to edit
| Task | Where |
|---|---|
| Phone, email, address, WhatsApp number, social links, certificate URL | `SITE` object at the top of `js/components.js` (nav + footer + WhatsApp) and `contact.html` |
| WhatsApp prefilled message | `defaultMsg` in `js/components.js`; per page with `<body data-wa-msg="...">`; per button with `data-wa-msg` |
| Colours | `:root` variables in `css/style.css` |
| Certificate verification button | `courses.html` (banner + hero button), nav dropdown and footer; link: https://coachway4technology.github.io/way4technology_certificates_validation/ |

Enquiry form: validates in the browser, then opens WhatsApp with the enquiry prefilled (works on GitHub Pages with no server).
If you later want email delivery, add a form service such as Formspree to `js/main.js` (`initForms`).

## 4. Deploy on GitHub Pages
1. Create a GitHub repository (e.g. `way4technology-site`) and upload the contents of this folder (the files, not the folder itself).
2. Repo **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`. Save.
3. Wait a minute; the site appears at `https://<username>.github.io/way4technology-site/`.
   (Test there first. Pages use relative links so they work in a sub-folder.)
4. GitHub Pages limits apply: public repo on the free plan, ~1 GB site size, ~100 GB/month bandwidth, no server code.

## 5. Custom domain (way4technology.in) – only when ready to replace WordPress
The `CNAME` file already contains `way4technology.in`. **Do not change DNS until you have tested the new site**, because it will take the domain away from the WordPress host (keep a WordPress backup).
1. In Settings → Pages → *Custom domain*, enter `way4technology.in`, Save.
2. At your domain registrar add DNS records:
   - `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` → `<username>.github.io`
3. Wait for DNS (minutes to 24 h).

## 6. HTTPS
After DNS is verified, in Settings → Pages tick **Enforce HTTPS** (GitHub issues a free certificate automatically; it can take up to ~1 hour).

## 7. SEO checklist after launch
- Submit `https://way4technology.in/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
- Claim / update your Google Business Profile for Trichy.
- Old WordPress URLs (`/about-us/`, `/our-courses/`, `/school/`, `/contact-us/`) will stop working; GitHub Pages cannot do server redirects, so consider keeping the same names or adding small redirect pages.

## Notes / not yet done
- All project images use the .png extension. Images are not converted to WebP automatically; convert with https://squoosh.app and update the file extensions if desired.
- CSS/JS are readable (unminified). Minify before launch if you wish (e.g. `npx esbuild`).
- Statistics shown are only those verifiable on the original site (15 courses, 100% practical, Grade 5 and above).
