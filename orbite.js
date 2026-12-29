// Interface de la page d'accueil : anneaux de visée autour de la photo.
// Cliquer sur une techno montre où je l'ai utilisée.
// Pour ajouter une techno : l'ajouter dans ce tableau (angle en degrés, 0 = à droite).

const technos = [
    { nom: 'Symfony',    angle: -62,  projet: 'Dashboard IA et NeuroLink Clinic' },
    { nom: 'Java',       angle: -21,  projet: 'NeuroLink Clinic' },
    { nom: 'JavaFX',     angle: 21,   projet: 'NeuroLink Clinic, poste clinique' },
    { nom: 'JavaScript', angle: 62,   projet: 'Ce portfolio' },
    { nom: 'HTML / CSS', angle: 118,  projet: 'Ce portfolio' },
    { nom: 'Ollama',     angle: 159,  projet: 'Dashboard IA, pendant mon stage' },
    { nom: 'Doctrine',   angle: 201,  projet: 'Dashboard IA et NeuroLink Clinic' },
    { nom: 'PHP',        angle: 242,  projet: 'Dashboard IA et NeuroLink Clinic' }
];

const CYAN = '#4fdcff';
const AMBRE = '#ffb347';
const TOUR = Math.PI * 2;

const hud = document.querySelector('.hud');
const orbite = hud.querySelector('.orbite');
const canvas = orbite.querySelector('canvas');
const ctx = canvas.getContext('2d');
const info = hud.querySelector('.hud-info p');
const boutonPause = hud.querySelector('.orbite-pause');

let taille = 0;
let temps = 0;
let derniereImage = null;
let enPause = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let demarrage = enPause ? 1 : 0;   // de 0 à 1 : les anneaux se dessinent à l'ouverture
let choisie = technos[0];
let viseur = radians(choisie.angle); // angle actuel du viseur ambre

function radians(degres) {
    return degres * Math.PI / 180;
}

// Point à une distance r du centre (r entre 0 et 0.5)
function point(r, angle) {
    return [taille * (0.5 + r * Math.cos(angle)), taille * (0.5 + r * Math.sin(angle))];
}

function arc(r, debut, longueur, epaisseur, couleur, opacite) {
    ctx.beginPath();
    ctx.arc(taille / 2, taille / 2, r * taille, debut, debut + longueur * demarrage);
    ctx.lineWidth = epaisseur;
    ctx.strokeStyle = couleur;
    ctx.globalAlpha = opacite;
    ctx.stroke();
}

function ligne(depart, arrivee, epaisseur, couleur, opacite) {
    ctx.beginPath();
    ctx.moveTo(...depart);
    ctx.lineTo(...arrivee);
    ctx.lineWidth = epaisseur;
    ctx.strokeStyle = couleur;
    ctx.globalAlpha = opacite;
    ctx.stroke();
}

function dessiner() {
    ctx.clearRect(0, 0, taille, taille);
    ctx.shadowColor = CYAN;
    ctx.shadowBlur = 10;

    // Cercle fin collé à la photo
    arc(0.232, 0, TOUR, 2, CYAN, 1);

    // Trois segments épais qui tournent
    for (let i = 0; i < 3; i++) {
        arc(0.258, temps * 0.25 + i * TOUR / 3, TOUR / 4.5, taille * 0.018, CYAN, 0.75);
    }

    // Deux longs segments fins, dans l'autre sens
    for (let i = 0; i < 2; i++) {
        arc(0.283, -temps * 0.4 + i * Math.PI, TOUR * 0.36, 2, CYAN, 0.9);
    }

    // Graduations, comme sur un cadran
    ctx.shadowBlur = 0;
    const nombre = 120;
    for (let i = 0; i < nombre * demarrage; i++) {
        const angle = i * TOUR / nombre + temps * 0.05;
        const grande = i % 10 === 0;
        ligne(point(0.305, angle), point(grande ? 0.332 : 0.317, angle), grande ? 2 : 1, CYAN, grande ? 1 : 0.55);
    }

    // Cercle extérieur, relié à chaque techno
    arc(0.345, 0, TOUR, 1, CYAN, 0.5);
    technos.forEach(techno => {
        const angle = radians(techno.angle);
        const active = techno === choisie;
        ligne(point(0.345, angle), point(0.345 + 0.08 * demarrage, angle), active ? 2 : 1, active ? AMBRE : CYAN, active ? 1 : 0.6);
    });

    // Viseur ambre pointé sur la techno choisie
    ctx.shadowColor = AMBRE;
    ctx.shadowBlur = 14;
    arc(0.345, viseur - 0.26, 0.52, 5, AMBRE, 1);
    ctx.globalAlpha = 1;
}

function choisir(techno) {
    choisie = techno;
    technos.forEach(t => t.bouton.setAttribute('aria-pressed', t === techno));
    info.innerHTML = `<strong>${techno.nom}</strong><br>${techno.projet}`;
    if (enPause) {
        viseur = radians(techno.angle);
        dessiner();
    }
}

technos.forEach(techno => {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'techno';
    bouton.textContent = techno.nom;
    bouton.style.left = 50 + 42 * Math.cos(radians(techno.angle)) + '%';
    bouton.style.top = 50 + 44 * Math.sin(radians(techno.angle)) + '%';
    bouton.addEventListener('click', () => choisir(techno));
    orbite.appendChild(bouton);
    techno.bouton = bouton;
});

function redimensionner() {
    taille = orbite.clientWidth;
    const densite = window.devicePixelRatio || 1;
    canvas.width = taille * densite;
    canvas.height = taille * densite;
    ctx.setTransform(densite, 0, 0, densite, 0, 0);
    dessiner();
}

function animer(maintenant) {
    if (enPause) {
        derniereImage = null;
        return;
    }
    const duree = derniereImage === null ? 0 : Math.min(maintenant - derniereImage, 50) / 1000;
    derniereImage = maintenant;
    temps += duree;
    demarrage = Math.min(1, demarrage + duree / 1.2);

    // Le viseur rejoint la techno choisie par le chemin le plus court
    const reste = radians(choisie.angle) - viseur;
    viseur += Math.atan2(Math.sin(reste), Math.cos(reste)) * Math.min(1, duree * 7);

    dessiner();
    requestAnimationFrame(animer);
}

function majBouton() {
    boutonPause.textContent = enPause ? "Lancer l'animation" : 'Mettre en pause';
}

boutonPause.addEventListener('click', () => {
    enPause = !enPause;
    if (enPause) {
        demarrage = 1;
        viseur = radians(choisie.angle);
        orbite.style.transform = '';
        dessiner();
    } else {
        requestAnimationFrame(animer);
    }
    majBouton();
});

// L'interface s'incline en 3D en suivant la souris
window.addEventListener('pointermove', e => {
    if (enPause || e.pointerType !== 'mouse') return;
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    orbite.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
});

window.addEventListener('resize', redimensionner);

choisir(choisie);
majBouton();
redimensionner();
requestAnimationFrame(animer);
