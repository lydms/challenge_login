const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const CryptoJS = require("crypto-js");
const path = require("path");

const app = express();

const user = {
  login: "Alan",
  password: "73a056240baf641c8dc2c9bab20e0c2b457bd6e4" 
};

// Middlewares
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: "secret_key",
    resave: false,
    saveUninitialized: false
  })
);

// Middleware de sécurité
function authMiddleware(req, res, next) {
  if (req.session && req.session.isLogged) {
    next();
  } else {
    res.redirect("/");
  }
}

// ROUTES

// Page de connexion
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "login.html"));
});

// Traitement form
app.post("/login", (req, res) => {
  const { login, password } = req.body;
  const hashed = CryptoJS.SHA1(password).toString();

  if (login === user.login && hashed === user.password) {
    req.session.isLogged = true;
    res.redirect("/secure");
  } else {
    res.send(`
      <link rel="stylesheet" href="/bootstrap.min.css">
      <div class="container mt-5">
        <div class="alert alert-danger">Identifiants invalides</div>
        <a href="/" class="btn btn-primary">Retour</a>
      </div>
    `);
  }
});

// Page sécurisée
app.get("/secure", authMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, "views", "secure.html"));
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Serveur lancé sur http://localhost:${PORT}`));
