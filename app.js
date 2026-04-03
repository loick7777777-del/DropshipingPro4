// Accès : codes-valid.js (VALID_CODES) + auth-core.js (tryLogin, showError, releaseActivationOnLogout)

// Afficher le panneau admin
function showAdminPanel() {
  const loginPage = document.getElementById('login-page');
  const dashboardPage = document.getElementById('dashboard-page');
  const nav = document.getElementById('nav');
  const footer = document.getElementById('footer');

  // Cacher toutes les pages
  document.querySelectorAll('.page').forEach(p => {
    p.classList.add('hidden');
    p.classList.remove('active');
  });

  // Créer la page admin si elle n'existe pas
  let adminPage = document.getElementById('admin-page');
  if (!adminPage) {
    adminPage = document.createElement('div');
    adminPage.id = 'admin-page';
    adminPage.className = 'page active';
    adminPage.innerHTML = `
      <div class="admin-container" style="max-width: 1200px; margin: 100px auto; padding: 40px; background: rgba(0,0,0,0.9); border-radius: 20px; border: 1px solid #333;">
        <h1 style="text-align: center; margin-bottom: 30px; color: #fff;">PANNEAU ADMIN — CODES D'ACCÈS</h1>
        <div id="admin-stats" style="text-align: center; margin-bottom: 30px; font-size: 1.2rem; color: #ccc;"></div>
        <div style="overflow-x: auto;">
          <table id="admin-table" style="width: 100%; border-collapse: collapse; color: #fff;">
            <thead>
              <tr style="background: #1a1a1a;">
                <th style="padding: 15px; border: 1px solid #333; text-align: left;">CODE</th>
                <th style="padding: 15px; border: 1px solid #333; text-align: left;">STATUT</th>
                <th style="padding: 15px; border: 1px solid #333; text-align: left;">NOM APPRENANT</th>
                <th style="padding: 15px; border: 1px solid #333; text-align: left;">DATE ACTIVATION</th>
                <th style="padding: 15px; border: 1px solid #333; text-align: center;">ACTION</th>
              </tr>
            </thead>
            <tbody id="admin-tbody"></tbody>
          </table>
        </div>
        <div style="text-align: center; margin-top: 30px; display: flex; gap: 20px; justify-content: center; flex-wrap: wrap;">
          <button id="btn-export-csv" style="background: linear-gradient(45deg, #00ffff, #00ffcc); color: #000; padding: 15px 30px; border: none; border-radius: 25px; font-weight: 600; cursor: pointer;">EXPORTER CSV</button>
          <button id="btn-logout-admin" style="background: linear-gradient(45deg, #ff4444, #ff6b6b); color: #fff; padding: 15px 30px; border: none; border-radius: 25px; font-weight: 600; cursor: pointer;">DÉCONNEXION ADMIN</button>
        </div>
      </div>
    `;
    document.body.insertBefore(adminPage, footer);

    // Event listeners
    document.getElementById('btn-logout-admin').addEventListener('click', () => {
      Promise.resolve(releaseActivationOnLogout()).finally(() => {
        window.location.href = 'index.html';
      });
    });

    document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
  }

  adminPage.classList.remove('hidden');
  adminPage.classList.add('active');

  if (nav) nav.classList.add('hidden');
  if (footer) footer.classList.remove('hidden');

  renderAdminTable();
}

