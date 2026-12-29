// Fait tourner les technos en orbite autour de la photo (page d'accueil).
// Pour ajouter une techno : l'ajouter dans la liste d'un des anneaux.

const anneaux = [
    { rayon: 0.33, inclinaison: 0.55, rotation: -0.28, vitesse: 0.16,  couleur: '#6ce5ff', technos: ['PHP', 'Symfony', 'SQL'] },
    { rayon: 0.41, inclinaison: 0.48, rotation: 0.28,  vitesse: -0.12, couleur: '#9d7bff', technos: ['Java', 'JavaFX', 'Ollama'] },
    { rayon: 0.42, inclinaison: 0.40, rotation: 0.03,  vitesse: 0.09,  couleur: '#6ce5ff', technos: ['JavaScript', 'HTML / CSS', 'Git'] }
];

const orbite = document.querySelector('.orbite');
const boutonPause = orbite.querySelector('.orbite-pause');
const derriere = orbite.querySelector('.derriere'); // partie des anneaux qui passe derrière la photo
const devant = orbite.querySelector('.devant');     // partie qui passe devant

let taille = 0;
let temps = 0;
let derniereImage = null;
let sourisX = 0;
let sourisY = 0;
let enPause = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Une étiquette HTML par techno
anneaux.forEach(anneau => {
    anneau.etiquettes = anneau.technos.map(nom => {
        const span = document.createElement('span');
        span.className = 'techno';
        span.textContent = nom;
        orbite.appendChild(span);
        return span;
    });
});

// Position d'un point de l'anneau. z > 0 : devant la photo, z < 0 : derrière.
function position(anneau, angle) {
    const inclinaison = anneau.inclinaison + sourisY * 0.12;
    const rotation = anneau.rotation + sourisX * 0.15;
    const r = anneau.rayon * taille;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r * Math.sin(inclinaison);
    return {
        x: taille / 2 + x * Math.cos(rotation) - y * Math.sin(rotation),
        y: taille / 2 + x * Math.sin(rotation) + y * Math.cos(rotation),
        z: Math.sin(angle)
    };
}

function dessinerAnneau(ctx, anneau, debut, fin, opacite) {
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
        const p = position(anneau, debut + (fin - debut) * i / 60);
        ctx.lineTo(p.x, p.y);
    }
    ctx.globalAlpha = opacite;
    ctx.strokeStyle = anneau.couleur;
    ctx.lineWidth = 1.5;
    ctx.stroke();
}

function dessiner() {
    const ctxDerriere = derriere.getContext('2d');
    const ctxDevant = devant.getContext('2d');
    ctxDerriere.clearRect(0, 0, taille, taille);
    ctxDevant.clearRect(0, 0, taille, taille);

    anneaux.forEach(anneau => {
        dessinerAnneau(ctxDevant, anneau, 0, Math.PI, 0.9);
        dessinerAnneau(ctxDerriere, anneau, Math.PI, Math.PI * 2, 0.4);

        anneau.etiquettes.forEach((span, i) => {
            const ecart = (Math.PI * 2 / anneau.etiquettes.length) * i;
            const p = position(anneau, ecart + temps * anneau.vitesse + anneau.rayon * 9);
            const echelle = 0.9 + p.z * 0.15;
            span.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${echelle})`;
            span.style.zIndex = p.z > 0 ? 4 : 1;
            span.style.opacity = 0.8 + p.z * 0.2;
        });
    });
}

function redimensionner() {
    taille = orbite.clientWidth;
    const densite = window.devicePixelRatio || 1;
    [derriere, devant].forEach(canvas => {
        canvas.width = taille * densite;
        canvas.height = taille * densite;
        canvas.getContext('2d').setTransform(densite, 0, 0, densite, 0, 0);
    });
    dessiner();
}

function animer(maintenant) {
    if (enPause) {
        derniereImage = null;
        return;
    }
    if (derniereImage !== null) {
        temps += Math.min(maintenant - derniereImage, 50) / 1000;
    }
    derniereImage = maintenant;
    dessiner();
    requestAnimationFrame(animer);
}

function majBouton() {
    boutonPause.textContent = enPause ? "Lancer l'animation" : "Mettre en pause";
}

boutonPause.addEventListener('click', () => {
    enPause = !enPause;
    majBouton();
    if (!enPause) requestAnimationFrame(animer);
});

// Les anneaux s'inclinent en suivant la souris
window.addEventListener('pointermove', e => {
    if (enPause) return;
    sourisX = e.clientX / window.innerWidth - 0.5;
    sourisY = e.clientY / window.innerHeight - 0.5;
});

window.addEventListener('resize', redimensionner);

majBouton();
redimensionner();
requestAnimationFrame(animer);
