// ----- Outils -----
const JOUR = 86400000;
const numero =
  localStorage.getItem("vendeurConnecte") ||
  sessionStorage.getItem("vendeurConnecte");
if (!numero) {
  window.location.href = "connexion.html";
}

function lire(cle) {
  try {
    return JSON.parse(localStorage.getItem(cle) || "[]");
  } catch (e) {
    return [];
  }
}
function ecrire(cle, valeur) {
  localStorage.setItem(cle, JSON.stringify(valeur));
}
function esc(t) {
  const d = document.createElement("div");
  d.textContent = t === null || t === undefined ? "" : t;
  return d.innerHTML;
}
function dateCourte(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("fr-FR") +
    " " +
    d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
  );
}
function etoiles(n) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}
function fixer(id, valeur) {
  document.getElementById(id).textContent = valeur;
}

let toastTimer = null;
function toast(texte) {
  const t = document.getElementById("toast");
  t.textContent = texte;
  t.classList.remove("cache");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    t.classList.add("cache");
  }, 3500);
}

// Réduire une photo pour ne pas remplir la mémoire du navigateur
function reduire(fichier, max) {
  return new Promise(function (ok) {
    const lecteur = new FileReader();
    lecteur.onload = function () {
      const image = new Image();
      image.onload = function () {
        const echelle = Math.min(1, max / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * echelle);
        canvas.height = Math.round(image.height * echelle);
        canvas
          .getContext("2d")
          .drawImage(image, 0, 0, canvas.width, canvas.height);
        ok(canvas.toDataURL("image/jpeg", 0.7));
      };
      image.src = lecteur.result;
    };
    lecteur.readAsDataURL(fichier);
  });
}

// ----- Le vendeur connecté -----
let vendeur = lire("vendeurs").find(function (v) {
  return v.whatsapp === numero;
});
if (!vendeur) {
  window.location.href = "connexion.html";
}

function sauverVendeur() {
  const liste = lire("vendeurs");
  const i = liste.findIndex(function (v) {
    return v.whatsapp === numero;
  });
  liste[i] = vendeur;
  ecrire("vendeurs", liste);
}

function deconnecter() {
  localStorage.removeItem("vendeurConnecte");
  sessionStorage.removeItem("vendeurConnecte");
  window.location.href = "connexion.html";
}

// ----- Produits : aides -----
function photosDe(p) {
  return p.photos || (p.photo ? [p.photo] : []);
}
function dateFin(p) {
  return p.expire
    ? new Date(p.expire)
    : new Date(new Date(p.date || Date.now()).getTime() + 30 * JOUR);
}
function joursRestants(p) {
  return Math.ceil((dateFin(p) - Date.now()) / JOUR);
}
function enAvant(p) {
  return !!p.enAvant && new Date(p.enAvant) > new Date();
}
function mesProduits() {
  return lire("produits").filter(function (p) {
    return p.vendeur === numero;
  });
}
function mesMessages() {
  return lire("messages").filter(function (m) {
    return m.vendeur === numero;
  });
}
function mesAvis() {
  return lire("avis")
    .filter(function (a) {
      return a.vendeur === numero;
    })
    .sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });
}
function produitNom(id) {
  const p = lire("produits").find(function (x) {
    return x.id === id;
  });
  return p ? p.nom : "Produit supprimé";
}

// ----- En-tête et chiffres -----
function afficherEntete() {
  fixer("titreBienvenue", "Bonjour " + vendeur.nom + " !");
  fixer(
    "sousTitre",
    (vendeur.boutique || "Ma boutique") +
      (vendeur.quartier ? " • " + vendeur.quartier : ""),
  );
  const logo = document.getElementById("logoEntete");
  if (vendeur.logo) {
    logo.innerHTML = `<img src='${vendeur.logo}' alt=''>`;
  } else {
    logo.textContent = (vendeur.boutique || vendeur.nom || "D")
      .charAt(0)
      .toUpperCase();
  }
  let badge = "Non vérifié";
  if (vendeur.verification === "oui") {
    badge = "✔ Vendeur vérifié";
  } else if (vendeur.verification === "demande") {
    badge = "Vérification en cours";
  }
  fixer("badgeVerif", badge);
  document.getElementById("lienBoutique").href =
    "boutique.html?v=" + encodeURIComponent(numero);
}