// Rendu du tableau admin
function renderAdminTable() {
  const tbody = document.getElementById('admin-tbody');
  const statsDiv = document.getElementById('admin-stats');
  if (!tbody || !statsDiv) return;

  let usedCount = 0;
  let html = '';

  VALID_CODES.forEach(code => {
    const saved = JSON.parse(localStorage.getItem('ds_activation_' + code) || 'null');
    const isUsed = saved !== null;
    if (isUsed) usedCount++;

    const status = isUsed ? 
      '<span style="color: #ff4444;">🔴 UTILISÉ</span>' : 
      '<span style="color: #00cc66;">✅ LIBRE</span>';
    const name = saved ? saved.name : '-';
    const date = saved ? new Date(saved.activatedAt).toLocaleString('fr-FR') : '-';
    const action = isUsed ? 
      `<button onclick="resetCode('${code}')" style="background: #ff4444; color: #fff; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 0.85rem;">RÉINITIALISER</button>` : 
      '<span style="color: #666;">—</span>';

    html += `
      <tr style="background: ${isUsed ? '#1a0a0a' : '#0a1a0a'};">
        <td style="padding: 12px; border: 1px solid #333; font-family: monospace; font-size: 1.1rem;">${code}</td>
        <td style="padding: 12px; border: 1px solid #333;">${status}</td>
        <td style="padding: 12px; border: 1px solid #333;">${name}</td>
        <td style="padding: 12px; border: 1px solid #333; font-size: 0.9rem; color: #aaa;">${date}</td>
        <td style="padding: 12px; border: 1px solid #333; text-align: center;">${action}</td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  const total = VALID_CODES.length;
  statsDiv.innerHTML = `<strong style="color: #fff;">${usedCount}</strong> codes utilisés / <strong style="color: #fff;">${total}</strong> — <strong style="color: #00cc66;">${total - usedCount}</strong> codes libres`;
}

// Réinitialiser un code
function resetCode(code) {
  if (confirm(`Êtes-vous sûr de vouloir réinitialiser le code ${code} ?`)) {
    localStorage.removeItem('ds_activation_' + code);
    renderAdminTable();
  }
}

// Export CSV
function exportCSV() {
  let csv = 'CODE,STATUT,NOM,DATE_ACTIVATION\n';
  
  VALID_CODES.forEach(code => {
    const saved = JSON.parse(localStorage.getItem('ds_activation_' + code) || 'null');
    const status = saved ? 'UTILISÉ' : 'LIBRE';
    const name = saved ? saved.name : '';
    const date = saved ? saved.activatedAt : '';
    csv += `${code},${status},"${name}",${date}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'codes_formation_dropshipping.csv';
  link.click();
}

// Mettre à jour la navigation avec le nom
function updateNav() {
  const completed = getCompletedLevels().length;
  const progress = Math.round((completed / 10) * 100);
  const niveauText = completed === 1 ? 'niveau' : 'niveaux';
  const userName = localStorage.getItem('ds_user_name') || '';
  
  const navUser = document.getElementById('nav-user');
  const navProgress = document.getElementById('nav-progress');
  const navStreak = document.getElementById('nav-streak');
  
  if (navUser) navUser.textContent = userName ? `👤 ${userName}` : '👤';
  if (navProgress) navProgress.textContent = `${completed}/${10} ${niveauText} — ${progress}%`;
  if (navStreak) navStreak.textContent = `🔥 ${streak} jours`;
}

// Data
const levels = {
    1: {
        title: "Introduction au Dropshipping",
        intro: "Le dropshipping est un modèle e-commerce sans stock. Vous vendez des produits que vous ne stockez pas — votre fournisseur expédie directement chez le client. Votre rôle : créer et gérer la boutique, le marketing, et le service client.",
        sections: [
            {
                title: "Définition",
                content: "Le dropshipping = intermédiaire entre fournisseur et client. 3 acteurs : client (paie vous), vous (gardez la marge), fournisseur (expédie)."
            },
            {
                title: "Fonctionnement en 5 étapes",
                content: "Visiteur → commande → transmission fournisseur → expédition → vous gardez la différence."
            },
            {
                title: "Calcul de marge",
                content: "Prix client - coût fournisseur = marge brute. Ex : vendu 25€, acheté 8€ = marge brute 17€."
            },
            {
                title: "Avantages",
                content: "Zéro stock, faible investissement (300-500€), travail de partout, scalable."
            },
            {
                title: "Inconvénients",
                content: "Marges modestes (10-40%), délais livraison depuis Asie (7-30j), dépendance fournisseur, service client complexe."
            },
            {
                title: "Comparaison modèles",
                content: "Dropshipping (facile/marges modérées) vs Amazon FBA vs Print-on-demand vs Stock propre."
            }
        ],
        conseil: "Le dropshipping est un vrai business, pas un plan pour devenir riche rapidement. Ceux qui réussissent s'y investissent sérieusement et testent méthodiquement.",
        pointsCles: "Pas de stock. Fournisseur expédie. Marge = prix vente - prix fournisseur. Faible investissement. Dépendance fournisseur.",
        quiz: [
            {
                question: "Dans le dropshipping, qui expédie le produit au client ?",
                options: ["Le vendeur", "Le fournisseur", "Une agence", "Le client"],
                correct: 1
            },
            {
                question: "Quel est l'avantage principal du dropshipping pour débuter ?",
                options: ["Marges élevées", "Faible investissement, pas de stock", "Livraison rapide garantie", "Pas de publicité nécessaire"],
                correct: 1
            },
            {
                question: "Si un produit coûte 8€ au fournisseur et se vend 20€, la marge brute est ?",
                options: ["8€", "28€", "12€", "20€"],
                correct: 2
            }
        ]
    },
    2: {
        title: "Choisir sa Niche",
        intro: "Choisir sa niche est la décision la plus importante en dropshipping. Une niche précise permet un ciblage marketing efficace, moins de concurrence directe, et une boutique mémorable.",
        sections: [
            {
                title: "Définition",
                content: "Niche = segment précis (ex : accessoires pour chats d'appartement, pas \"animaux en général\")."
            },
            {
                title: "7 critères",
                content: "Demande existante, audience passionnée, marge 30%+, concurrence modérée, réachat possible, taille suffisante, légalité."
            },
            {
                title: "Sources d'inspiration",
                content: "Amazon Bestsellers, AliExpress Trending, Google Trends, TikTok hashtags, Pinterest."
            },
            {
                title: "Méthode \"problème à résoudre\"",
                content: "Trouver des douleurs quotidiennes et les produits qui les résolvent."
            },
            {
                title: "Validation",
                content: "Google Trends (tendance stable/croissante), Keyword Planner (volumes), Facebook Ad Library (pubs actives = demande réelle), commandes AliExpress."
            },
            {
                title: "Niches recommandées",
                content: "Bien-être, animaux, jardinage, sport à domicile, bureau/télétravail, bébé."
            },
            {
                title: "Niches à éviter",
                content: "Électronique grand public, vêtements génériques, marques déposées, médicaments, produits fragiles."
            }
        ],
        conseil: "Choisissez une niche qui vous intéresse vraiment — vous serez plus motivé à créer du contenu et comprendre vos clients.",
        pointsCles: "Niche précise = moins de concurrence. Valider avec Google Trends. Viser 30-50% de marge. Éviter les niches réglementées.",
        quiz: [
            {
                question: "Quel outil permet de vérifier si une niche est tendance dans le temps ?",
                options: ["Instagram", "Google Trends", "WhatsApp", "Word"],
                correct: 1
            },
            {
                question: "Pourquoi choisir une niche précise plutôt que de vendre de tout ?",
                options: ["Pour stocker moins", "Pour un ciblage et un marketing plus efficaces", "Les fournisseurs l'exigent", "C'est obligatoire légalement"],
                correct: 1
            },
            {
                question: "Quelle marge brute minimum viser en dropshipping ?",
                options: ["5-10%", "10-15%", "30-50%", "Plus de 80%"],
                correct: 2
            }
        ]
    },
    3: {
        title: "Trouver des Fournisseurs Fiables",
        intro: "Votre fournisseur détermine la qualité produit, les délais, et votre réputation. Un mauvais fournisseur peut ruiner votre boutique. Ce cours vous apprend à trouver, évaluer et gérer des partenaires fiables.",
        sections: [
            {
                title: "Plateformes",
                content: "AliExpress (débutants, millions de produits), CJ Dropshipping (livraison plus rapide, entrepôts EU), Spocket (fournisseurs EU/US, 3-7j), Zendrop (branding), SaleHoo (annuaire vérifié)."
            },
            {
                title: "8 critères d'évaluation",
                content: "Note 95%+, volume +1000 commandes, ancienneté 1 an+, réponse <24h, bonnes photos, options de livraison, politique retour, protection acheteur."
            },
            {
                title: "Commande d'échantillon",
                content: "OBLIGATOIRE pour vérifier qualité réelle, emballage, délai réel."
            },
            {
                title: "Communication professionnelle",
                content: "Modèle de premier message en anglais."
            },
            {
                title: "Négociation",
                content: "À partir de 100 commandes/mois, demander tarifs préférentiels, packaging marque."
            },
            {
                title: "Gestion des problèmes",
                content: "Fournisseurs alternatifs, ruptures de stock, produits défectueux, colis perdus."
            }
        ],
        conseil: "Le prix le plus bas n'est pas le bon critère. Un fournisseur fiable avec des délais constants vaut plus qu'un fournisseur moins cher mais imprévisible.",
        pointsCles: "Commander des échantillons. Note min 95%. Avoir des fournisseurs alternatifs. Communiquer en anglais. Négocier dès 100 commandes/mois.",
        quiz: [
            {
                question: "Quelle plateforme fournisseur est recommandée pour les débutants ?",
                options: ["Zendrop", "AliExpress", "Amazon FBA", "eBay"],
                correct: 1
            },
            {
                question: "Pourquoi commander un échantillon avant de vendre ?",
                options: ["Pour le revendre", "Pour contrôler la qualité réelle", "C'est une obligation légale", "Pour éviter les taxes"],
                correct: 1
            },
            {
                question: "Quelle note minimum d'avis positifs doit avoir un fournisseur ?",
                options: ["70%", "80%", "95%", "60%"],
                correct: 2
            }
        ]
    },
    4: {
        title: "Créer sa Boutique en Ligne",
        intro: "Votre boutique est votre vitrine. Un design professionnel et des fiches produits convaincantes peuvent doubler vos ventes sans changer votre budget pub.",
        sections: [
            {
                title: "Shopify recommandé",
                content: "29$/mois) : intuitif, apps, support 24h. WooCommerce gratuit mais technique."
            },
            {
                title: "Identité visuelle",
                content: "Nom de domaine pro, palette 2-3 couleurs, logo simple (Canva), typographie cohérente."
            },
            {
                title: "Pages obligatoires",
                content: "Accueil, catalogue, fiche produit, à propos, FAQ, contact, politique retour, CGV, confidentialité, mentions légales."
            },
            {
                title: "Fiche produit",
                content: "Titre avec mots-clés, 5+ photos HD, description axée bénéfices (pas caractéristiques), prix barré, avis clients, urgence, bouton d'achat visible."
            },
            {
                title: "Règle d'or copywriting",
                content: "Vendre des bénéfices pas des caractéristiques (\"soulage le dos en 15min\" > \"picots ABS 3.5mm\")."
            },
            {
                title: "Performance",
                content: "Compresser images (TinyPNG), limiter les apps, thème léger."
            },
            {
                title: "Mobile first",
                content: "70%+ du trafic vient du smartphone, tout doit être parfait sur mobile."
            }
        ],
        conseil: "Faites tester votre boutique par 5 personnes avant le lancement. Regardez où elles bloquent — ces retours valent de l'or.",
        pointsCles: "Shopify pour débuter. Pages légales obligatoires. Bénéfices > caractéristiques. Vitesse critique. Mobile first.",
        quiz: [
            {
                question: "Quelle plateforme e-commerce est recommandée pour débuter ?",
                options: ["WordPress seul", "Shopify", "Wix", "Blogger"],
                correct: 1
            },
            {
                question: "Pourquoi ne pas copier les descriptions du fournisseur ?",
                options: ["C'est interdit", "Pour se différencier et améliorer le SEO", "Elles sont trop longues", "Les fournisseurs le refusent"],
                correct: 1
            },
            {
                question: "Quelle page est indispensable pour rassurer le client ?",
                options: ["Blog de cuisine", "Forum", "Politique de retour", "Page météo"],
                correct: 2
            }
        ]
    },
    5: {
        title: "Marketing et Acquisition Clients",
        intro: "Sans clients, rien ne se vend. Le marketing est le moteur de votre business. Ce cours couvre les principaux canaux d'acquisition et la création de publicités qui convertissent.",
        sections: [
            {
                title: "Facebook/Instagram Ads",
                content: "Ciblage précis, 5-10€/jour pour débuter, format vidéo très performant, Pixel Facebook obligatoire."
            },
            {
                title: "TikTok Ads",
                content: "Coûts encore faibles, potentiel viral du contenu organique."
            },
            {
                title: "Google Shopping",
                content: "Capte l'intention d'achat directe."
            },
            {
                title: "Marketing organique",
                content: "SEO, réseaux sociaux, blog (gratuit mais lent)."
            },
            {
                title: "Modèle AIDA",
                content: "Attention (0-3s), Intérêt (3-10s), Désir (10-25s), Action (appel à l'action)."
            },
            {
                title: "Visuels performants",
                content: "Vidéos 15-30s montrant le produit en action, avec sous-titres, UGC très efficaces."
            },
            {
                title: "Stratégie en 3 phases",
                content: "Test (50-150€), Optimisation (150-500€), Scaling (500€+)."
            },
            {
                title: "Email marketing",
                content: "ROI moyen 42€ pour 1€ investi. Séquence : bienvenue, abandon panier (×3), post-achat, promotions."
            }
        ],
        conseil: "Les 3 premières secondes de votre publicité déterminent 80% de son succès. Investissez toute votre créativité dans l'accroche.",
        pointsCles: "Facebook Ads = canal principal. Modèle AIDA. Tester 3-5 variantes. Scaler les gagnantes. Email = meilleur ROI.",
        quiz: [
            {
                question: "Quel modèle structure une publicité efficace ?",
                options: ["SEO", "AIDA", "CPC", "ROI"],
                correct: 1
            },
            {
                question: "Quel format publicitaire convertit le mieux en dropshipping ?",
                options: ["Texte seul", "Image statique", "Vidéo courte montrant le produit", "Podcast audio"],
                correct: 2
            },
            {
                question: "Quel est le budget journalier recommandé pour tester une pub débutant ?",
                options: ["100€/jour", "50€/jour", "5 à 10€/jour", "Aucun budget nécessaire"],
                correct: 2
            }
        ]
    },
    6: {
        title: "Gestion des Commandes et Service Client",
        intro: "La gestion des commandes et le service client sont les coulisses de votre business — celles que le client ressent profondément. Un service irréprochable transforme des acheteurs en ambassadeurs fidèles.",
        sections: [
            {
                title: "DSers",
                content: "Automatisation complète des commandes AliExpress → Shopify (traitement en masse, suivi auto)."
            },
            {
                title: "AutoDS",
                content: "Va plus loin (surveillance prix, ajustement auto, 100% automatique)."
            },
            {
                title: "5 emails automatiques",
                content: "Confirmation, expédition + tracking, pré-livraison, post-livraison + avis, relance réachat."
            },
            {
                title: "Standards service client",
                content: "Réponse <24h, ton chaleureux, solution proactive, connaissance produits."
            },
            {
                title: "5 demandes fréquentes",
                content: "Suivi colis, délai livraison, retour, produit défectueux, confirmation non reçue."
            },
            {
                title: "Retours",
                content: "14 jours obligatoires en Europe, rembourser sans débattre pour produits défectueux."
            },
            {
                title: "Mauvais avis",
                content: "Répondre publiquement, remercier, s'excuser, proposer une solution, ne jamais supprimer."
            },
            {
                title: "Fidélisation",
                content: "5-7x moins cher que l'acquisition. Programme points, email réachat, packaging soigné."
            }
        ],
        conseil: "Écrivez une FAQ complète répondant à vos 10 questions les plus fréquentes. Vous réduirez votre support de 40-60% immédiatement.",
        pointsCles: "DSers automatise les commandes. 5 emails auto par commande. Répondre en <24h. 14j de retour en Europe. Fidéliser = 5x moins cher.",
        quiz: [
            {
                question: "Quel outil automatise les commandes entre AliExpress et Shopify ?",
                options: ["Klavi yo", "DSers", "Google Analytics", "Canva"],
                correct: 1
            },
            {
                question: "Quel délai maximum pour répondre à un client ?",
                options: ["7 jours", "3 jours", "24 heures", "1 mois"],
                correct: 2
            },
            {
                question: "Comment gérer un mauvais avis client ?",
                options: ["Le supprimer", "L'ignorer", "Répondre publiquement et proposer une solution", "Contacter l'hébergeur"],
                correct: 2
            }
        ]
    },
    7: {
        title: "Analyser ses Performances",
        intro: "Ce que vous ne mesurez pas, vous ne pouvez pas l'améliorer. Les dropshippers qui réussissent durablement analysent leurs chiffres chaque semaine.",
        sections: [
            {
                title: "Taux de conversion (TC)",
                content: "(commandes ÷ visiteurs) × 100. Bon : 1-3%. <0.5% = problème critique."
            },
            {
                title: "CPA",
                content: "Budget pub ÷ ventes. Doit être inférieur à la marge brute par commande."
            },
            {
                title: "ROAS",
                content: "Revenus pub ÷ budget pub. Rentable dès 2-3. >5 = excellent."
            },
            {
                title: "LTV",
                content: "Revenu total par client sur toute sa durée de vie. Permet de savoir combien dépenser en acquisition."
            },
            {
                title: "Autres KPIs",
                content: "Abonbon panier (normal 65-75%), AOV, taux de retour, taux d'ouverture email (bon : 20-30%)."
            },
            {
                title: "Google Analytics 4 + Pixel Facebook",
                content: "Outils gratuits et indispensables à installer dès le 1er jour."
            },
            {
                title: "Tableau de bord Shopify",
                content: "Ventes totales, visiteurs, produits les plus vendus."
            },
            {
                title: "Tableau de bord hebdomadaire",
                content: "30 min chaque lundi pour noter et comparer les métriques."
            },
            {
                title: "Guide diagnostic",
                content: "TC faible → boutique. CPA élevé → pub. Abandon panier élevé → checkout."
            }
        ],
        conseil: "Vérification rapide chaque matin (5 min), analyse approfondie chaque lundi (30 min), bilan mensuel (2h). C'est suffisant.",
        pointsCles: "TC idéal 1-3%. CPA < marge brute. ROAS min 2-3. GA4 + Pixel dès le jour 1. Tableau de bord hebdomadaire.",
        quiz: [
            {
                question: "Que mesure le ROAS ?",
                options: ["Nombre de visiteurs", "Revenu généré pour chaque euro de pub", "Stock disponible", "Délai de livraison"],
                correct: 1
            },
            {
                question: "Quel est un bon taux de conversion en e-commerce ?",
                options: ["10-20%", "0.1%", "1-3%", "50%"],
                correct: 2
            },
            {
                question: "Si le taux d'abandon de panier est très élevé, que faire en priorité ?",
                options: ["Baisser tous les prix", "Fermer la boutique", "Améliorer le checkout et mettre en place des emails de relance", "Changer de niche"],
                correct: 2
            }
        ]
    },
    8: {
        title: "Aspects Légaux et Fiscaux",
        intro: "Le dropshipping est soumis aux mêmes obligations qu'un commerce traditionnel. Ignorer les aspects légaux peut coûter très cher.",
        sections: [
            {
                title: "Auto-entrepreneur",
                content: "Statut idéal pour débuter (gratuit, charges proportionnelles 12.8%, franchise TVA jusqu'à 85 800€, plafond 188 700€)."
            },
            {
                title: "SASU/EURL",
                content: "Envisager dès 5 000-10 000€/mois de CA. Responsabilité limitée, optimisation fiscale."
            },
            {
                title: "Compte bancaire pro obligatoire",
                content: "Shine, Qonto, Revolut Business."
            },
            {
                title: "Franchise TVA et abattement 71% sur le CA",
                content: "En micro-entreprise."
            },
            {
                title: "OSS",
                content: "Obligatoire dès 10 000€ de ventes UE hors France. Déclaration unique pour toute l'Europe."
            },
            {
                title: "Mentions légales obligatoires",
                content: "Nom, adresse, SIRET, hébergeur."
            },
            {
                title: "CGV",
                content: "Prix, paiement, délais, droit de rétractation 14j, retours, garanties légales."
            },
            {
                title: "RGPD",
                content: "Politique confidentialité, bandeau cookies, droit d'accès/suppression des données."
            },
            {
                title: "Marques déposées",
                content: "Vérifier INPI et EUIPO avant tout nouveau produit."
            }
        ],
        conseil: "1-2h pour mettre en place tous les documents légaux AVANT d'ouvrir. Un comptable spécialisé e-commerce (2h de consultation) peut éviter des problèmes très coûteux.",
        pointsCles: "Auto-entrepreneur pour débuter. Compte pro obligatoire. Mentions légales + CGV + RGPD obligatoires. Vérifier les marques déposées.",
        quiz: [
            {
                question: "Quel statut est recommandé pour débuter le dropshipping en France ?",
                options: ["SA", "GIE", "Auto-entrepreneur", "SCI"],
                correct: 2
            },
            {
                question: "Combien de jours de droit de retour minimum en Europe ?",
                options: ["3 jours", "7 jours", "14 jours", "30 jours"],
                correct: 2
            },
            {
                question: "Qu'est-ce que le dispositif OSS ?",
                options: ["Un réseau social", "Un outil de gestion stocks", "Déclaration TVA unique pour toute l'Europe", "Un logiciel comptable"],
                correct: 2
            }
        ]
    },
    9: {
        title: "Scaler et Automatiser son Business",
        intro: "Vous avez des premières ventes rentables. C'est maintenant que le vrai travail commence : faire croître votre business intelligemment et construire les fondations d'une entreprise durable.",
        sections: [
            {
                title: "Winning product",
                content: "Effet wow, résout un problème, difficile à trouver en magasin, 25-80€, marge >40%, démo visuelle en vidéo."
            },
            {
                title: "Outils spy gratuits",
                content: "Facebook Ad Library, TikTok Creative Center. Payants : Minea, AdSpy."
            },
            {
                title: "Scaling vertical",
                content: "+20-30% de budget tous les 2-3 jours maximum."
            },
            {
                title: "Scaling horizontal",
                content: "Dupliquer vers nouvelles audiences, Lookalike Audiences (Pixel)."
            },
            {
                title: "Retargeting",
                content: "98% des visiteurs n'achètent pas au 1er passage. Retargeting = 3-10x plus rentable."
            },
            {
                title: "Automatiser",
                content: "DSers/AutoDS (commandes), Klaviyo (emails), AfterShip (suivi), chatbot (support)."
            },
            {
                title: "Déléguer",
                content: "Visuels (Fiverr 20-50€/vidéo), service client (Upwork 5-15€/h)."
            },
            {
                title: "AOV",
                content: "Upsell (produit complémentaire avant paiement), cross-sell, bundle, seuil livraison gratuite."
            },
            {
                title: "Négociation fournisseur",
                content: "Dès 100 commandes/mois, demander tarifs préférentiels et packaging marque."
            }
        ],
        conseil: "Ne scalez jamais une pub qui n'est pas prouvée rentable. Scalez uniquement après 5-10 ventes avec ROAS positif.",
        pointsCles: "Winning product 25-80€ marge >40%. Scaling max +30%/2-3 jours. Retargeting = mine d'or. Automatiser commandes + emails. Augmenter l'AOV.",
        quiz: [
            {
                question: "Quel est le prix de vente optimal d'un winning product ?",
                options: ["1€ à 5€", "25€ à 80€", "500€ à 1000€", "Gratuit"],
                correct: 1
            },
            {
                question: "Quel outil GRATUIT permet d'espionner les pubs concurrents sur Facebook ?",
                options: ["Google Maps", "Facebook Ad Library", "Excel", "LinkedIn"],
                correct: 1
            },
            {
                question: "Quelle est l'évolution naturelle après le dropshipping classique rentable ?",
                options: ["Arrêter de vendre", "Revenir au commerce physique", "Créer sa propre marque (private label)", "Vendre uniquement sur Amazon"],
                correct: 2
            }
        ]
    },
    10: {
        title: "Stratégie Avancée et Vision Long Terme",
        intro: "Ce dernier niveau vous donne les stratégies des e-commerçants qui construisent des marques d'envergure, vendables et génératrices de liberté financière réelle.",
        sections: [
            {
                title: "Marque forte",
                content: "Logo + identité visuelle + ton de communication + storytelling + valeurs + communauté."
            },
            {
                title: "Storytelling",
                content: "Les clients achètent des histoires. Votre \"pourquoi\" compte autant que vos produits."
            },
            {
                title: "Private label",
                content: "Travailler directement avec un fabricant (Alibaba), votre logo/packaging, marges 50-70%, produit exclusif. MOQ 100-500 unités, budget 1 000-5 000€."
            },
            {
                title: "Multi-canal",
                content: "Shopify + Amazon + Etsy + CDiscount + Pinterest Shopping."
            },
            {
                title: "Multi-pays",
                content: "Belgique, Suisse, Canada (même langue), puis expansion anglophone."
            },
            {
                title: "Valorisation boutique",
                content: "Se vend 20-40x le profit mensuel net. Flippa, Empire Flippers, Motion Invest."
            },
            {
                title: "Maximiser valeur revente",
                content: "SOPs documentées, diversifier trafic, liste email solide, marges >20%, P&L 12 mois documentés, marque déposée."
            },
            {
                title: "Liberté financière",
                content: "Construire un système qui génère de la valeur pendant que vous dormez."
            }
        ],
        conseil: "Pensez à votre boutique comme si vous alliez la vendre dans 2 ans. Ça force à tout documenter et construire un vrai business — pas juste un emploi déguisé.",
        pointsCles: "Marque = actif le plus précieux. Private label = marges 50-70%. Multi-canal + multi-pays. Valorisation 20-40x profit mensuel. Documenter tout.",
        quiz: [
            {
                question: "À quel multiple du profit mensuel net se vend généralement une boutique e-commerce ?",
                options: ["1-2x", "5-10x", "20-40x", "100x"],
                correct: 2
            },
            {
                question: "Que signifie \"multi-canal\" en e-commerce ?",
                options: ["Avoir plusieurs caméras", "Vendre sur plusieurs plateformes simultanément", "Avoir plusieurs employés", "Utiliser plusieurs monnaies"],
                correct: 1
            },
            {
                question: "Quelle marge nette minimum rend une boutique attractive pour la revente ?",
                options: ["1%", "5%", "20%", "100%"],
                correct: 2
            }
        ]
    }
};

// PDF des niveaux
const levelPdfMap = {
    1: 'Niveau_01_Introduction_au_Dropshipping.pdf',
    2: 'Niveau_02_Choisir_sa_Niche.pdf',
    3: 'Niveau_03_Trouver_des_Fournisseurs_Fiables.pdf',
    4: 'Niveau_04_Creer_sa_Boutique_en_Ligne.pdf',
    5: 'Niveau_05_Marketing_et_Acquisition_Clients.pdf',
    6: 'N06_Service_Client.pdf',
    7: 'Niveau_07_Analyser_ses_Performances.pdf',
    8: 'Niveau_08_Aspects_Legaux_et_Fiscaux.pdf',
    9: 'Niveau_09_Scaler_et_Automatiser_son_Business.pdf',
    10: 'N10_Vision_Long_Terme.pdf'
};

// State
let currentLevel = null;
let currentQuizQuestion = 0;
let quizScore = 0;
let streak = 0;
let lastLogin = null;

// DOM Elements (only if exist)
const loginPage = document.getElementById('login-page');
const dashboardPage = document.getElementById('dashboard-page');
const levelPage = document.getElementById('level-page');
const certificationPage = document.getElementById('certification-page');
const nav = document.getElementById('nav');
const footer = document.getElementById('footer');

function hideAllPages() {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
        page.classList.remove('active');
    });
}

