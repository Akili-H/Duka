// Produits d'exemple
const produits = [
  {
    nom: "Robe en pagne",
    prix: "15 $",
    quartier: "Nyalukemba",
    categorie: "Habits",
  },
  {
    nom: "Souliers en cuir",
    prix: "25 $",
    quartier: "Ibanda",
    categorie: "Souliers",
  },
  {
    nom: "Téléphone Tecno",
    prix: "90 $",
    quartier: "Kadutu",
    categorie: "Téléphones",
  },
  {
    nom: "Chemise homme",
    prix: "10 $",
    quartier: "Bagira",
    categorie: "Habits",
  },
  {
    nom: "Maison à louer",
    prix: "120 $/mois",
    quartier: "Ibanda",
    categorie: "Maisons",
  },
  {
    nom: "Couture sur mesure",
    prix: "à discuter",
    quartier: "Kadutu",
    categorie: "Services",
  },
];

let categorieChoisie = "Tout";

function afficher() {
  const texte = document.getElementById("champRecherche").value.toLowerCase();
  const quartier = document.getElementById("choixQuartier").value;
  const liste = document.getElementById("listeProduits");
  liste.innerHTML = "";

  produits.forEach(function (p) {
    const bonneCategorie =
      categorieChoisie === "Tout" || p.categorie === categorieChoisie;
    const bonQuartier = quartier === "" || p.quartier === quartier;
    const bonTexte = p.nom.toLowerCase().includes(texte);

    if (bonneCategorie && bonQuartier && bonTexte) {
      liste.innerHTML +=
        '<div class="produit">' +
        '<div class="photo">Photo</div>' +
        '<div class="infos">' +
        "<div>" +
        p.nom +
        "</div>" +
        '<div class="prix">' +
        p.prix +
        "</div>" +
        '<div class="quartier">' +
        p.quartier +
        "</div>" +
        "</div></div>";
    }
  });
}

// Clic sur une catégorie
document.querySelectorAll("#categories button").forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    document.querySelectorAll("#categories button").forEach(function (b) {
      b.classList.remove("actif");
    });
    bouton.classList.add("actif");
    categorieChoisie = bouton.textContent;
    afficher();
  });
});

// Recherche et quartier
document.getElementById("champRecherche").addEventListener("input", afficher);
document.getElementById("choixQuartier").addEventListener("change", afficher);

afficher();