function afficherChiffres() {
  const prods = mesProduits();
  const evts = lire("evenements").filter(function (e) {
    return e.vendeur === numero;
  });
  const nonLus = mesMessages().filter(function (m) {
    return m.de === "client" && !m.lu;
  }).length;
  const avis = mesAvis();
  fixer(
    "nbEnLigne",
    prods.filter(function (p) {
      return !p.vendu && joursRestants(p) > 0;
    }).length,
  );
  fixer(
    "nbVendus",
    prods.filter(function (p) {
      return p.vendu;
    }).length,
  );
  fixer(
    "nbVues",
    evts.filter(function (e) {
      return e.type === "vue";
    }).length,
  );
  fixer(
    "nbContacts",
    evts.filter(function (e) {
      return e.type === "contact";
    }).length,
  );
  fixer("nbMessages", nonLus);
  const somme = avis.reduce(function (s, a) {
    return s + a.note;
  }, 0);
  fixer("noteMoyenne", avis.length ? (somme / avis.length).toFixed(1) : "-");
  const pastille = document.getElementById("pastilleMessages");
  pastille.textContent = nonLus;
  pastille.classList.toggle("cache", nonLus === 0);
}

// ----- Onglets -----
function ouvrirOnglet(nom) {
  document.querySelectorAll("#onglets button").forEach(function (b) {
    b.classList.toggle("actif", b.dataset.onglet === nom);
  });
  document.querySelectorAll(".onglet").forEach(function (s) {
    s.classList.toggle("cache", s.id !== "onglet-" + nom);
  });
  if (nom === "messages") {
    afficherConversations();
  }
  if (nom === "avis") {
    afficherAvis();
  }
  if (nom === "stats") {
    afficherStats();
  }
  if (nom === "boutique") {
    remplirBoutique();
  }
}
document.getElementById("onglets").addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (b) {
    ouvrirOnglet(b.dataset.onglet);
  }
});

// ----- Liste des produits -----
function afficherProduits() {
  const liste = mesProduits();
  const favs = lire("favoris");
  const zone = document.getElementById("listeProduits");

  if (liste.length === 0) {
    zone.innerHTML = `<div class='vide' style='grid-column:1/-1'>Vous n'avez encore aucun produit. Touchez Ajouter un produit pour commencer.</div>`;
    return;
  }

  zone.innerHTML = liste
    .map(function (p) {
      const j = joursRestants(p);
      const expire = j <= 0;
      const photos = photosDe(p);
      const nbFav = favs.filter(function (f) {
        return f.produitId === p.id;
      }).length;
      let etat = "";
      if (p.vendu) {
        etat = `<span class='badge badge-vert'>Vendu</span>`;
      } else if (expire) {
        etat = `<span class='badge badge-gris'>Expiré</span>`;
      } else if (enAvant(p)) {
        etat = `<span class='badge badge-or'>★ En avant</span>`;
      }
      let delai = "";
      if (!p.vendu && !expire) {
        delai = `<div class='delai ${j <= 7 ? "bientot" : ""}'>Expire dans ${j} jour${j > 1 ? "s" : ""}</div>`;
      }
      const boutonRenouveler =
        !p.vendu && (expire || j <= 7)
          ? `<button data-action='renouveler' data-id='${p.id}'>Renouveler</button>`
          : "";
      const boutonAvant =
        !p.vendu && !expire
          ? `<button data-action='avant' data-id='${p.id}'>${enAvant(p) ? "Arrêter la mise en avant" : "Mettre en avant"}</button>`
          : "";
      return `<div class='produit ${p.vendu || expire ? "inactif" : ""}'>
      ${etat}
      <div class='photo'>${photos.length ? `<img src='${photos[0]}' alt=''>` : "Pas de photo"}</div>
      <div class='infos'>
        <div class='nom'>${esc(p.nom)}</div>
        <div class='prix'>${esc(p.prix)}</div>
        <div class='categorie'>${esc(p.categorie)} • ♥ ${nbFav} • ${photos.length} photo${photos.length > 1 ? "s" : ""}</div>
        ${delai}
      </div>
      <div class='actions'>
        <button data-action='modifier' data-id='${p.id}'>Modifier</button>
        <button data-action='vendu' data-id='${p.id}'>${p.vendu ? "Remettre en vente" : "Vendu"}</button>
        ${boutonRenouveler}
        ${boutonAvant}
        <button class='danger' data-action='supprimer' data-id='${p.id}'>Supprimer</button>
      </div>
    </div>`;
    })
    .join("");
}