function showPage(pageId) {
    hideAllPages();
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.remove('hidden');
        page.classList.add('active');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    AOS.init();
    createParticles();
    updateStreak();

    // Extraire le nom de fichier (gère file:// avec des espaces)
    let page = window.location.pathname.split('/').pop().toLowerCase().split('?')[0] || '';
    if (page.includes('%20')) {
        page = decodeURIComponent(page);
    }

    const sessionActive = localStorage.getItem('ds_session') === 'true';

    // Si on accède aux pages protégées sans session, créer une session de développement
    if (!sessionActive && (page === 'level.html' || page === 'dashboard.html' || page === 'certification.html')) {
        // En mode développement file://, permettre l'accès direct
        localStorage.setItem('ds_session', 'true');
    }

    if (page === '' || page === 'index.html') {
        page = 'login.html';
    }

    if (page === 'login.html') {
        loadProgress();
        showLogin();

        console.log('Setting up login field events');
        const accessBtn = document.getElementById('access-btn');
        const accessCode = document.getElementById('access-code');
        const userName = document.getElementById('user-name');

        function submitLogin() {
            const name = userName ? userName.value : '';
            const code = accessCode ? accessCode.value : '';
            console.log('Login attempt:', name, code);
            tryLogin(name, code);
        }

        if (accessBtn) {
            accessBtn.addEventListener('click', submitLogin);
        }

        if (accessCode) {
            accessCode.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    submitLogin();
                }
            });
        }

        if (userName) {
            userName.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (accessCode) accessCode.focus();
                }
            });
        }
    } else if (page === 'dashboard.html') {
        loadProgress();
        showDashboard();
    } else if (page === 'level.html') {
        const urlParams = new URLSearchParams(window.location.search);
        const levelParam = parseInt(urlParams.get('level'), 10);
        const viewParam = urlParams.get('view') || 'course';
        currentLevel = !isNaN(levelParam) && levelParam >= 1 && levelParam <= 10 ? levelParam : 1;
        currentQuizQuestion = 0;
        quizScore = 0;
        if (nav) nav.classList.remove('hidden');
        if (footer) footer.classList.remove('hidden');
        if (levelPage) levelPage.classList.remove('hidden');
        renderLevel(viewParam);
    } else if (page === 'certification.html') {
        loadProgress();
        showCertification();
    } else {
        loadProgress();
        showLogin();
    }
});

