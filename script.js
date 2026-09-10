
const passwordInput = document.getElementById('passwordInput');
const feedbackContainer = document.getElementById('feedbackContainer');
const visibilityToggle = document.getElementById('visibilityToggle');
const eyeOpen = document.getElementById('eye-open');
const eyeClosed = document.getElementById('eye-closed');
const scoreDisplay = document.getElementById('scoreDisplay');
const strengthLabel = document.getElementById('strengthLabel');
const meterBars = [
    document.getElementById('meter-1'),
    document.getElementById('meter-2'),
    document.getElementById('meter-3'),
    document.getElementById('meter-4')
];

const COMMON_PASSWORDS = [
    "password","123456","123456789","guest","qwerty","admin","user","administrator",
    "12345","12345678","test","1234","root","love","111111","secret","iloveyou",
    "football","soccer","baseball","welcome","password123","letmein","monkey",
    "dragon","master","sunshine","princess","abc123","passw0rd","p@ssword",
    "trustno1","shadow","superman","michael","jessica","hunter","ranger","hockey"
];

const PLANETS = ["mercury","venus","earth","mars","jupiter","saturn","uranus","neptune"];

const CHESS_PIECES = ["king","queen","rook","bishop","knight","pawn"];

const MONTHS = [
    "january","february","march","april","june","july",
    "august","september","october","november","december"
]; // "may" excluded — too short and ambiguous

const COLORS = [
    "red","blue","green","yellow","pink","purple","orange","black","white",
    "teal","cyan","gold","silver","violet","indigo","maroon","crimson","azure",
    "coral","lime","brown","magenta","turquoise","lavender","beige","ivory",
    "khaki","scarlet","amber","fuchsia","chartreuse","vermillion"
];

const ELEMENTS = [
    "hydrogen","helium","lithium","beryllium","carbon","nitrogen","oxygen",
    "fluorine","neon","sodium","magnesium","silicon","phosphorus","sulfur",
    "chlorine","argon","calcium","titanium","chromium","manganese","cobalt",
    "nickel","copper","zinc","bromine","krypton","rubidium","silver","cadmium",
    "iodine","xenon","barium","platinum","gold","mercury","lead","bismuth",
    "radon","radium","uranium","plutonium","iron","tin","antimony","tungsten",
    "osmium","iridium","cesium","molybdenum","selenium","potassium","vanadium",
    "palladium","tellurium","scandium","strontium","yttrium","zirconium"
];

const PERFECT_SQUARES = new Set([1,4,9,16,25,36,49,64,81,100,121,144,169,196,225,256,289,324,361,400]);

function isPrime(n) {
    if (n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    for (let i = 3; i <= Math.sqrt(n); i += 2) {
        if (n % i === 0) return false;
    }
    return true;
}

function hasEmoji(str) {
    return /\p{Extended_Pictographic}/u.test(str);
}

function digitSum(str) {
    return [...str].reduce((sum, c) => /[0-9]/.test(c) ? sum + parseInt(c) : sum, 0);
}

function countUppercase(str) {
    return (str.match(/[A-Z]/g) || []).length;
}

function containsWord(str, words) {
    const lower = str.toLowerCase();
    return words.some(w => lower.includes(w));
}

function hasSequential(str) {
    for (let i = 0; i < str.length - 2; i++) {
        const a = str.charCodeAt(i), b = str.charCodeAt(i + 1), c = str.charCodeAt(i + 2);
        if (b === a + 1 && c === b + 1) return true;
    }
    return false;
}

function hasTwoDigitDivisibleBy7(str) {
    for (let i = 0; i < str.length - 1; i++) {
        if (/[0-9]/.test(str[i]) && /[0-9]/.test(str[i + 1])) {
            const num = parseInt(str[i] + str[i + 1]);
            if (num >= 10 && num % 7 === 0) return true;
        }
    }
    return false;
}

function hasPerfectSquare(str) {
    const seqs = str.match(/\d+/g);
    if (!seqs) return false;
    for (const seq of seqs) {
        for (let len = 1; len <= seq.length; len++) {
            for (let start = 0; start <= seq.length - len; start++) {
                const num = parseInt(seq.slice(start, start + len));
                if (num > 0 && PERFECT_SQUARES.has(num)) return true;
            }
        }
    }
    return false;
}

function endsWithSymbol(str) {
    const chars = Array.from(str);
    const last = chars[chars.length - 1];
    return last && !/[a-zA-Z0-9]/.test(last);
}

passwordInput.addEventListener('input', () => {
    const password = passwordInput.value;
    const { checks, score } = checkPasswordStrength(password);
    updateUI(checks, score, password.length);
});

visibilityToggle.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    eyeOpen.classList.toggle('hidden', isPassword);
    eyeClosed.classList.toggle('hidden', !isPassword);
});