document
  .getElementById("listeProduits")
  .addEventListener("click", function (e) {
    const b = e.target.closest("button");
    if (!b || !b.dataset.action) {
      return;
    }
    const id = b.dataset.id;
    const a = b.dataset.action;
    if (a === "modifier") {
      modifierProduit(id);
    }
    if (a === "vendu") {
      changerProduit(id, function (p) {
        p.vendu = !p.vendu;
      });
    }
    if (a === "renouveler") {
      changerProduit(id, function (p) {
        p.expire = new Date(Date.now() + 30 * JOUR).toISOString();
        p.vendu = false;
      });
      toast("Annonce renouvelée pour 30 jours.");
    }
    if (a === "avant") {
      changerProduit(id, function (p) {
        p.enAvant = enAvant(p)
          ? null
          : new Date(Date.now() + 7 * JOUR).toISOString();
      });
      toast(
        "Mise à jour. La mise en avant dure 7 jours (gratuite pendant le test, payante plus tard).",
      );
    }
    if (a === "supprimer") {
      supprimerProduit(id);
    }
  });

function changerProduit(id, action) {
  const produits = lire("produits");
  const p = produits.find(function (x) {
    return x.id === id;
  });
  if (!p) {
    return;
  }
  action(p);
  ecrire("produits", produits);
  afficherProduits();
  afficherChiffres();
}

function supprimerProduit(id) {
  if (!confirm("Supprimer ce produit définitivement ?")) {
    return;
  }
  ecrire(
    "produits",
    lire("produits").filter(function (x) {
      return x.id !== id;
    }),
  );
  afficherProduits();
  afficherChiffres();
}

// ----- Formulaire produit -----
let produitEnCours = null;
let photosEnCours = [];

function afficherApercus() {
  document.getElementById("apercus").innerHTML = photosEnCours
    .map(function (src, i) {
      return `<div class='mini'><img src='${src}' alt=''><button type='button' data-i='${i}'>×</button></div>`;
    })
    .join("");
}

document.getElementById("apercus").addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (!b) {
    return;
  }
  photosEnCours.splice(Number(b.dataset.i), 1);
  afficherApercus();
});

document
  .getElementById("champPhotos")
  .addEventListener("change", async function (e) {
    const fichiers = Array.from(e.target.files);
    for (const f of fichiers) {
      if (photosEnCours.length >= 4) {
        break;
      }
      photosEnCours.push(await reduire(f, 500));
    }
    e.target.value = "";
    afficherApercus();
  });

function ouvrirFormulaire() {
  produitEnCours = null;
  photosEnCours = [];
  fixer("titreFormulaire", "Ajouter un produit");
  document.getElementById("champNom").value = "";
  document.getElementById("champPrix").value = "";
  document.getElementById("champCategorie").selectedIndex = 0;
  document.getElementById("champDuree").value = "30";
  document.getElementById("champDescription").value = "";
  fixer("messageProduit", "");
  afficherApercus();
  document.getElementById("fond").classList.add("ouvert");
}

