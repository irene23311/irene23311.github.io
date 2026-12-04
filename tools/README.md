# Forme static build

`forme-app/` is a static copy of Forme (originally an Express app in
`irene23311/networked-media`) so it can run on GitHub Pages.

To rebuild after changing Forme:

```
cd networked-media && npm install
node tools/build-forme.js path/to/networked-media forme-app
```

The build renders the EJS pages to HTML, makes all links relative,
and replaces the server upload with `local-upload.js`
(uploads are saved in the visitor's browser only).