// Navigation
document.getElementById('logout-btn') && document.getElementById('logout-btn').addEventListener('click', () => {
    Promise.resolve(releaseActivationOnLogout()).finally(() => {
        window.location.href = 'login.html';
    });
});

if (document.getElementById('back-btn')) {
    document.getElementById('back-btn').addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });
}

document.getElementById('reset-btn') && document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('Êtes-vous sûr de vouloir réinitialiser votre progression ?')) {
        resetProgress();
    }
});

// Certification
document.getElementById('generate-cert-btn') && document.getElementById('generate-cert-btn').addEventListener('click', () => {
    const name = document.getElementById('cert-name').value.trim();
    if (name) {
        document.getElementById('cert-name-display').textContent = name;
        document.getElementById('cert-date').textContent = new Date().toLocaleDateString('fr-FR');
        document.getElementById('certificate').classList.remove('hidden');
    }
});

// Create futuristic particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;

    const particleCount = 80;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        // Random position
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';

        // Random size (plus varié)
        const size = Math.random() * 6 + 1;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';

        // Random colors for futuristic effect
        const colors = ['#ffffff', '#dddddd', '#aaaaaa', '#888888', '#ffffff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        particle.style.background = color;
        particle.style.boxShadow = `0 0 ${size * 2}px ${color}`;

        // Random animation delay
        particle.style.animationDelay = Math.random() * 20 + 's';

        // Random animation duration
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';

        // Random opacity
        particle.style.opacity = Math.random() * 0.8 + 0.2;

        particlesContainer.appendChild(particle);
    }
}