function modifierProduit(id) {
  const p = lire("produits").find(function (x) {
    return x.id === id;
  });
  if (!p) {
    return;
  }
  produitEnCours = id;
  photosEnCours = photosDe(p).slice();
  fixer("titreFormulaire", "Modifier le produit");
  document.getElementById("champNom").value = p.nom;
  document.getElementById("champPrix").value = p.prix;
  document.getElementById("champCategorie").value = p.categorie;
  document.getElementById("champDescription").value = p.description || "";
  fixer("messageProduit", "");
  afficherApercus();
  document.getElementById("fond").classList.add("ouvert");
}

function fermerFormulaire() {
  document.getElementById("fond").classList.remove("ouvert");
}

function enregistrerProduit() {
  const nom = document.getElementById("champNom").value.trim();
  const prix = document.getElementById("champPrix").value.trim();
  const message = document.getElementById("messageProduit");
  if (!nom || !prix) {
    message.textContent = "Le nom et le prix sont obligatoires.";
    message.className = "message erreur";
    return;
  }
  const produits = lire("produits");
  const donnees = {
    nom: nom,
    prix: prix,
    categorie: document.getElementById("champCategorie").value,
    description: document.getElementById("champDescription").value.trim(),
    photos: photosEnCours.slice(),
  };
  if (produitEnCours) {
    const p = produits.find(function (x) {
      return x.id === produitEnCours;
    });
    Object.assign(p, donnees);
    delete p.photo;
  } else {
    const duree = Number(document.getElementById("champDuree").value) || 30;
    produits.push(
      Object.assign(
        {
          id: "p" + Date.now(),
          vendeur: numero,
          vendu: false,
          date: new Date().toISOString(),
          expire: new Date(Date.now() + duree * JOUR).toISOString(),
        },
        donnees,
      ),
    );
  }
  try {
    ecrire("produits", produits);
  } catch (erreur) {
    message.textContent = `Mémoire pleine : supprimez d'anciens produits ou utilisez moins de photos.`;
    message.className = "message erreur";
    return;
  }
  fermerFormulaire();
  afficherProduits();
  afficherChiffres();
}

// ----- Messages -----
let conversationOuverte = null;

function conversations() {
  const table = {};
  mesMessages().forEach(function (m) {
    const cle = m.produitId + "|" + m.clientId;
    if (!table[cle]) {
      table[cle] = {
        cle: cle,
        produitId: m.produitId,
        clientId: m.clientId,
        clientNom: "",
        messages: [],
      };
    }
    table[cle].messages.push(m);
    if (m.de === "client" && m.clientNom) {
      table[cle].clientNom = m.clientNom;
    }
  });
  return Object.values(table).sort(function (a, b) {
    return (
      new Date(b.messages[b.messages.length - 1].date) -
      new Date(a.messages[a.messages.length - 1].date)
    );
  });
}

function afficherConversations() {
  const zone = document.getElementById("zoneMessages");
  const convs = conversations();
  if (conversationOuverte) {
    afficherConversation(zone, convs);
    return;
  }
  if (convs.length === 0) {
    zone.innerHTML = `<div class='vide'>Aucun message pour le moment. Quand un client vous écrit depuis votre boutique, la discussion apparaît ici.</div>`;
    return;
  }
  zone.innerHTML = convs
    .map(function (c) {
      const dernier = c.messages[c.messages.length - 1];
      const nonLus = c.messages.filter(function (m) {
        return m.de === "client" && !m.lu;
      }).length;
      return `<div class='conv' data-cle='${c.cle}'>
      <div class='conv-haut'><b>${esc(c.clientNom || "Client")}</b>${nonLus ? `<span class='pastille'>${nonLus}</span>` : ""}</div>
      <div class='conv-produit'>${esc(produitNom(c.produitId))}</div>
      <div class='conv-texte'>${esc(dernier.texte)}</div>
      <div class='conv-date'>${dateCourte(dernier.date)}</div>
    </div>`;
    })
    .join("");
}

