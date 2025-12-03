// --- CONFIGURATION ---
// REPLACE THESE WITH YOUR SUPABASE KEYS
const SUPABASE_URL = '__SUPABASE_URL__';
const SUPABASE_KEY = '__SUPABASE_KEY__';
const QUIZ_CODE_SECRET = "IAS2REVIEWER";

// Validate Supabase configuration
if (SUPABASE_URL === '__SUPABASE_URL__' || SUPABASE_KEY === '__SUPABASE_KEY__' || !SUPABASE_URL || !SUPABASE_KEY) {
    console.error('Supabase configuration is missing. Please check your .env file and restart the server.');
    alert('Configuration Error: Supabase credentials are not properly set. Please contact the administrator.');
}

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// --- DATASET (Extracted from PDF) ---
const rawData = [
    // PART 1: Identification
    { q: "Which advanced firewall feature inspects the content of network packets beyond their headers to identify and control specific applications and threats?", a: "Deep Packet Inspection", type: "mcq" },
    { q: "What type of firewall acts as an intermediary between clients and servers, enabling granular security policies based on application-level data?", a: "Proxy Firewall", type: "mcq" },
    { q: "Which next-generation firewall capability enforces security policies based on the user or device attempting to access the network?", a: "User-based Access Control", type: "mcq" },
    { q: "What strategy involves dividing a network into smaller, isolated partitions to contain threats and prevent lateral movement?", a: "Micro Segmentation", type: "mcq" },
    { q: "What is the principle of granting users the minimal level of access necessary to perform their tasks under the Zero Trust model?", a: "Least Privilege Access", type: "mcq" },
    { q: "Which advanced firewall feature uses machine learning to analyze network traffic and detect anomalies for proactive threat management?", a: "AI-Powered Threat Detection", type: "mcq" },
    { q: "What term refers to the process of mapping private internal IP addresses to public IP addresses to add security and conserve IP space?", a: "Network Address Translation", type: "mcq" },
    { q: "What type of firewall maintains a record of active network connections to make informed decisions about traffic flow and detect session-based attacks?", a: "Stateful Inspection Firewall", type: "mcq" },
    { q: "Which wireless security protocol introduced in 2018 offers stronger encryption and features such as Simultaneous Authentication of Equals?", a: "WPA3", type: "mcq" },
    { q: "What is the act of secretly monitoring network traffic, often intercepted over unsecured wireless networks, to access sensitive information?", a: "Eavesdropping", type: "mcq" },
    { q: "What mobile device management (MDM) feature allows IT administrators to enforce security policies, deploy updates, and control app installations remotely?", a: "Remote Management", type: "mcq" },
    { q: "Which type of attack involves setting up a rogue wireless access point to mimic a legitimate network, tricking users into connecting to it?", a: "Evil Twin Attack", type: "mcq" },
    { q: "What wireless network strategy involves dividing the network into segments to limit unauthorized access and reduce the impact of security breaches?", a: "Network Segmentation", type: "mcq" },
    { q: "Which monitoring functionality in MDM solutions tracks anomalous or suspicious device behavior to identify potential security threats?", a: "Security Threat Detection", type: "mcq" },
    { q: "What is the security measure that encrypts transmitted data to prevent unauthorized access, often recommended for wireless networks to ensure confidentiality?", a: "Data Encryption", type: "mcq" },
    { q: "Which cloud security control category focuses on detecting and identifying attacks when they occur?", a: "Detective Controls", type: "mcq" },
    { q: "What is the risk associated with improperly configured cloud resources that can lead to vulnerabilities and data breaches?", a: "Misconfigurations", type: "mcq" },
    { q: "What measure ensures that sensitive data in cloud environments is secure both at rest and in transit?", a: "Data Encryption", type: "mcq" },
    { q: "Which specific toolset in cloud environments proactively identifies anomalies and potential threats in real-time?", a: "Automated Threat Detection", type: "mcq" },
    { q: "What term describes the ability of organizations to maintain oversight of their data in multi-cloud environments to improve security posture?", a: "Visibility and Control", type: "mcq" },
    { q: "What cloud security practice / policy involves granting users only the permissions necessary to perform their job functions?", a: "Least-Privilege Policies", type: "mcq" },
    { q: "Which type of cloud security control mitigates the consequences after a security incident has occurred?", a: "Corrective controls", type: "mcq" },

    // PART 2: True/False
    { q: "A compromised hypervisor can potentially give attackers control over all virtual machines hosted on the system.", a: "True", type: "tf" },
    { q: "VM escape attacks only affect the specific virtual machine targeted and cannot compromise the host system.", a: "False", type: "tf" },
    { q: "Network segmentation in virtualized environments helps prevent the spread of attacks between virtual machines.", a: "True", type: "tf" },
    { q: "Overcommitment of physical resources in virtualized environments can lead to denial-of-service conditions.", a: "True", type: "tf" },
    { q: "Multi-factor authentication is unnecessary in virtualized environments if strong passwords are used.", a: "False", type: "tf" },
    { q: "Role-Based Access Control (RBAC) assigns permissions to users based on their job functions, reducing the risk of unauthorized access.", a: "True", type: "tf" },
    { q: "Logging and auditing user activities in virtualized environments are optional and do not significantly impact security.", a: "False", type: "tf" },
    { q: "The lack of standardization among IoT devices often results in inconsistent security protocols, which can make managing an IoT ecosystem more challenging.", a: "True", type: "tf" },
    { q: "Limited computing resources on IoT devices mean that traditional security solutions, like complex encryption algorithms, are often infeasible to implement directly on these devices.", a: "True", type: "tf" },
    { q: "Physical exposure of IoT devices only poses a security threat to public devices and not those located in private spaces like homes.", a: "False", type: "tf" },
    { q: "Implementing strong encryption protocols ensures that sensitive data transmitted by IoT devices cannot be intercepted by malicious actors.", a: "True", type: "tf" },
    { q: "Regular firmware updates on IoT devices are optional and do not significantly impact the security of the ecosystem.", a: "False", type: "tf" },
    { q: "Network segmentation helps mitigate the impact of IoT device breaches by isolating devices from critical systems and limiting lateral movement of threats.", a: "True", type: "tf" },
    { q: "Blockchain's decentralized nature eliminates the need for a central authority, which enhances both transparency and security.", a: "True", type: "tf" },
    { q: "The Proof of Stake (PoS) consensus mechanism relies on computational power to validate transactions, making it energy-intensive.", a: "False", type: "tf" },
    { q: "Blockchain's immutability ensures that altering a single block in the chain requires modifying all subsequent blocks, which is practically impossible.", a: "True", type: "tf" },
    { q: "Cryptographic hashing in blockchain only serves to encrypt the data stored within a block but does not contribute to its immutability.", a: "False", type: "tf" },
    { q: "Smart contracts on the blockchain minimize human error by automatically enforcing the terms of agreements once conditions are met.", a: "True", type: "tf" },
    { q: "Blockchain technology can address issues of counterfeiting and inefficiencies in supply chain management by providing traceability and transparency.", a: "True", type: "tf" },
    { q: "In blockchain-based voting systems, votes can be modified or deleted for error correction without compromising the transparency of the process.", a: "False", type: "tf" }
];