document.getElementById('print-cert-btn') && document.getElementById('print-cert-btn').addEventListener('click', () => {
    window.print();
});

if (document.getElementById('back-dashboard-btn')) {
    document.getElementById('back-dashboard-btn').addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });
}

// Functions
function showLogin() {
    if (typeof showPage === 'function') {
        showPage('login-page');
    }
    if (nav) {
        nav.classList.add('hidden');
    }
    if (footer) {
        footer.classList.add('hidden');
    }
}

function showDashboard() {
    if (nav) {
        nav.classList.remove('hidden');
    }
    if (footer) {
        footer.classList.remove('hidden');
    }
    if (typeof showPage === 'function') {
        showPage('dashboard-page');
    }
    renderDashboard();
    updateNav();
}

function showLevel(levelId) {
    currentLevel = levelId;
    currentQuizQuestion = 0;
    quizScore = 0;

    const currentPage = window.location.pathname.split('/').pop().toLowerCase();

    if (currentPage === 'dashboard.html' || currentPage === 'index.html' || currentPage === '' || currentPage === 'login.html') {
        window.location.href = `level.html?level=${levelId}`;
        return;
    }

    if (nav) {
        nav.classList.remove('hidden');
    }
    if (footer) {
        footer.classList.remove('hidden');
    }
    if (typeof showPage === 'function') {
        showPage('level-page');
    }
    renderLevel();
}