function afficherConversation(zone, convs) {
  const c = convs.find(function (x) {
    return x.cle === conversationOuverte;
  });
  if (!c) {
    conversationOuverte = null;
    afficherConversations();
    return;
  }
  const tous = lire("messages");
  let change = false;
  tous.forEach(function (m) {
    if (
      m.vendeur === numero &&
      m.produitId === c.produitId &&
      m.clientId === c.clientId &&
      m.de === "client" &&
      !m.lu
    ) {
      m.lu = true;
      change = true;
    }
  });
  if (change) {
    ecrire("messages", tous);
    afficherChiffres();
  }
  zone.innerHTML = `<button class='retour' data-retour='1'>← Retour</button>
    <h3>${esc(c.clientNom || "Client")} • ${esc(produitNom(c.produitId))}</h3>
    <div class='fil' id='fil'>${c.messages
      .map(function (m) {
        return `<div class='bulle ${m.de === "vendeur" ? "moi" : "lui"}'>${esc(m.texte)}<span>${dateCourte(m.date)}</span></div>`;
      })
      .join("")}</div>
    <div class='envoi'><input type='text' id='champReponse' placeholder='Votre réponse...'><button class='bouton' data-envoyer='1'>Envoyer</button></div>`;
  const fil = document.getElementById("fil");
  fil.scrollTop = fil.scrollHeight;
}

function envoyerReponse() {
  const champ = document.getElementById("champReponse");
  const texte = champ.value.trim();
  if (!texte) {
    return;
  }
  const c = conversations().find(function (x) {
    return x.cle === conversationOuverte;
  });
  if (!c) {
    return;
  }
  const tous = lire("messages");
  tous.push({
    id: "m" + Date.now(),
    vendeur: numero,
    produitId: c.produitId,
    clientId: c.clientId,
    clientNom: c.clientNom,
    texte: texte,
    de: "vendeur",
    date: new Date().toISOString(),
    lu: true,
  });
  ecrire("messages", tous);
  afficherConversations();
}

document.getElementById("zoneMessages").addEventListener("click", function (e) {
  const conv = e.target.closest(".conv");
  if (conv) {
    conversationOuverte = conv.dataset.cle;
    afficherConversations();
    return;
  }
  if (e.target.closest("[data-retour]")) {
    conversationOuverte = null;
    afficherConversations();
    return;
  }
  if (e.target.closest("[data-envoyer]")) {
    envoyerReponse();
  }
});
document
  .getElementById("zoneMessages")
  .addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.id === "champReponse") {
      envoyerReponse();
    }
  });

// ----- Avis -----
function afficherAvis() {
  const liste = mesAvis();
  const zone = document.getElementById("zoneAvis");
  if (liste.length === 0) {
    zone.innerHTML = `<div class='vide'>Aucun avis pour le moment. Les clients peuvent en laisser depuis votre boutique.</div>`;
    return;
  }
  const moyenne =
    liste.reduce(function (s, a) {
      return s + a.note;
    }, 0) / liste.length;
  zone.innerHTML =
    `<div class='carte'><b style='font-size:22px'>${moyenne.toFixed(1)}</b> <span class='etoiles'>${etoiles(Math.round(moyenne))}</span> <span>${liste.length} avis</span></div>` +
    liste
      .map(function (a) {
        return `<div class='avis'>
        <span class='etoiles'>${etoiles(a.note)}</span> <b>${esc(a.auteur)}</b>
        <div style='font-size:11px;color:#999'>${dateCourte(a.date)}</div>
        <p style='margin-top:6px'>${esc(a.texte)}</p>
        ${a.reponse ? `<div class='reponse'><b>Votre réponse :</b> ${esc(a.reponse)}</div>` : `<button class='bouton clair' data-repondre='${a.id}'>Répondre</button>`}
      </div>`;
      })
      .join("");
}