function checkPasswordStrength(password) {
    if (!password) return { checks: [], score: 0 };

    const lower = password.toLowerCase();
    const year = new Date().getFullYear().toString();
    const dSum = digitSum(password);
    const upperCount = countUppercase(password);

    const checks = [
        {
            label: 'At least 15 characters',
            sass: `${password.length} characters? That's a username, not a password.`,
            passed: password.length >= 15
        },
        {
            label: 'Contains an uppercase letter',
            sass: 'SOMEONE needs to be loud in here.',
            passed: /[A-Z]/.test(password)
        },
        {
            label: 'Contains a lowercase letter',
            sass: 'And someone needs to whisper.',
            passed: /[a-z]/.test(password)
        },
        {
            label: 'Contains a number',
            sass: 'No digits? Bold and absolutely wrong.',
            passed: /[0-9]/.test(password)
        },
        {
            label: 'Contains a special character (!@#$%...)',
            sass: 'Express yourself. The chaos needs punctuation.',
            passed: /[\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]/.test(password)
        },
        {
            label: 'Contains an emoji 🤌',
            sass: 'Your password has no soul. It needs an emoji.',
            passed: hasEmoji(password)
        },
        {
            label: 'Not a common password',
            sass: '"password123" energy detected. Absolutely not.',
            passed: !COMMON_PASSWORDS.includes(lower)
        },
        {
            label: 'No repeating characters (e.g. aaa)',
            sass: 'aaa? A toddler smashed your keyboard.',
            passed: !/(.)\1\1/.test(password)
        },
        {
            label: 'No sequential characters (abc, 123)',
            sass: 'Nice try, keyboard cowboy. No sequences allowed.',
            passed: !hasSequential(password)
        },
        {
            label: 'All digits must sum to ≥ 25',
            sass: `Your digit sum is ${dSum}. Do the math or go home.`,
            passed: dSum >= 25
        },
        {
            label: 'Must contain a Roman numeral character (I, V, X, L, C, D, M)',
            sass: "Caesar didn't die for a password without Roman numerals.",
            passed: /[IVXLCDM]/.test(password)
        },
        {
            label: `Length must be a prime number (currently ${password.length})`,
            sass: `${password.length} is not prime. Try adding or removing a character.`,
            passed: isPrime(password.length)
        },
        {
            label: 'Must contain a planet name',
            sass: 'Ground control to Major Password. Name a planet.',
            passed: containsWord(password, PLANETS)
        },
        {
            label: 'Must contain "0x"',
            sass: 'Show your hacker side. The "0x" stays.',
            passed: password.includes('0x')
        },
        {
            label: 'Must start with uppercase AND end with a symbol',
            sass: 'Strong entrance. Strong exit. No exceptions.',
            passed: /^[A-Z]/.test(password) && endsWithSymbol(password)
        },
        {
            label: 'Must contain 3+ consecutive vowels (aei, eau, oui...)',
            sass: 'Let the vowels flow. Try "eau", "aei", or "oui".',
            passed: /[aeiouAEIOU]{3}/.test(password)
        },
        {
            label: 'Must contain a chess piece name',
            sass: 'King, Queen, Rook, Bishop, Knight, or Pawn. Your move.',
            passed: containsWord(password, CHESS_PIECES)
        },
        {
            label: 'Must contain a month name',
            sass: 'Honor the calendar. Any month (except May — too easy).',
            passed: containsWord(password, MONTHS)
        },
        {
            label: 'Number of uppercase letters must be odd',
            sass: `You have ${upperCount} uppercase letter${upperCount !== 1 ? 's' : ''}. ${upperCount % 2 === 0 ? "That's even. Make it odd." : ""}`,
            passed: upperCount > 0 && upperCount % 2 !== 0
        },
        {
            label: 'Must contain a 2-digit number divisible by 7',
            sass: '7 is lucky. Use it: 14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84, 91, or 98.',
            passed: hasTwoDigitDivisibleBy7(password)
        },
        {
            label: 'Must contain a color name',
            sass: 'Your password is colorless and depressing.',
            passed: containsWord(password, COLORS)
        },
        {
            label: 'Must contain a perfect square number (4, 9, 16, 25, 36, 49...)',
            sass: 'Geometrically speaking, your password is a disaster.',
            passed: hasPerfectSquare(password)
        },
        {
            label: 'Must contain a chemical element name',
            sass: "Breaking Bad reference required. Gold? Iron? Uranium? Pick one.",
            passed: containsWord(password, ELEMENTS)
        },
        {
            label: `Must contain the current year (${year})`,
            sass: `Your password lives in the past. It needs ${year}.`,
            passed: password.includes(year)
        }
    ];

    const score = checks.filter(c => c.passed).length;
    return { checks, score };
}