function goToCourse(levelId) {
    currentLevel = levelId;
    window.location.href = `level.html?level=${levelId}&view=course`;
}

function goToQuiz(levelId) {
    currentLevel = levelId;
    window.location.href = `level.html?level=${levelId}&view=quiz`;
}

function showCertification() {
    if (nav) {
        nav.classList.remove('hidden');
    }
    if (footer) {
        footer.classList.remove('hidden');
    }
    if (typeof showPage === 'function') {
        showPage('certification-page');
    }
    if (certificationPage) {
        certificationPage.classList.add('active');
    }
}

function showRevisionMode() {
    // En mode révision, permettre l'accès à tous les niveaux
    currentLevel = null;
    if (typeof showPage === 'function') {
        showPage('dashboard-page');
    }
    renderDashboard();
}

function renderDashboard() {
    const levelsGrid = document.querySelector('.levels-grid');
    levelsGrid.innerHTML = '';

    const completedLevels = getCompletedLevels();
    const allCompleted = completedLevels.length === 10;

    if (allCompleted) {
        const revisionCard = document.createElement('div');
        revisionCard.className = 'level-card revision-card';
        revisionCard.setAttribute('data-aos', 'fade-up');
        revisionCard.innerHTML = `
            <div class="level-number">📚</div>
            <div class="level-title">Mode Révision</div>
            <button class="level-btn">Accéder à tous les cours</button>
        `;

        // Add event listener to the revision button
        const revisionBtn = revisionCard.querySelector('.level-btn');
        if (revisionBtn) {
            revisionBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                showRevisionMode();
            });
        }

        revisionCard.addEventListener('click', () => showRevisionMode());
        levelsGrid.appendChild(revisionCard);
    }

    for (let i = 1; i <= 10; i++) {
        const level = levels[i];
        const card = document.createElement('div');
        card.className = 'level-card';
        card.setAttribute('data-aos', 'fade-up');

        const unlocked = getUnlockedLevels().includes(i);
        const completed = completedLevels.includes(i);
        const read = getReadCourses().includes(i);

        if (!unlocked && !allCompleted) {
            card.classList.add('locked');
        } else if (completed) {
            card.classList.add('completed');
        }

        let buttonsHtml = '';
        if (unlocked || allCompleted) {
            if (completed) {
                // Niveau complété: bouton REVOIR accessible
                buttonsHtml = `
                    <div class="level-buttons">
                        <button class="level-btn level-btn-cours">📖 REVOIR</button>
                        <button class="level-btn level-btn-quiz completed">✅ QUIZ</button>
                    </div>
                `;
            } else {
                // Niveau en cours: 2 boutons toujours actifs (pas de blocage du quiz)
                buttonsHtml = `
                    <div class="level-buttons">
                        <button class="level-btn level-btn-cours">📚 COURS</button>
                        <button class="level-btn level-btn-quiz">🎯 QUIZ</button>
                    </div>
                `;
            }
        }

        let statusHtml = '';
        if (!unlocked && !allCompleted) {
            statusHtml = '<span class="level-status locked">Verrouillé</span>';
        } else if (completed) {
            statusHtml = '<span class="level-status completed">Terminé</span>';
        } else {
            statusHtml = '<span class="level-status available">Disponible</span>';
        }

        card.innerHTML = `
            <div class="level-number">Niveau ${i}</div>
            <div class="level-title">${level.title}</div>
            ${statusHtml}
            ${buttonsHtml}
            ${!unlocked && !allCompleted ? '<div class="locked-overlay"><i class="fas fa-lock lock-icon"></i><span>Terminez le niveau précédent</span></div>' : ''}
        `;

        // Disable clicks for locked cards
        if (!unlocked && !allCompleted) {
            card.style.pointerEvents = 'none';
            card.style.opacity = '0.6';
        }

        const coursBtn = card.querySelector('.level-btn-cours');
        const quizBtn = card.querySelector('.level-btn-quiz');
        
        if (coursBtn && (unlocked || allCompleted)) {
            coursBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                goToCourse(i);
            });
        }

        if (quizBtn && (unlocked || allCompleted)) {
            quizBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                goToQuiz(i);
            });
        }

        levelsGrid.appendChild(card);
    }

    updateProgress();
}

