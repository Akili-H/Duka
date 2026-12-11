// Produits d'exemple
const produits = [
  {
    name: "Robes en pagne",
    quarter: "Nyalukemba",
    category: "Habits",
    img_url: "/public/images/tests/2a950a05e16d844b54fb1dc0760e05f8.jpg",
  },
  {
    name: "Souliers",
    quarter: "Ibanda",
    category: "Souliers",
    img_url: "/public/images/tests/e8fdc1cafebf6361b199dc574b87e8d7.jpg",
  },
  {
    name: "Téléphone portables",
    quarter: "Kadutu",
    category: "Téléphones",
    img_url: "/public/images/tests/227355246dcbe2f68410f028edf90d65.jpg",
  },
  {
    name: "Chemise homme",
    quarter: "Bagira",
    category: "Habits",
    img_url: "/public/images/tests/fd4efc81fd20291f08e838bee85e3d0d.jpg",
  },
  {
    name: "Appareil électromenager",
    quarter: "Ibanda",
    category: "Maisons",
    img_url: "/public/images/tests/4c14386770ab47187cdd9c6d008995cd.jpg",
  },
  {
    name: "Ordinateurs portable",
    quarter: "Kadutu",
    category: "Services",
    img_url: "/public/images/tests/b145e37390636434c36b9f9f6be0c751 (1).jpg",
  },
  {
    name: "Airpods",
    quarter: "Kadutu",
    category: "Eléctroniques",
    img_url: "/public/images/tests/730a6ca67e6fba7aa9239a51b75be735.jpg",
  },
];

const CATEGORIE_PAR_DEFAUT = "Tout";
const QUARTIER_PAR_DEFAUT = "Tous les quartiers";
let categorieChoisie = CATEGORIE_PAR_DEFAUT;

function filtrerProduits(produit) {
  const valeurChamp = document
    .getElementById("champRecherche")
    .value.toUpperCase();
  const quartierChoisie = document
    .getElementById("choixQuartier")
    .value.toUpperCase();

  const bonneCategorie =
    categorieChoisie === CATEGORIE_PAR_DEFAUT ||
    categorieChoisie === produit.category;

  const bonQartier =
    quartierChoisie === QUARTIER_PAR_DEFAUT ||
    quartierChoisie === produit.quarter;

  const bonTexte = texte ? produit.name.includes(valeurChamp) : true;

  return bonneCategorie && bonQartier && bonTexte;
}

function afficherProduits() {
  const liste = document.getElementById("listeProduits");
  liste.innerHTML = "";

  produits
    .filter((produit) => filtrerProduits(produit))
    .forEach(function (produit) {
      // if (bonneCategorie && bonQuartier && bonTexte) {
      liste.innerHTML += `
        <div class="flex flex-col rounded-tl-xl rounded-br-2xl bg-white shadow-md">
          <img src="${produit.img_url}" alt=${produit.name} class="h-70 w-full object-cover bg-gray-300 rounded-tl-2xl">
          <div class="infos p-4">
            <h2 class="font-medium"> 
              ${produit.name}
            </h2> 
            <h3 class="text-gray-600">
              ${produit.quarter}
            </h3>
            <div class="flex flex-col gap-1 mt-4">
            <button class="cursor-pointer rounded-sm px-4 py-1 truncate w-full bg-green-700 text-white">Discuter sur WhatsApp<button>
            <button class="cursor-pointer border border-gray-300 rounded-sm px-4 py-1 truncate w-full bg-transparent text-gray-700">En savoir plus sur la boutique<button>
            </div>
          </div>
        </div>`;
      // } else {
      //   console.log("error");
      // }
    });
}

// Clic sur une catégorie
document.querySelectorAll("#categories button").forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    document.querySelectorAll("#categories button").forEach(function (b) {
      b.classList.remove("actif");
    });
    bouton.classList.add("actif");
    categorieChoisie = bouton.textContent.toUpperCase();
    afficherProduits();
  });
});

// Recherche et quartier
document
  .getElementById("champRecherche")
  .addEventListener("input", afficherProduits);
document
  .getElementById("choixQuartier")
  .addEventListener("change", afficherProduits);

afficherProduits();
