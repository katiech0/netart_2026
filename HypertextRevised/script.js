// The same script is used by all nine pages.
// Each HTML body tells JavaScript which scene it is in with data-scene.
const scene = document.body.dataset.scene;
const picture = document.querySelector('.scene-image');
const button = document.querySelector('.art-button');
const reaction = document.querySelector('.reaction');
const effects = document.querySelector('.effects');
let tickles = 0;

// Enable the extra interaction only when JavaScript is available.
button.hidden = false;

// Restart a CSS animation whenever the reader clicks.
function animatePicture(animation, duration = 600) {
    picture.style.animation = 'none';
    void picture.offsetWidth; // Allows the same animation to play again.
    picture.style.animation = `${animation} ${duration}ms ease-out both`;
    if (scene === 'tickle') {
        clearTimeout(animatePicture.timer);
        animatePicture.timer = setTimeout(() => {
            picture.style.animation = '';
        }, duration);
    }
}

// Create temporary floating symbols, then remove them from the page.
function floatSymbols(symbol, count) {
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('span');
        particle.className = 'effect';
        particle.textContent = symbol;
        particle.style.left = (12 + Math.random() * 75) + '%';
        particle.style.top = (40 + Math.random() * 45) + '%';
        particle.style.animationDelay = (i * 60) + 'ms';
        effects.appendChild(particle);
        setTimeout(() => particle.remove(), 1800);
    }
}

// Each illustration responds differently to the reader's actions.
function interact() {
    if (scene === 'cheese') {
        window.location.href = 'cat.html';
    } else if (scene === 'loom') {
        animatePicture('loom', 650);
        reaction.textContent = 'Oh no. It noticed you.';
    } else if (scene === 'shake') {
        animatePicture('shake', 650);
        reaction.textContent = 'Those tiny legs never stood a chance.';
    } else if (scene === 'fly') {
        const fly = document.createElement('span');
        fly.className = 'fly-effect';
        fly.textContent = '🪰';
        effects.appendChild(fly);
        setTimeout(() => fly.remove(), 1450);
        reaction.textContent = 'Bzzzz... the cat is distracted.';
    } else if (scene === 'tickle') {
        tickles++;
        animatePicture('shake', 450);
        button.textContent = `Tickle the cat (${tickles}/3)`;
        reaction.textContent = ['','The cat twitches...','The cat starts coughing!','BLEHHH!'][tickles];
        if (tickles >= 3) {
            button.disabled = true;
            picture.style.pointerEvents = 'none';
            setTimeout(() => window.location.href = 'escape.html', 550);
        }
    } else if (scene === 'cough') {
        animatePicture('shake', 650);
        floatSymbols('💧', 4);
        reaction.textContent = 'COUGH! COUGH! BLEHHH!';
    } else if (scene === 'impact') {
        animatePicture('impact', 500);
        reaction.textContent = 'SMACK!';
    } else if (scene === 'fade') {
        animatePicture('fade', 950);
        reaction.textContent = 'Well... that did not go as planned.';
    } else if (scene === 'hearts') {
        animatePicture('bounce', 700);
        floatSymbols('💗', 10);
        reaction.textContent = 'Friendship unlocked!';
    }
}
button.addEventListener('click', interact);
// The cheese and belly illustrations can also be clicked directly.
// The button provides the equivalent keyboard-accessible interaction.
if (scene === 'cheese' || scene === 'tickle') {
    picture.style.cursor = 'pointer';
    picture.addEventListener('click', () => {
        if (!button.disabled) interact();
    });
}