function renderLevel(viewParam = 'course') {
    console.log('renderLevel : currentLevel', currentLevel, 'view:', viewParam);
    const level = levels[currentLevel];
    const courseContent = document.getElementById('course-content');
    const quizContent = document.getElementById('quiz-content');

    if (!courseContent || !quizContent) {
        console.error('Erreur: courseContent ou quizContent introuvables!');
        return;
    }

    if (!level) {
        courseContent.innerHTML = `
            <h1>Niveau introuvable</h1>
            <p>Vous avez demandé le niveau ${currentLevel}. Vérifiez l'URL ou retournez au dashboard.</p>
            <button class="btn-reset" onclick="window.location.href='dashboard.html'">Retour au dashboard</button>
        `;
        quizContent.classList.add('hidden');
        return;
    }

    const readCourses = getReadCourses();
    const isRead = readCourses.includes(currentLevel);
    const pdfPath = levelPdfMap[currentLevel] || '';

    courseContent.innerHTML = `
        <div class="level-actions">
            <button id="btn-view-course" class="btn-action">📝 Cours</button>
            <button id="btn-view-quiz" class="btn-action">✅ Quiz</button>
            <button id="back-dashboard-btn" class="btn-back-dashboard">📘 Retour au Dashboard</button>
        </div>
        <h1>${level.title}</h1>
        
        <div class="pdf-embed-large">
            <h3>📄 Supports de cours</h3>
            <embed src="${pdfPath}" type="application/pdf" width="100%" height="600px" />
            <a href="${pdfPath}" target="_blank" rel="noopener" class="btn-pdf">Ouvrir le PDF en plein écran</a>
        </div>
        
        <p>${level.intro}</p>
        ${level.sections.map(section => `
            <h2>${section.title}</h2>
            <p>${section.content}</p>
        `).join('')}
        <div class="conseil">
            <strong>CONSEIL :</strong> ${level.conseil}
        </div>
        <div class="points-cles">
            <strong>POINTS CLÉS :</strong> ${level.pointsCles}</div>
        <button class="btn-course-read" id="read-btn">✅ J'ai lu ce cours (Débloquer Quiz)</button>
    `;

    quizContent.innerHTML = '';
    quizContent.classList.toggle('hidden', !isRead);

    // Attacher les event listeners après que le DOM soit mis à jour
    setTimeout(() => {
        const btnCourse = document.getElementById('btn-view-course');
        const btnQuiz = document.getElementById('btn-view-quiz');
        const btnRead = document.getElementById('read-btn');
        const btnBack = document.getElementById('back-dashboard-btn');

        if (btnCourse) {
            btnCourse.addEventListener('click', () => {
                courseContent.classList.remove('hidden');
                quizContent.classList.add('hidden');
            });
        }

        if (btnQuiz) {
            btnQuiz.addEventListener('click', () => {
                showQuiz();
            });
        }

        if (btnBack) {
            btnBack.addEventListener('click', () => {
                window.location.href = 'dashboard.html';
            });
        }

        if (btnRead) {
            btnRead.addEventListener('click', () => {
                markCourseAsRead(currentLevel);
                renderLevel(viewParam);
                showQuiz();
            });
        }

        // Afficher le contenu approprié selon le paramètre
        if (viewParam === 'quiz') {
            showQuiz();
        } else {
            courseContent.classList.remove('hidden');
            quizContent.classList.add('hidden');
        }
    }, 100);
}

function showQuiz() {
    document.getElementById('course-content').classList.add('hidden');
    document.getElementById('quiz-content').classList.remove('hidden');
    renderQuizQuestion();
}

function renderQuizQuestion() {
    const level = levels[currentLevel];
    const question = level.quiz[currentQuizQuestion];
    const quizContent = document.getElementById('quiz-content');

    quizContent.innerHTML = `
        <div class="quiz-progress">
            <div class="quiz-progress-bar">
                <div class="quiz-progress-fill" style="width: ${(currentQuizQuestion + 1) / 3 * 100}%"></div>
            </div>
            <p>Question ${currentQuizQuestion + 1}/3</p>
        </div>
        <div class="quiz-question">${question.question}</div>
        <div class="quiz-options">
            ${question.options.map((option, index) => `
                <div class="quiz-option" data-index="${index}">${option}</div>
            `).join('')}
        </div>
    `;

    document.querySelectorAll('.quiz-option').forEach(option => {
        option.addEventListener('click', (e) => {
            const selectedIndex = parseInt(e.target.dataset.index);
            const correct = selectedIndex === question.correct;

            e.target.classList.add(correct ? 'correct' : 'incorrect');
            if (correct) {
                quizScore++;
                playSuccessSound();
            } else {
                playErrorSound();
            }

            setTimeout(() => {
                currentQuizQuestion++;
                if (currentQuizQuestion < 3) {
                    renderQuizQuestion();
                } else {
                    showQuizResult();
                }
            }, 1500);
        });
    });
}

function showQuizResult() {
    const passed = quizScore >= 2;
    const quizContent = document.getElementById('quiz-content');

    quizContent.innerHTML = `
        <div class="quiz-result ${passed ? 'success' : 'failure'}">
            <h2>${passed ? 'Bravo !' : 'Dommage...'}</h2>
            <p>Score : ${quizScore}/3</p>
            <p>${passed ? 'Vous avez réussi le quiz !' : 'Vous devez obtenir au moins 2/3 pour passer.'}</p>
        </div>
        ${passed ? '<button class="btn-next">Continuer vers le Niveau suivant</button>' : '<button class="btn-retry">Réessayer le quiz</button>'}
    `;

    if (passed) {
        markLevelAsCompleted(currentLevel);
        if (currentLevel === 10) {
            document.querySelector('.btn-next').addEventListener('click', () => {
                confetti();
                window.location.href = 'certification.html';
            });
        } else {
            document.querySelector('.btn-next').addEventListener('click', () => {
                unlockNextLevel(currentLevel + 1);
                window.location.href = 'dashboard.html';
            });
        }
    } else {
        document.querySelector('.btn-retry').addEventListener('click', () => {
            currentQuizQuestion = 0;
            quizScore = 0;
            renderQuizQuestion();
        });
    }
}

function loadProgress() {
    const session = localStorage.getItem('ds_session');
    const isAdmin = localStorage.getItem('ds_is_admin') === 'true';
    
    if (session === 'true') {
        if (isAdmin) {
            showAdminPanel();
        } else {
            showDashboard();
        }
    } else {
        showLogin();
    }
}

