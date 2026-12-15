// The same script powers all nine scenes. Story links still work without JS.
const scene = document.body.dataset.scene;
const picture = document.querySelector('.scene-image');
const artwork = document.querySelector('.artwork');
const button = document.querySelector('.art-button');
const reaction = document.querySelector('.reaction');
const effects = document.querySelector('.effects');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let tickles = 0;
let leaving = false;
let animationTimer;
let lastInteraction = 0;

// A tiny collection of symbols and moods, customized for each page.
const moods = {
    cheese: { icons: ['🧀','✦','✨'], word: 'SNIFF!', entrance: '🧀' },
    loom:   { icons: ['❗','💦','!'], word: 'OH NO!', entrance: '🐈‍⬛' },
    shake:  { icons: ['💨','💦','⚡'], word: 'SMACK!', entrance: '💨' },
    fly:    { icons: ['…','🪰','✧'], word: 'BZZZZ!', entrance: '🪰' },
    tickle: { icons: ['z','Z','💤'], word: 'HEHE!', entrance: '💤' },
    cough:  { icons: ['💨','💧','✦'], word: 'BLEHHH!', entrance: '💨' },
    impact: { icons: ['💥','✦','💦'], word: 'BONK!', entrance: '💥' },
    fade:   { icons: ['💩','🪰','…'], word: 'UH OH…', entrance: '💩' },
    hearts: { icons: ['💗','✨','💕','🌸'], word: 'YAY!', entrance: '💗' }
};
const mood = moods[scene] || moods.cheese;
const choiceIcons = {
    'cat.html': '🐈‍⬛', 'run.html': '💨', 'stay.html': '👀',
    'belly.html': '😵', 'caught.html': '⚡', 'friends.html': '💗',
    'poop.html': '💩', 'escape.html': '🪶', 'index.html': '🐭'
};
const random = (min, max) => min + Math.random() * (max - min);
const pick = values => values[Math.floor(Math.random() * values.length)];

// Pop a temporary element into the illustration overlay, not the original image.
function effect(className, symbol, styles, lifetime) {
    if (reducedMotion.matches) return;
    const el = document.createElement('span');
    el.className = className;
    el.textContent = symbol;
    Object.entries(styles).forEach(([key, value]) => el.style.setProperty(key, value));
    effects.appendChild(el);
    setTimeout(() => el.remove(), lifetime);
    return el;
}
function ambient() {
    if (document.hidden || leaving || reducedMotion.matches) return;
    effect('ambient-icon', pick(mood.icons), {
        left: `${random(8, 83)}%`, top: `${random(13, 70)}%`,
        '--size': `${random(19, 32)}px`, '--drift': `${random(-22, 22)}px`,
        '--duration': '2.9s'
    }, 3000);
}
function burst(symbols, count = 9, x = 50, y = 55) {
    for (let i = 0; i < count; i++) {
        const angle = i * Math.PI * 2 / count + random(-.2,.2);
        const distance = random(42, 115);
        effect('burst-icon', pick(symbols), {
            left: `${x}%`, top: `${y}%`, '--dx': `${Math.cos(angle) * distance}px`,
            '--dy': `${Math.sin(angle) * distance - 30}px`,
            '--spin': `${random(-85,85)}deg`, '--size': `${random(19,36)}px`
        }, 1000);
    }
}
function comic(word) {
    effects.querySelectorAll('.comic').forEach(el => el.remove());
    effect('comic', word, {}, 1350);
}
function flash() { effect('mood-flash', '', {}, 550); }
function animatePicture(animation, duration = 600) {
    if (reducedMotion.matches) return;
    clearTimeout(animationTimer);
    picture.style.animation = 'none';
    void picture.offsetWidth;
    picture.style.animation = `${animation} ${duration}ms ease-out both`;
    animationTimer = setTimeout(() => {
        // Keep the resting pose; the belly goes back to gently breathing.
        picture.style.animation = scene === 'tickle' ? '' : 'none';
    }, duration);
}

// A circular storybook transition. Respect normal links, new tabs and reduced motion.
const curtain = document.createElement('div');
curtain.className = 'page-turn';
curtain.setAttribute('aria-hidden', 'true');
const curtainIcon = document.createElement('span');
curtain.appendChild(curtainIcon);
document.body.appendChild(curtain);
function goTo(href, icon = mood.entrance) {
    if (leaving) return;
    leaving = true;
    if (reducedMotion.matches) { window.location.href = href; return; }
    try { sessionStorage.setItem('catMouseTurn', 'yes'); } catch (_) {}
    curtainIcon.textContent = icon;
    curtain.className = 'page-turn active';
    setTimeout(() => { window.location.href = href; }, 430);
}
try {
    if (sessionStorage.getItem('catMouseTurn')) {
        sessionStorage.removeItem('catMouseTurn');
        if (!reducedMotion.matches) {
            curtainIcon.textContent = mood.entrance;
            curtain.className = 'page-turn entering';
            setTimeout(() => { if (!leaving) curtain.className = 'page-turn'; }, 500);
        }
    }
} catch (_) {}
window.addEventListener('pageshow', event => {
    if (event.persisted) { leaving = false; curtain.className = 'page-turn'; }
});