document.getElementById("zoneAvis").addEventListener("click", function (e) {
  const b = e.target.closest("[data-repondre]");
  if (!b) {
    return;
  }
  const texte = prompt("Votre réponse au client :");
  if (!texte) {
    return;
  }
  const tous = lire("avis");
  const a = tous.find(function (x) {
    return x.id === b.dataset.repondre;
  });
  if (a) {
    a.reponse = texte.trim();
    ecrire("avis", tous);
    afficherAvis();
  }
});

// ----- Statistiques -----
function afficherStats() {
  const evts = lire("evenements").filter(function (e) {
    return e.vendeur === numero;
  });
  const favs = lire("favoris");
  const prods = mesProduits();
  const zone = document.getElementById("zoneStats");

  const lignes = prods
    .map(function (p) {
      return {
        nom: p.nom,
        vues: evts.filter(function (e) {
          return e.type === "vue" && e.produitId === p.id;
        }).length,
        contacts: evts.filter(function (e) {
          return e.type === "contact" && e.produitId === p.id;
        }).length,
        favoris: favs.filter(function (f) {
          return f.produitId === p.id;
        }).length,
      };
    })
    .sort(function (a, b) {
      return b.vues - a.vues;
    })
    .slice(0, 5);
  const maxVues = Math.max(
    1,
    ...lignes.map(function (l) {
      return l.vues;
    }),
  );

  const heures = new Array(24).fill(0);
  evts.forEach(function (e) {
    heures[new Date(e.date).getHours()]++;
  });
  const maxHeure = Math.max(1, ...heures);

  const quartiers = {};
  evts.forEach(function (e) {
    if (e.quartier) {
      quartiers[e.quartier] = (quartiers[e.quartier] || 0) + 1;
    }
  });
  const listeQuartiers = Object.keys(quartiers)
    .map(function (q) {
      return { nom: q, n: quartiers[q] };
    })
    .sort(function (a, b) {
      return b.n - a.n;
    })
    .slice(0, 5);
  const maxQuartier = Math.max(
    1,
    ...listeQuartiers.map(function (q) {
      return q.n;
    }),
  );

  let html = `<div class='carte'><b>Produits les plus vus</b>`;
  if (lignes.length === 0) {
    html += `<p class='aide'>Pas encore de produits.</p>`;
  }
  lignes.forEach(function (l) {
    html += `<div class='ligne-stat'>${esc(l.nom)} <span style='color:#777'>• ${l.vues} vue${l.vues > 1 ? "s" : ""} • ${l.contacts} contact${l.contacts > 1 ? "s" : ""} • ♥ ${l.favoris}</span>
      <div class='barre-fond'><div class='barre-rempli' style='width:${Math.round((l.vues / maxVues) * 100)}%'></div></div></div>`;
  });
  html += `</div>`;

  html += `<div class='carte'><b>Heures où les clients visitent</b>
    <div class='heures'>${heures
      .map(function (n, h) {
        return `<div style='height:${Math.round((n / maxHeure) * 100)}%' title='${h} h : ${n}'></div>`;
      })
      .join("")}</div>
    <div class='axe'><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>23 h</span></div></div>`;

  html += `<div class='carte'><b>Quartiers des clients</b>`;
  if (listeQuartiers.length === 0) {
    html += `<p class='aide'>Pas encore d'information. Les clients choisissent leur quartier en haut de votre boutique.</p>`;
  }
  listeQuartiers.forEach(function (q) {
    html += `<div class='ligne-stat'>${esc(q.nom)} <span style='color:#777'>• ${q.n}</span>
      <div class='barre-fond'><div class='barre-rempli' style='width:${Math.round((q.n / maxQuartier) * 100)}%'></div></div></div>`;
  });
  html += `</div>`;
  zone.innerHTML = html;
}

// ----- Ma boutique -----
let logoEnCours = null;

