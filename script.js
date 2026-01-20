const menu = document.querySelector(".menu");
const articlePanier = document.querySelector(".article-ajoute");
const panierQuantite = document.getElementById("panier-quantite");
const montantTotal = document.querySelector(".montant-total span");
const btnsFiltre = document.querySelectorAll(".filtre button");

let dataMenu = [];
let panier = [];

// Sauvegarde du panier
const sauvegardePanier = () => {
  sessionStorage.setItem("panier", JSON.stringify(panier));
};

try {
  const saveCart = sessionStorage.getItem("panier");
  if (saveCart) {
    panier = JSON.parse(saveCart);
  }
  miseAJourDuPanier();
} catch (err) {
  console.error("Erreur lors du chargement du panier", err);
}

// Affichage du panier
const affichePanier = () => {
  const panierArticle = document.querySelector(".panier-article");
  panierArticle.classList.toggle("hidden");
  sauvegardePanier();
};

// Recupération des données
const fetchMenu = async () => {
  try {
    const response = await fetch("db.json");
    dataMenu = await response.json();
  } catch (err) {
    console.error("Erreur lors du chargement des données :", err);
  }
};

// Affichage des menus
async function affichageMenu(plats = dataMenu) {
  if (dataMenu.length === 0) {
    await fetchMenu();
    plats = dataMenu;
  }

  menu.innerHTML = plats
    .map(
      (plat, index) =>
        `<article>
        <figure><img src="${plat.img}.jpg" alt="${plat.nom}" /></figure>
        <div class="menu-detail">
          <h2><a href="#">${plat.nom}</a></h2>
          <span class="prix">${plat.prix} F</span>
          <button class="btn-ajout" data-index="${index}">Ajoute</button>
        </div>
      </article>
    `,
    )
    .join("");

  // Ecouteurs d'événements aux boutons ajoute
  document.querySelectorAll(".btn-ajout").forEach((btn) => {
    btn.addEventListener("click", (e) => ajoutPanier(e.target.dataset.index));
  });
}

affichageMenu();

// Filtrage des plats
const filtreMenu = (e) => {
  const categorie = e.target.dataset.filter;
  const platFiltres =
    categorie === "tout"
      ? dataMenu
      : dataMenu.filter((plat) => plat.categorie === categorie);

  affichageMenu(platFiltres);

  btnsFiltre.forEach((btn) => btn.classList.remove("selection"));
  e.target.classList.add("selection");
};

btnsFiltre.forEach((btn) => {
  btn.addEventListener("click", (e) => filtreMenu(e));
});

// Ajout des articles dans le panier
function ajoutPanier(index) {
  const plat = dataMenu[index];
  const platExistant = panier.find((item) => item.nom === plat.nom);
  if (platExistant) {
    platExistant.qte += 1;
  } else {
    panier.push({ ...plat, qte: 1 });
  }
  miseAJourDuPanier();
}

// Mise à jour du panier
function miseAJourDuPanier() {
  if (panier.length > 0) {
    document.querySelector(".vide").style.display = "none";
    document.querySelector(".btn-cmd").removeAttribute("disabled");
  } else {
    document.querySelector(".vide").style.display = "block";
    document.querySelector(".btn-cmd").setAttribute("disabled", true);
  }

  articlePanier.innerHTML = "";

  //Structure et ajout des articles
  panier.forEach((item, index) => {
    const article = `
      <article id="${index}" >
        <figure>
          <img src="${item.img}.jpg" alt="${item.nom}" />
        </figure>
        <div class="detail">
          <div class="titre-suppr">
            <h4>${item.nom}</h4>
            <button class="btn-suppr" data-index="${index}">&times;</button>
          </div>
          <div class="qte-prix">
            <span>${item.prix} F</span>
            <input type="number" min="1" value="${
              item.qte
            }" data-index="${index}"/>
            <span class="total">${item.prix * item.qte} F</span>
          </div>
        </div>
      </article>
      `;
    articlePanier.innerHTML += article;    
  });

  //Ecouteurs d'événements aux boutons supprime
  document.querySelectorAll(".btn-suppr").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      supprimerDuPanier(e.target.dataset.index);
    });
  });

  //Ecouteurs d'événements aux inputs
  document.querySelectorAll(".qte-prix input").forEach((input) => {
    input.addEventListener("change", (e) => {
      modifierQuantite(e.target.dataset.index, e.target.value);
    });
  });

  //Quantité total des plats
  const totalQte = panier.reduce((som, item) => som + item.qte, 0);
  panierQuantite.textContent = `${totalQte}`;

  //Montant total des plats
  const totalPrix = panier.reduce((som, item) => som + item.prix * item.qte, 0);
  montantTotal.textContent = `${totalPrix}`;

  sauvegardePanier();
}

// Fonction suppression d'un article
const supprimerDuPanier = (index) => {
  panier.splice(index, 1);
  miseAJourDuPanier();
  sauvegardePanier();
};

// Fonction de l'input qte
const modifierQuantite = (index, nouvelleQte) => {
  let qteValue = parseInt(nouvelleQte);
  if (isNaN(qteValue) || qteValue < 1) return;
  panier[index].qte = qteValue;
  miseAJourDuPanier();
  sauvegardePanier();
};