// Technical Distractor Pool (Unused Column B items + context aware terms)
const distractorPool = [
    "Packet Filtering", "Signature Analysis", "Heuristic Scanning", 
    "Virtual Private Network", "Demilitarized Zone", "Intrusion Detection System", 
    "Botnet", "Ransomware", "DDoS Attack", "Man-in-the-Middle", 
    "Zero-Day Exploit", "Rootkit", "Social Engineering", 
    "Two-Factor Authentication", "Biometric Verification", "Access Control List",
    "Blockchain Ledger", "Cryptojacking", "SQL Injection", "Cross-Site Scripting"
];

// --- APP LOGIC ---
const app = {
    user: null, // Will store { username: 'name', supabaseUser: ... }
    score: 0,
    lives: 3,
    highScore: 0,
    currentQIndex: 0,
    shuffledQuestions: [],
    isProcessing: false,
    dummyDomain: '@game.local',
    navigationStack: [], // Track navigation history for back button
    previousScreen: null, // Track the screen before leaderboard

    init: () => {
        // Check localStorage for previous high score
        const localHigh = localStorage.getItem('ias2_highscore');
        if(localHigh) app.highScore = parseInt(localHigh);

        // Listen for auth changes
        supabaseClient.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth state change event:', event);
            
            if (event === 'SIGNED_OUT') {
                app.user = null;
                localStorage.removeItem('ias2_quiz_verified');
                app.showScreen('screen-welcome');
            } else if (session && event === 'INITIAL_SESSION') {
                // Only handle session restoration on page load, not on manual login
                const username = session.user.email.replace(app.dummyDomain, '');
                app.user = { username: username, supabaseUser: session.user };
                console.log('Session restored for:', app.user.username);
                
                // Load user's high score from leaderboard
                await app.loadUserHighScore();
                
                // Go to dashboard on session restoration
                app.showDashboard();
            }
        });
    },

    // 1. REGISTRATION
    handleRegister: async () => {
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value.trim();
        const confirmPassword = document.getElementById('register-confirm-password').value.trim();

        if (!username || !password || !confirmPassword) {
            alert("All fields are required.");
            return;
        }
        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }
        if (password.length < 6) {
            alert("Password must be at least 6 characters long.");
            return;
        }

        try {
            const email = username + app.dummyDomain;
            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password,
            });

            if (error) {
                console.error('Registration error:', error);
                alert("Registration Error: " + error.message);
            } else {
                // Since email confirmation is likely on by default, this account won't be usable
                // for login until confirmed. Supabase may also block instant login after signup
                // if confirmation is enabled. For this game, we'll assume it works or that the user
                // has disabled email confirmation in their Supabase project settings.
                alert(`Account '${username}' created! You can now log in.`);
                app.showScreen('screen-login');
            }
        } catch (err) {
            console.error('Registration exception:', err);
            alert("Registration failed. Please check your connection and try again.");
        }
    },

    // 2. LOGIN
    handleLogin: async () => {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value.trim();

        if (!username || !password) {
            alert("Username and password are required.");
            return;
        }

        try {
            const email = username + app.dummyDomain;
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password,
            });

            if (error) {
                console.error('Login error:', error);
                alert("Login Error: " + error.message);
            } else {
                app.user = { username: username, supabaseUser: data.user };
                console.log('Login successful for:', username);
                
                // Load user's high score
                await app.loadUserHighScore();
                
                // Go to dashboard after login
                app.showDashboard();
            }
        } catch (err) {
            console.error('Login exception:', err);
            alert("Login failed. Please check your connection and try again.");
        }
    },
    
    // 2.5 LOGOUT
    handleLogout: async () => {
        const { error } = await supabaseClient.auth.signOut();
        if(error) {
            alert("Logout Error: " + error.message);
        } else {
            app.user = null;
            localStorage.removeItem('ias2_quiz_verified');
            app.showScreen('screen-welcome');
        }
    },

    // 3. QUIZ CODE
    verifyCode: () => {
        const input = document.getElementById('quiz-code').value.trim();
        if (input === QUIZ_CODE_SECRET) {
            // Save verification status to localStorage
            localStorage.setItem('ias2_quiz_verified', 'true');
            app.startGame();
        } else {
            alert("ACCESS DENIED: INVALID PROTOCOL");
            document.getElementById('quiz-code').value = "";
        }
    },

    // 3.5 DASHBOARD
    showDashboard: () => {
        if (!app.user) {
            app.showScreen('screen-welcome');
            return;
        }
        app.showScreen('screen-dashboard');
        document.getElementById('dashboard-username').innerText = app.user.username.toUpperCase();
        document.getElementById('dashboard-highscore').innerText = app.highScore;
    },

    loadUserHighScore: async () => {
        if (!app.user) return;
        
        try {
            const { data, error } = await supabaseClient
                .from('leaderboard')
                .select('score')
                .eq('username', app.user.username)
                .order('score', { ascending: false })
                .limit(1);

            if (!error && data && data.length > 0) {
                const serverHighScore = data[0].score;
                if (serverHighScore > app.highScore) {
                    app.highScore = serverHighScore;
                    localStorage.setItem('ias2_highscore', app.highScore);
                }
            }
        } catch (err) {
            console.error('Error loading high score:', err);
        }
    },

    requestStartQuiz: () => {
        // Check if quiz code was already verified
        const quizVerified = localStorage.getItem('ias2_quiz_verified');
        if (quizVerified === 'true') {
            // Directly start the game
            app.startGame();
        } else {
            // Ask for the quiz code
            app.showScreen('screen-code');
        }
    },

    goBackFromLeaderboard: () => {
        // Go back to the previous screen before leaderboard
        if (app.previousScreen) {
            app.showScreen(app.previousScreen);
        } else if (app.user) {
            app.showScreen('screen-dashboard');
        } else {
            app.showScreen('screen-welcome');
        }
    },

    // 4. GAME LOOP
    startGame: () => {
        if (!app.user) {
            alert("You must be logged in to start the game.");
            app.showScreen('screen-welcome');
            return;
        }
        app.score = 0;
        app.lives = 3;
        app.shuffledQuestions = app.shuffleArray([...rawData]);
        app.currentQIndex = 0;
        
        document.getElementById('game-username').innerText = app.user.username;
        app.updateHUD();
        app.showScreen('screen-game');
        app.loadQuestion();
    },

    loadQuestion: () => {
        app.isProcessing = false;
        
        if (app.currentQIndex >= app.shuffledQuestions.length) {
            app.shuffledQuestions = app.shuffleArray([...rawData]);
            app.currentQIndex = 0;
        }

        const qData = app.shuffledQuestions[app.currentQIndex];
        const container = document.getElementById('choices-container');
        document.getElementById('question-text').innerText = qData.q;
        container.innerHTML = '';

        let choices = [];
        if (qData.type === 'tf') {
            choices = ["True", "False"];
        } else {
            choices = [qData.a];
            const potentialDistractors = distractorPool.filter(d => d !== qData.a);
            const randomDistractors = app.shuffleArray(potentialDistractors).slice(0, 3);
            
            while (randomDistractors.length < 3) {
                const randomQ = rawData[Math.floor(Math.random() * rawData.length)];
                if (randomQ.a !== qData.a && !randomDistractors.includes(randomQ.a)) {
                    randomDistractors.push(randomQ.a);
                }
            }
            choices = choices.concat(randomDistractors);
        }

        choices = app.shuffleArray(choices);

        choices.forEach(choice => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.innerText = choice;
            btn.onclick = (e) => app.handleAnswer(e.target, choice, qData.a);
            container.appendChild(btn);
        });
    },

    handleAnswer: (btnElement, selected, correct) => {
        if (app.isProcessing) return;
        app.isProcessing = true;

        const isCorrect = selected === correct;

        if (isCorrect) {
            btnElement.classList.add('correct-anim');
            app.score += 30;
            setTimeout(() => {
                app.currentQIndex++;
                app.loadQuestion();
            }, 800);
        } else {
            btnElement.classList.add('wrong-anim');
            app.lives--;
            
            const buttons = document.querySelectorAll('.choice-btn');
            buttons.forEach(b => {
                if(b.innerText === correct) b.classList.add('correct-anim');
            });

            if (app.lives <= 0) {
                setTimeout(app.gameOver, 1500);
            } else {
                setTimeout(() => {
                    app.currentQIndex++;
                    app.loadQuestion();
                }, 1500);
            }
        }
        app.updateHUD();
    },

    updateHUD: () => {
        document.getElementById('current-score').innerText = app.score;
        let heartString = "";
        for(let i=0; i<app.lives; i++) heartString += "❤️";
        document.getElementById('hearts-display').innerText = heartString;
    },

    gameOver: async () => {
        app.showScreen('screen-over');
        document.getElementById('final-score').innerText = app.score;

        if (app.score > app.highScore) {
            app.highScore = app.score;
            localStorage.setItem('ias2_highscore', app.highScore);
            document.getElementById('high-score-msg').innerText = "NEW HIGH SCORE!";
        } else {
            document.getElementById('high-score-msg').innerText = "";
        }

        if (!app.user) return; // Don't save score if not logged in

        try {
            await supabaseClient.from('leaderboard').insert([
                { username: app.user.username, score: app.score }
            ]);
            app.fetchLeaderboard();
        } catch (err) {
            console.error("Leaderboard Error:", err);
        }
    },

    showLeaderboard: async () => {
        // Store the current screen before showing leaderboard
        const activeScreen = document.querySelector('.screen.active');
        if (activeScreen && activeScreen.id !== 'screen-leaderboard') {
            app.previousScreen = activeScreen.id;
        }
        
        app.showScreen('screen-leaderboard');
        const ul = document.getElementById('leaderboard-main-ul');
        ul.innerHTML = '<li>LOADING...</li>';
        
        const { data, error } = await supabaseClient
            .from('leaderboard')
            .select('username, score')
            .order('score', { ascending: false })
            .limit(10);

        if (error) {
            console.error("Fetch Leaderboard Error:", error);
            ul.innerHTML = '<li>Error loading scores</li>';
            return;
        }

        if (data && data.length > 0) {
            ul.innerHTML = '';
            data.forEach((entry, index) => {
                const li = document.createElement('li');
                li.className = 'leaderboard-item';
                const medal = index === 0 ? '🥇 ' : index === 1 ? '🥈 ' : index === 2 ? '🥉 ' : `${index + 1}. `;
                li.innerHTML = `<span>${medal}${entry.username}</span> <span>${entry.score}</span>`;
                ul.appendChild(li);
            });
        } else {
            ul.innerHTML = '<li>No scores yet</li>';
        }
    },

    fetchLeaderboard: async () => {
        const ul = document.getElementById('leaderboard-ul');
        ul.innerHTML = '<li>LOADING...</li>';
        
        const { data, error } = await supabaseClient
            .from('leaderboard')
            .select('username, score')
            .order('score', { ascending: false })
            .limit(5);

        if (error) {
            console.error("Fetch Leaderboard Error:", error);
            ul.innerHTML = '<li>Error loading scores</li>';
            return;
        }

        if (data) {
            ul.innerHTML = '';
            data.forEach(entry => {
                const li = document.createElement('li');
                li.className = 'leaderboard-item';
                li.innerHTML = `<span>${entry.username}</span> <span>${entry.score}</span>`;
                ul.appendChild(li);
            });
        }
    },

    restartGame: () => {
        app.showDashboard();
    },

    shuffleArray: (array) => {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    },

    showScreen: (id) => {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        
        // Show/hide top navigation based on screen
        const topNav = document.getElementById('game-top-nav');
        if (topNav) {
            topNav.style.display = (id === 'screen-game') ? 'flex' : 'none';
        }
    }
};

// Start
app.init();