function saveProgress() {
    localStorage.setItem('ds_courses_read', JSON.stringify(getReadCourses()));
    localStorage.setItem('ds_levels_unlocked', JSON.stringify(getUnlockedLevels()));
    localStorage.setItem('ds_levels_completed', JSON.stringify(getCompletedLevels()));
    localStorage.setItem('ds_scores', JSON.stringify(getScores()));
    localStorage.setItem('ds_streak', streak.toString());
    localStorage.setItem('ds_last_login', new Date().toISOString());
}

function getReadCourses() {
    return JSON.parse(localStorage.getItem('ds_courses_read') || '[]');
}

function getUnlockedLevels() {
    const unlocked = JSON.parse(localStorage.getItem('ds_levels_unlocked') || '[1]');
    return unlocked;
}

function getCompletedLevels() {
    return JSON.parse(localStorage.getItem('ds_levels_completed') || '[]');
}

function getScores() {
    return JSON.parse(localStorage.getItem('ds_scores') || '{}');
}

function markCourseAsRead(levelId) {
    const read = getReadCourses();
    if (!read.includes(levelId)) {
        read.push(levelId);
        localStorage.setItem('ds_courses_read', JSON.stringify(read));
    }
}

function markLevelAsCompleted(levelId) {
    const completed = getCompletedLevels();
    if (!completed.includes(levelId)) {
        completed.push(levelId);
        localStorage.setItem('ds_levels_completed', JSON.stringify(completed));
    }
    const scores = getScores();
    scores[levelId] = quizScore;
    localStorage.setItem('ds_scores', JSON.stringify(scores));
}

function unlockNextLevel(levelId) {
    const unlocked = getUnlockedLevels();
    if (!unlocked.includes(levelId)) {
        unlocked.push(levelId);
        localStorage.setItem('ds_levels_unlocked', JSON.stringify(unlocked));
        // Animation
        const cards = document.querySelectorAll('.level-card');
        cards[levelId - 1].classList.add('unlock-animation');
    }
}

function updateProgress() {
    const completed = getCompletedLevels().length;
    const progress = Math.round((completed / 10) * 100);
    document.getElementById('progress-fill').style.width = `${progress}%`;
    const niveauText = completed === 1 ? 'niveau complété' : 'niveaux complétés';
    document.getElementById('progress-text').textContent = `${completed} ${niveauText} sur 10 — ${progress}%`;
}

function updateNav() {
    const completed = getCompletedLevels().length;
    const progress = Math.round((completed / 10) * 100);
    const niveauText = completed === 1 ? 'niveau' : 'niveaux';
    document.getElementById('nav-progress').textContent = `${completed}/${10} ${niveauText} — ${progress}%`;
    document.getElementById('nav-streak').textContent = `🔥 ${streak} jours`;
}

function updateStreak() {
    const lastLoginStr = localStorage.getItem('ds_last_login');
    if (lastLoginStr) {
        const lastLogin = new Date(lastLoginStr);
        const today = new Date();
        const diffTime = Math.abs(today - lastLogin);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
            streak = parseInt(localStorage.getItem('ds_streak') || '0') + 1;
        } else if (diffDays > 1) {
            streak = 1;
        }
    } else {
        streak = 1;
    }
    localStorage.setItem('ds_streak', streak.toString());
    localStorage.setItem('ds_last_login', new Date().toISOString());
}

function resetProgress() {
    localStorage.removeItem('ds_courses_read');
    localStorage.removeItem('ds_levels_unlocked');
    localStorage.removeItem('ds_levels_completed');
    localStorage.removeItem('ds_scores');
    localStorage.removeItem('ds_streak');
    localStorage.removeItem('ds_last_login');
    location.reload();
}

function playSuccessSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playErrorSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

// ============================================
// ANIMATIONS PROFESSIONNELLES AVANCÉES
// ============================================

// Reveal on Scroll Observer
function initRevealAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
        observer.observe(el);
    });
}

// 3D Tilt Effect for Cards
function initTiltEffect() {
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
        });
    });
}

// Spotlight Effect
function initSpotlightEffect() {
    document.querySelectorAll('.spotlight').forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            el.style.setProperty('--x', `${x}%`);
            el.style.setProperty('--y', `${y}%`);
        });
    });
}

// Ripple Effect on Buttons
function initRippleEffect() {
    document.querySelectorAll('.ripple').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const rect = btn.getBoundingClientRect();
            const ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            ripple.style.left = `${e.clientX - rect.left}px`;
            ripple.style.top = `${e.clientY - rect.top}px`;
            btn.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });
}

// Smooth Scroll Progress Indicator
function initScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.innerHTML = '<div class="scroll-progress-bar"></div>';
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        progressBar.querySelector('.scroll-progress-bar').style.width = `${progress}%`;
    });
}

// Parallax Effect
function initParallax() {
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        document.querySelectorAll('.parallax').forEach(el => {
            const speed = el.dataset.speed || 0.5;
            el.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
}

// Magnetic Button Effect
function initMagneticButtons() {
    document.querySelectorAll('.magnetic-btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0, 0)';
        });
    });
}

// Typewriter Effect
function initTypewriter() {
    document.querySelectorAll('.typewriter').forEach(el => {
        const text = el.textContent;
        el.textContent = '';
        el.style.width = 'auto';
        
        let i = 0;
        const type = () => {
            if (i < text.length) {
                el.textContent += text.charAt(i);
                i++;
                setTimeout(type, 100);
            }
        };
        
        setTimeout(type, 500);
    });
}

// Initialize All Animations
document.addEventListener('DOMContentLoaded', () => {
    initRevealAnimations();
    initTiltEffect();
    initSpotlightEffect();
    initRippleEffect();
    initScrollProgress();
    initParallax();
    initMagneticButtons();
    initTypewriter();
});

// Add animation classes to existing elements
function enhanceExistingElements() {
    // Add reveal classes to level cards
    document.querySelectorAll('.level-card').forEach((card, index) => {
        card.classList.add('reveal-scale', `stagger-${(index % 6) + 1}`);
        card.classList.add('tilt-card', 'spotlight', 'glow-border');
    });
    
    // Add shimmer to titles
    document.querySelectorAll('.dashboard-title, .level-number').forEach(el => {
        el.classList.add('shimmer-text');
    });
    
    // Add ripple to buttons
    document.querySelectorAll('.level-btn, .btn-action, .btn-course-read').forEach(btn => {
        btn.classList.add('ripple', 'magnetic-btn', 'neon-pulse');
    });
    
    // Add glass effect to containers
    document.querySelectorAll('.login-container, .dashboard-container, .level-container').forEach(el => {
        el.classList.add('glass-effect');
    });
}

// Run enhancement after render
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(enhanceExistingElements, 100);
});