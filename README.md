# Dhanvista Library website

A fast static website for hundreds of books. No server needed, free on GitHub Pages.

## Folder map
- `index.html`, `assets/` : the website (do not change)
- `logo.png` : put YOUR logo here, next to index.html (png, jpg, jpeg, webp or svg; name it in small letters `logo`)
- `data/books.csv` : the list of all your books (one row per book)
- `data/content/<id>.txt` : the text of each book
- `data/covers/` : optional cover images
- `assets/books.js` : site name, tagline, about, email
- `tools/build_seo.py` : runs by itself on GitHub (SEO pages, sitemap), do not change

## Add a book (repeat for 100, 200 or more)
1. Add one row in `data/books.csv` (open in Excel, save as **CSV UTF-8** so Hindi stays correct). Columns:
   `id,title,author,language,category,summary,cover,featured,color1,color2,pattern`
   - `id`: unique, small letters and hyphens, no spaces (example `my-first-story`)
   - `language`: English or Hindi (any language name works)
   - `cover`: optional file name inside `data/covers/` (leave empty for an automatic cover)
   - `featured`: write `yes` for up to 3 books to show on the home page
   - `color1,color2,pattern` (lines, dots or arcs): optional, filled automatically if empty
2. Create `data/content/<id>.txt` with the book text. Start each chapter with a line beginning `## ` and its title. Leave a blank line between paragraphs.
3. Upload to GitHub. The site updates in about a minute.

## Publish
Upload all files (including the hidden `.github/workflows/deploy.yml`), then **Settings > Pages > Source: GitHub Actions**, and push to `main`.

Testing on your computer: opening index.html directly will not load books. Use GitHub Pages, or run `python -m http.server` in this folder and open http://localhost:8000.

## Google search (SEO)
On every upload, GitHub runs `tools/build_seo.py`, which automatically creates:
- one real page for every book (`/book/<id>/`) with its own title, description, structured data and the full text
- `sitemap.xml` and `robots.txt`
- a plain list of all titles at the bottom of the home page, so Google can find every book

After your site is live:
1. Open https://search.google.com/search-console and add your site link as a property.
2. Submit `your-site-link/sitemap.xml` under **Sitemaps**.
3. Use **URL Inspection > Request indexing** for the home page.
4. Write a good `summary` for every book in `books.csv`. This is what appears in Google results.
Fill `summary` with natural words readers would really search ("motivational Hindi story", "study notes for class 10"), not repeated keyword lists.
Do not add hidden text: Google removes sites that do.

## Admin panel (upload books without touching files)
Open `your-site-link/admin/` (there is also an "Admin" link in the website footer).
1. Enter your GitHub username, repository name and an access token (steps are shown inside the panel).
2. Click **Connect**. Your existing books appear on the right.
3. Fill the form, paste or upload the book (.txt, .md or .docx), and click **Publish book**.
The panel saves the book into your repository, and the public website updates by itself in about a minute. You can also edit or delete books from the list.
The public visitors only see the books list and the reader. Without your token nobody can change anything.

## Members-only books and sign-in (Firebase)
- Firebase config is in `assets/firebase.js`. Visitors can create an account (email and password, or Google) from the **Sign in** button.
- In the admin panel choose **Who can read this book: Members only**. The text of such a book is stored privately in Firebase (not in the public repository) and is shown only to signed-in readers. Everyone still sees the title, cover and summary.
- Free books stay public and appear on Google with their full text.
- Firebase setup (one time): Authentication > Sign-in method > enable Email/Password and Google; Firestore Database > create; Firestore > Rules > paste the rules from the chat; Authentication > Settings > Authorized domains > add your github.io domain.