function remplirBoutique() {
  document.getElementById("boutiqueNom").value = vendeur.boutique || "";
  document.getElementById("boutiqueQuartier").value = vendeur.quartier || "";
  document.getElementById("boutiqueAdresse").value = vendeur.adresse || "";
  document.getElementById("boutiqueLat").value = vendeur.lat || "";
  document.getElementById("boutiqueLng").value = vendeur.lng || "";
  let texte = `Votre boutique n'est pas encore vérifiée.`;
  if (vendeur.verification === "oui") {
    texte = "✔ Votre boutique est vérifiée. Le badge apparaît sur votre page.";
  } else if (vendeur.verification === "demande") {
    texte = "Votre demande est en cours de contrôle.";
  }
  fixer("texteVerification", texte);
}

document
  .getElementById("champLogo")
  .addEventListener("change", async function (e) {
    if (e.target.files[0]) {
      logoEnCours = await reduire(e.target.files[0], 200);
    }
  });

function enregistrerBoutique() {
  vendeur.boutique = document.getElementById("boutiqueNom").value.trim();
  vendeur.quartier = document.getElementById("boutiqueQuartier").value.trim();
  vendeur.adresse = document.getElementById("boutiqueAdresse").value.trim();
  const lat = parseFloat(
    document.getElementById("boutiqueLat").value.replace(",", "."),
  );
  const lng = parseFloat(
    document.getElementById("boutiqueLng").value.replace(",", "."),
  );
  vendeur.lat = isNaN(lat) ? "" : lat;
  vendeur.lng = isNaN(lng) ? "" : lng;
  if (logoEnCours) {
    vendeur.logo = logoEnCours;
  }
  const m = document.getElementById("messageBoutique");
  try {
    sauverVendeur();
  } catch (erreur) {
    m.textContent = "Mémoire pleine : choisissez un logo plus petit.";
    m.className = "message erreur";
    return;
  }
  afficherEntete();
  m.textContent = "Boutique enregistrée.";
  m.className = "message succes";
}

function utiliserPosition() {
  const m = document.getElementById("messageBoutique");
  if (!navigator.geolocation) {
    m.textContent = `La position n'est pas disponible sur cet appareil.`;
    m.className = "message erreur";
    return;
  }
  navigator.geolocation.getCurrentPosition(
    function (pos) {
      document.getElementById("boutiqueLat").value =
        pos.coords.latitude.toFixed(5);
      document.getElementById("boutiqueLng").value =
        pos.coords.longitude.toFixed(5);
      m.textContent = "Position trouvée. Touchez Enregistrer ma boutique.";
      m.className = "message succes";
    },
    function () {
      m.textContent =
        "Position refusée ou indisponible. Tapez les coordonnées à la main.";
      m.className = "message erreur";
    },
  );
}

function demanderVerification() {
  vendeur.verification = "demande";
  sauverVendeur();
  afficherEntete();
  remplirBoutique();
  toast("Demande envoyée.");
}
function simulerValidation() {
  vendeur.verification = "oui";
  sauverVendeur();
  afficherEntete();
  remplirBoutique();
  toast("Badge vérifié activé (test).");
}

// ----- Nouveaux messages : on surveille toutes les 4 secondes -----
let dernierNbClient = mesMessages().filter(function (m) {
  return m.de === "client";
}).length;

function surveiller() {
  const msgs = mesMessages().filter(function (m) {
    return m.de === "client";
  });
  if (msgs.length > dernierNbClient) {
    toast(
      "Nouveau message de " + (msgs[msgs.length - 1].clientNom || "un client"),
    );
    if (
      !document.getElementById("onglet-messages").classList.contains("cache")
    ) {
      const champ = document.getElementById("champReponse");
      const valeur = champ ? champ.value : "";
      afficherConversations();
      const apres = document.getElementById("champReponse");
      if (apres) {
        apres.value = valeur;
      }
    }
  }
  dernierNbClient = msgs.length;
  afficherChiffres();
}
setInterval(surveiller, 4000);
window.addEventListener("storage", surveiller);

afficherEntete();
afficherChiffres();
afficherProduits();
