// 1. LIRE FICHIER

async function lireFichier(chemin) {
    let response = await fetch(chemin);
    let contenu  = await response.text();
    return contenu;
}


// 2. VALIDER

async function valider(contenuXML, contenuXSD) {
    let result = await xmllint.validateXML({
        xml: contenuXML,
        schema: contenuXSD
    });
    return result;
}


// 3. PARSER

function convertirEnDom(contenuXML) {
    let parser = new DOMParser();
    let xmlDom = parser.parseFromString(contenuXML, "text/xml");
    return xmlDom;
}


// 4. EXPLOITER

function exploiter(xmlDom) {
    window.xmlDocGlobal = xmlDom;
    construireNav();
    afficherAccueil();
}


// PAGINATION

function paginer(liste, page) {
    let debut   = (page - 1) * 5;
    let tranche = liste.slice(debut, debut + 5);
    let total   = Math.ceil(liste.length / 5);
    return { tranche, total };
}


// FILTRE TABLEAU

function filtrerTableau(inputId, tbodyId) {
    let input = document.getElementById(inputId).value.toLowerCase();
    let rows  = document.getElementById(tbodyId).getElementsByTagName("tr");

    for (let i = 0; i < rows.length; i++) {
        let texte = rows[i].textContent.toLowerCase();
        if (texte.includes(input)) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}


// MENU

function construireNav() {
    let nav = document.getElementById("navLinks");

    nav.innerHTML = `
        <li class="menu-item">
            <a class="menu-link" href="#" onclick="afficherAccueil();">
                Accueil
            </a>
        </li>
        <li class="menu-item">
            <a class="menu-link" href="#" onclick="afficherProduits();">
                Liste des Produits
            </a>
        </li>
        <li class="menu-item">
            <a class="menu-link" href="#" onclick="afficherClients();">
                Liste des Clients
            </a>
        </li>
        <li class="menu-item">
            <a class="menu-link" href="#" onclick="afficherCommandes();">
                Liste des Commandes
            </a>
        </li>
        <li class="menu-item dropdown">
            <a class="menu-link dropdown-toggle" href="#" data-bs-toggle="dropdown">
                Admin
            </a>
            <ul class="dropdown-menu dropdown-menu-dark">
                <li><a class="dropdown-item" href="#" >Mon profil</a></li>
                <li><a class="dropdown-item" href="#" >Changer mot de passe</a></li>
                <li><a class="dropdown-item" href="#" >Déconnexion</a></li>
            </ul>
        </li>
    `;
}


// ACCUEIL

function afficherAccueil() {
    let app = document.getElementById("app");

    app.innerHTML = `
        <h2 class="text-center">Notre Galerie</h2>
        <p class="page-description text-center">Découvrez notre sélection de produits high-tech disponibles dans notre magasin Tech-Store.</p>

        <div class="row gallery-row justify-content-center">
            <div class="col-md-4 mb-4">
                <div class="card shadow-sm">
                    <img src="images/techstore.png" alt="Tech-Store Logo" class="card-img-top" style="height: 80px; object-fit: contain; padding: 10px;">
                    <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600" class="img-fluid gallery-img" alt="Magasin Tech" style="border-radius: 0 0 8px 8px;">
                </div>
            </div>
            <div class="col-md-4 mb-4">
                <div class="card shadow-sm">
                    <img src="images/techstore.png" alt="Tech-Store Logo" class="card-img-top" style="height: 80px; object-fit: contain; padding: 10px;">
                    <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=600" class="img-fluid gallery-img" alt="Produits Tech" style="border-radius: 0 0 8px 8px;">
                </div>
            </div>
            <div class="col-md-4 mb-4">
                <div class="card shadow-sm">
                    <img src="images/techstore.png" alt="Tech-Store Logo" class="card-img-top" style="height: 80px; object-fit: contain; padding: 10px;">
                    <img src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600" class="img-fluid gallery-img" alt="Electronics" style="border-radius: 0 0 8px 8px;">
                </div>
            </div>
        </div>
    `;
}


// PRODUITS

function afficherProduits(page = 1) {
    let app    = document.getElementById("app");
    let noeuds = xmlDocGlobal.getElementsByTagName("produit");

    let produits = [];
    for (let i = 0; i < noeuds.length; i++) {
        produits.push(noeuds[i]);
    }

    let resultat = paginer(produits, page);
    let tranche  = resultat.tranche;
    let total    = resultat.total;

    app.innerHTML = `
        <h2>Liste des Produits</h2>

        <input type="text" id="filtreProduits" class="form-control form-control-dark"
               placeholder="Rechercher..." oninput="filtrerTableau('filtreProduits', 'produitsBody')" />

        <div class="card-dark">
            <div class="table-responsive">
                <table class="table table-dark">
                    <thead>
                        <tr>
                            <th>Réf</th>
                            <th>Nom</th>
                            <th>Marque</th>
                            <th>Prix (TND)</th>
                            <th>Quantité</th>
                            <th>Dépôt</th>
                            <th>Promo</th>
                        </tr>
                    </thead>
                    <tbody id="produitsBody"></tbody>
                </table>
            </div>
        </div>
        <div class="pagination-container">
            <div class="pagination-zone" id="paginationProduits"></div>
        </div>
    `;

    let tbody  = document.getElementById("produitsBody");
    let lignes = "";
    for (let i = 0; i < tranche.length; i++) {
        let ref    = tranche[i].getAttribute("ref");
        let promo  = tranche[i].getAttribute("promo");
        let nom    = tranche[i].getElementsByTagName("nom")[0].textContent;
        let marque = tranche[i].getElementsByTagName("nom")[0].getAttribute("marque");
        let prix   = tranche[i].getElementsByTagName("prix")[0].textContent;
        let qte    = tranche[i].getElementsByTagName("quantite")[0].textContent;
        let depot  = tranche[i].getElementsByTagName("quantite")[0].getAttribute("depot");

        let badgePromo = "badge-danger";
        if (promo === "Oui") badgePromo = "badge-success";

        lignes += `
            <tr>
                <td>${ref}</td>
                <td>${nom}</td>
                <td>${marque}</td>
                <td>${prix}</td>
                <td>${qte}</td>
                <td>${depot}</td>
                <td><span class="badge ${badgePromo}">${promo}</span></td>
            </tr>`;
    }
    tbody.innerHTML = lignes;

    let pag     = "";
    let pagPrec = page - 1;
    if (page === 1) pagPrec = 1;
    pag += `<a href="#" onclick="afficherProduits(${pagPrec});"
               class="btn btn-sm btn-outline-secondary">Précédent</a>`;

    for (let i = 1; i <= total; i++) {
        let style = "btn-outline-secondary";
        if (i === page) style = "btn-primary";
        pag += `<a href="#" onclick="afficherProduits(${i});"
                   class="btn btn-sm ${style}">${i}</a>`;
    }

    let pagSuiv = page + 1;
    if (page === total) pagSuiv = total;
    pag += `<a href="#" onclick="afficherProduits(${pagSuiv});"
               class="btn btn-sm btn-outline-secondary">Suivant</a>`;

    document.getElementById("paginationProduits").innerHTML = pag;
}


// CLIENTS

function afficherClients(page = 1) {
    let app    = document.getElementById("app");
    let noeuds = xmlDocGlobal.getElementsByTagName("client");

    let clients = [];
    for (let i = 0; i < noeuds.length; i++) {
        clients.push(noeuds[i]);
    }

    let resultat = paginer(clients, page);
    let tranche  = resultat.tranche;
    let total    = resultat.total;

    app.innerHTML = `
        <h2>Liste des Clients</h2>

        <input type="text" id="filtreClients" class="form-control form-control-dark"
               placeholder="Rechercher..." oninput="filtrerTableau('filtreClients', 'clientsBody')" />

        <div class="card-dark">
            <div class="table-responsive">
                <table class="table table-dark">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nom</th>
                            <th>Ville</th>
                            <th>Fidélité</th>
                            <th>Total (TND)</th>
                            <th>Dernier achat</th>
                            <th>Email</th>
                        </tr>
                    </thead>
                    <tbody id="clientsBody"></tbody>
                </table>
            </div>
        </div>
        <div class="pagination-container">
            <div class="pagination-zone" id="paginationClients"></div>
        </div>
    `;

    let tbody  = document.getElementById("clientsBody");
    let lignes = "";
    for (let i = 0; i < tranche.length; i++) {
        let id       = tranche[i].getAttribute("id");
        let fidelite = tranche[i].getAttribute("fidelite");
        let nom      = tranche[i].getElementsByTagName("nom")[0].textContent;
        let ville    = tranche[i].getElementsByTagName("nom")[0].getAttribute("ville");
        let total2   = tranche[i].getElementsByTagName("achat")[0].getAttribute("total");
        let achat    = tranche[i].getElementsByTagName("achat")[0].textContent;
        let email    = tranche[i].getElementsByTagName("email")[0].textContent;
        let valide   = tranche[i].getElementsByTagName("email")[0].getAttribute("valide");

        let badgeFidelite = "badge-none";
        if (fidelite === "Or")     badgeFidelite = "badge-or";
        if (fidelite === "Argent") badgeFidelite = "badge-argent";
        if (fidelite === "Bronze") badgeFidelite = "badge-bronze";

        let emailHtml = '<span class="email-invalid">' + email + '</span>';
        if (valide === "Oui") emailHtml = '<span class="email-valid">' + email + '</span>';

        lignes += `
            <tr>
                <td>${id}</td>
                <td>${nom}</td>
                <td>${ville}</td>
                <td><span class="badge ${badgeFidelite}">${fidelite}</span></td>
                <td>${total2}</td>
                <td>${achat}</td>
                <td>${emailHtml}</td>
            </tr>`;
    }
    tbody.innerHTML = lignes;

    let pag     = "";
    let pagPrec = page - 1;
    if (page === 1) pagPrec = 1;
    pag += `<a href="#" onclick="afficherClients(${pagPrec}); return false;"
               class="btn btn-sm btn-outline-secondary">Précédent</a>`;

    for (let i = 1; i <= total; i++) {
        let style = "btn-outline-secondary";
        if (i === page) style = "btn-primary";
        pag += `<a href="#" onclick="afficherClients(${i}); return false;"
                   class="btn btn-sm ${style}">${i}</a>`;
    }

    let pagSuiv = page + 1;
    if (page === total) pagSuiv = total;
    pag += `<a href="#" onclick="afficherClients(${pagSuiv}); return false;"
               class="btn btn-sm btn-outline-secondary">Suivant</a>`;

    document.getElementById("paginationClients").innerHTML = pag;
}


// COMMANDES

function afficherCommandes(page = 1) {
    let app    = document.getElementById("app");
    let noeuds = xmlDocGlobal.getElementsByTagName("commande");

    let commandes = [];
    for (let i = 0; i < noeuds.length; i++) {
        commandes.push(noeuds[i]);
    }

    let resultat = paginer(commandes, page);
    let tranche  = resultat.tranche;
    let total    = resultat.total;

    app.innerHTML = `
        <h2>Liste des Commandes</h2>

        <input type="text" id="filtreCommandes" class="form-control form-control-dark"
               placeholder="Rechercher..." oninput="filtrerTableau('filtreCommandes', 'commandesBody')" />

        <div class="card-dark">
            <div class="table-responsive">
                <table class="table table-dark">
                    <thead>
                        <tr>
                            <th>N°</th>
                            <th>Date</th>
                            <th>Payée</th>
                            <th>Mode livraison</th>
                            <th>Statut</th>
                            <th>Poids (kg)</th>
                        </tr>
                    </thead>
                    <tbody id="commandesBody"></tbody>
                </table>
            </div>
        </div>
        <div class="pagination-container">
            <div class="pagination-zone" id="paginationCommandes"></div>
        </div>
    `;

    let tbody  = document.getElementById("commandesBody");
    let lignes = "";
    for (let i = 0; i < tranche.length; i++) {
        let num    = tranche[i].getAttribute("num");
        let paye   = tranche[i].getAttribute("paye");
        let date   = tranche[i].getElementsByTagName("date")[0].textContent;
        let mode   = tranche[i].getElementsByTagName("livraison")[0].getAttribute("mode");
        let statut = tranche[i].getElementsByTagName("livraison")[0].textContent;
        let poids  = tranche[i].getElementsByTagName("poids")[0].textContent;

        let badgePaye = "badge-danger";
        if (paye === "Oui") badgePaye = "badge-success";

        lignes += `
            <tr>
                <td>${num}</td>
                <td>${date}</td>
                <td><span class="badge ${badgePaye}">${paye}</span></td>
                <td>${mode}</td>
                <td>${statut}</td>
                <td>${poids}</td>
            </tr>`;
    }
    tbody.innerHTML = lignes;

    let pag     = "";
    let pagPrec = page - 1;
    if (page === 1) pagPrec = 1;
    pag += `<a href="#" onclick="afficherCommandes(${pagPrec}); return false;"
               class="btn btn-sm btn-outline-secondary">Précédent</a>`;

    for (let i = 1; i <= total; i++) {
        let style = "btn-outline-secondary";
        if (i === page) style = "btn-primary";
        pag += `<a href="#" onclick="afficherCommandes(${i}); return false;"
                   class="btn btn-sm ${style}">${i}</a>`;
    }

    let pagSuiv = page + 1;
    if (page === total) pagSuiv = total;
    pag += `<a href="#" onclick="afficherCommandes(${pagSuiv}); return false;"
               class="btn btn-sm btn-outline-secondary">Suivant</a>`;

    document.getElementById("paginationCommandes").innerHTML = pag;
}



// MAIN

async function main() {
    // LIRE
    let contenuXML = await lireFichier("magasin.xml");
    let contenuXSD = await lireFichier("notreShema.xsd");

    // VALIDER
    let resultat = await valider(contenuXML, contenuXSD);

    if (resultat.errors) {
        alert("Document XML non valide");
        document.getElementById("app").innerHTML = `
            <div class="alert alert-danger">
                Document XML non valide
            </div>`;
        return;
    }

    // PARSER
    let xmlDom = convertirEnDom(contenuXML);

    // EXPLOITER
    exploiter(xmlDom);
}

main();