function updateUI(checks, score, length) {
    feedbackContainer.innerHTML = '';

    if (length === 0) {
        feedbackContainer.innerHTML = '<p class="text-gray-500 text-center py-6">Enter a password to begin your suffering. 💀</p>';
        scoreDisplay.classList.add('hidden');
        strengthLabel.classList.add('hidden');
        updateMeter(0, 24);
        return;
    }

    const total = checks.length;

    scoreDisplay.textContent = `${score} / ${total} rules passed`;
    scoreDisplay.classList.remove('hidden');

    strengthLabel.classList.remove('hidden');
    const pct = score / total;
    let label, color;
    if (pct === 1)        { label = '🏆 UNHINGED. You actually did it.';  color = 'text-[#00CFA8]'; }
    else if (pct >= 0.85) { label = '🔥 Certified Maniac';                color = 'text-green-400'; }
    else if (pct >= 0.65) { label = '💪 Getting Dangerous';               color = 'text-yellow-400'; }
    else if (pct >= 0.40) { label = '😅 Meh. Try harder.';                color = 'text-orange-400'; }
    else                  { label = '💀 Absolutely not.';                  color = 'text-red-400'; }
    strengthLabel.className = `text-center font-bold text-sm mb-4 ${color}`;
    strengthLabel.textContent = label;

    const list = document.createElement('ul');
    list.className = 'space-y-1.5';

    checks.forEach(item => {
        const li = document.createElement('li');
        li.className = `flex items-start gap-2 text-sm p-2 rounded-lg transition-all duration-200 ${
            item.passed ? 'text-green-400 bg-green-400/5' : 'text-red-400 bg-red-400/5'
        }`;
        const icon = item.passed
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="flex-shrink-0 mt-0.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="flex-shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
        li.innerHTML = `${icon}<span>${item.passed ? item.label : item.sass}</span>`;
        list.appendChild(li);
    });

    feedbackContainer.appendChild(list);
    updateMeter(score, total);
}

function updateMeter(score, total) {
    const pct = total > 0 ? score / total : 0;
    let color;
    if (pct === 0)      color = 'bg-gray-700';
    else if (pct < 0.35) color = 'bg-red-500';
    else if (pct < 0.55) color = 'bg-orange-500';
    else if (pct < 0.75) color = 'bg-yellow-500';
    else if (pct < 1)    color = 'bg-green-500';
    else                 color = 'bg-[#00CFA8]';

    meterBars.forEach((bar, i) => {
        const threshold = (i + 1) / meterBars.length;
        bar.className = `w-1/4 rounded-full transition-colors ${pct >= threshold ? color : 'bg-gray-700'}`;
    });
}