document.querySelectorAll('a[href$=".html"]').forEach(link => {
    const href = link.getAttribute('href');
    const icon = choiceIcons[href] || '🐾';
    if (link.classList.contains('choice')) {
        const label = document.createElement('span');
        label.className = 'choice-label';
        const textNode = Array.from(link.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
        if (textNode) { label.textContent = textNode.textContent; textNode.replaceWith(label); }
        const badge = document.createElement('span');
        badge.className = 'choice-icon'; badge.setAttribute('aria-hidden', 'true'); badge.textContent = icon;
        link.prepend(badge);
    }
    link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
        event.preventDefault();
        goTo(href, icon);
    });
});

// Set up the illustration and stagger the original story text on arrival.
document.body.classList.add('js-ready');
button.hidden = false;
const hint = document.createElement('span');
hint.className = 'art-hint'; hint.textContent = '✦ tap the picture'; hint.setAttribute('aria-hidden','true');
artwork.appendChild(hint);
document.querySelectorAll('.story-text > *, .choices > *').forEach((el,i) => el.style.setProperty('--delay', `${Math.min(i * 55 + 70, 560)}ms`));
let meter;
if (scene === 'tickle') {
    meter = document.createElement('div'); meter.className = 'tickle-meter'; meter.setAttribute('aria-hidden','true');
    for (let i = 0; i < 3; i++) meter.appendChild(document.createElement('span'));
    button.after(meter);
}

// Each illustration has its own mini interaction. The button is the keyboard alternative.
function interact(event) {
    if (leaving || button.disabled || Date.now() - lastInteraction < 180) return;
    lastInteraction = Date.now();
    let x = 50, y = 55;
    if (event && event.currentTarget === artwork) {
        const rect = artwork.getBoundingClientRect();
        x = (event.clientX - rect.left) / rect.width * 100;
        y = (event.clientY - rect.top) / rect.height * 100;
    }
    if (scene === 'cheese') {
        burst(['🧀','✨','✦'], 12, x, y); comic('SNIFF!'); animatePicture('excited');
        reaction.textContent = 'Ooh… cheese!';
        button.disabled = true;
        setTimeout(() => goTo('cat.html','🧀'), reducedMotion.matches ? 0 : 440);
    } else if (scene === 'loom') {
        animatePicture('loom', 650); comic('OH NO!'); flash(); burst(mood.icons, 8, x, y);
        reaction.textContent = 'Oh no. It noticed you.';
    } else if (scene === 'shake') {
        animatePicture('shake', 650); comic('SMACK!'); flash(); burst(mood.icons, 12, x, y);
        reaction.textContent = 'Those tiny legs never stood a chance.';
    } else if (scene === 'fly') {
        effect('fly-effect', '🪰', {}, 1450); comic('BZZZZ!'); burst(['✧','…','💨'], 6, x, y);
        reaction.textContent = 'Bzzzz... the cat is distracted.';
    } else if (scene === 'tickle') {
        tickles++; animatePicture('shake', 450); burst(['🪶','✨','✦'], 9, x, y);
        button.textContent = `Tickle the cat (${tickles}/3)`;
        meter.children[tickles - 1].classList.add('filled');
        reaction.textContent = ['','The cat twitches...','The cat starts coughing!','BLEHHH!'][tickles];
        comic(['','HEHE!','ACK!','BLEHHH!'][tickles]);
        if (tickles === 3) {
            flash(); button.disabled = true;
            setTimeout(() => goTo('escape.html','🪶'), reducedMotion.matches ? 0 : 650);
        }
    } else if (scene === 'cough') {
        animatePicture('shake', 650); comic('BLEHHH!'); burst(mood.icons, 12, x, y);
        reaction.textContent = 'COUGH! COUGH! BLEHHH!';
    } else if (scene === 'impact') {
        animatePicture('impact', 500); comic('SMACK!'); flash(); burst(mood.icons, 13, x, y);
        reaction.textContent = 'SMACK!';
    } else if (scene === 'fade') {
        animatePicture('droop', 700); comic('UH OH…'); burst(mood.icons, 8, x, y);
        reaction.textContent = 'Well... that did not go as planned.';
    } else if (scene === 'hearts') {
        animatePicture('bounce', 700); comic('BESTIES!'); burst(mood.icons, 19, x, y);
        reaction.textContent = 'Friendship unlocked!';
    }
}
button.addEventListener('click', interact);
artwork.addEventListener('click', interact);

// Small ambient details appear automatically, then disappear to keep the page light.
setTimeout(() => {
    ambient();
    if (scene === 'hearts') burst(mood.icons, 14);
    if (scene === 'loom' || scene === 'impact' || scene === 'shake') comic(mood.word);
}, 650);
setInterval(ambient, 1550);
