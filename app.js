// State Management
let teamsData = [];
let modelCoefficients = {};
let selectedTeamA = null;
let selectedTeamB = null;

// Paths
const MASTER_DATA_URL = 'data/processed/wc2026_consolidated_master.json';
const COEFFICIENTS_URL = 'data/processed/model_coefficients.json';

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

async function initApp() {
    try {
        // Fetch datasets
        const [masterRes, coefRes] = await Promise.all([
            fetch(MASTER_DATA_URL),
            fetch(COEFFICIENTS_URL)
        ]);

        if (!masterRes.ok || !coefRes.ok) {
            throw new Error("Failed to load project JSON files.");
        }

        teamsData = await masterRes.json();
        modelCoefficients = await coefRes.json();

        // Initialize tabs and search tools
        setupTabs();
        setupContendersHub();
        setupSandbox();
        setupSimulator();
        
        // Hide loader in contenders
        renderContenders(teamsData);

    } catch (err) {
        console.error("Initialization Error:", err);
        const container = document.getElementById('teams-container');
        if (container) {
            container.innerHTML = `<div class="empty-bracket"><i class="fa-solid fa-triangle-exclamation"></i><p>Error loading data files. Please ensure you have run the python notebooks successfully.</p></div>`;
        }
    }
}

// ----------------------------------------------------
// TABS SETUP
// ----------------------------------------------------
function setupTabs() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            navButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(`tab-${targetTab}`).classList.add('active');
        });
    });
}

// ----------------------------------------------------
// CONTENDERS HUB
// ----------------------------------------------------
function setupContendersHub() {
    const searchInput = document.getElementById('team-search');
    const groupSelect = document.getElementById('filter-group-stage');
    const confSelect = document.getElementById('filter-confederation');
    const sortSelect = document.getElementById('sort-by');

    const filterAndSort = () => {
        let filtered = [...teamsData];
        const query = searchInput.value.toLowerCase().trim();
        const group = groupSelect.value;
        const conf = confSelect.value;
        const sortBy = sortSelect.value;

        // Filter Name
        if (query) {
            filtered = filtered.filter(t => t.team_name.toLowerCase().includes(query));
        }
        // Filter Group
        if (group !== 'all') {
            filtered = filtered.filter(t => t.group_stage === group);
        }
        // Filter Confederation
        if (conf !== 'all') {
            filtered = filtered.filter(t => t.confederation === conf);
        }

        // Sort
        filtered.sort((a, b) => {
            if (sortBy === 'prob') {
                return b.champion_probability - a.champion_probability;
            } else if (sortBy === 'rank') {
                return a.fifa_ranking_2026 - b.fifa_ranking_2026;
            } else if (sortBy === 'value') {
                return b.squad_market_value_meur - a.squad_market_value_meur;
            } else {
                return a.team_name.localeCompare(b.team_name);
            }
        });

        renderContenders(filtered);
    };

    searchInput.addEventListener('input', filterAndSort);
    groupSelect.addEventListener('change', filterAndSort);
    confSelect.addEventListener('change', filterAndSort);
    sortSelect.addEventListener('change', filterAndSort);
}

function renderContenders(teams) {
    const container = document.getElementById('teams-container');
    if (!container) return;

    if (teams.length === 0) {
        container.innerHTML = `<div class="empty-bracket"><i class="fa-solid fa-magnifying-glass"></i><p>No teams match your active filters.</p></div>`;
        return;
    }

    container.innerHTML = teams.map(team => {
        return `
            <div class="team-card glass-panel" onclick="openTeamInSandbox('${team.team_name}')">
                <div class="card-header">
                    <div class="team-info">
                        <h2>${team.team_name}</h2>
                        <span class="team-confederation">${team.confederation}</span>
                    </div>
                    <span class="group-badge">Group ${team.group_stage}</span>
                </div>
                <div class="card-stats">
                    <div class="stat-box">
                        <span>Squad Value</span>
                        <strong>€${team.squad_market_value_meur.toFixed(1)}M</strong>
                    </div>
                    <div class="stat-box">
                        <span>Squad Avg Age</span>
                        <strong>${team.squad_avg_age.toFixed(1)} y/o</strong>
                    </div>
                    <div class="stat-box">
                        <span>Form Score</span>
                        <strong>${team.recent_form_score.toFixed(1)}/10</strong>
                    </div>
                    <div class="stat-box">
                        <span>Possession xG</span>
                        <strong>${team.xg_per90.toFixed(2)}/90</strong>
                    </div>
                </div>
                <div class="card-footer">
                    <div class="prob-indicator">
                        <span>Juara Prob</span>
                        <strong>${(team.champion_probability * 100).toFixed(2)}%</strong>
                    </div>
                    <span class="rank-badge">#${team.fifa_ranking_2026} Rank</span>
                </div>
            </div>
        `;
    }).join('');
}

// ----------------------------------------------------
// AI MATCH SANDBOX
// ----------------------------------------------------
function setupSandbox() {
    const selectA = document.getElementById('team-a-select');
    const selectB = document.getElementById('team-b-select');

    // Populate dropdown options
    const teamOptionsHTML = teamsData
        .map(t => `<option value="${t.team_name}">${t.team_name}</option>`)
        .join('');

    selectA.innerHTML = teamOptionsHTML;
    selectB.innerHTML = teamOptionsHTML;

    // Set default selections
    selectA.value = "Brazil";
    selectB.value = "Germany";

    // Selectors change listener
    selectA.addEventListener('change', () => loadTeamSliders('a', selectA.value));
    selectB.addEventListener('change', () => loadTeamSliders('b', selectB.value));

    // Setup slider change listeners to update outputs live
    const sliders = [
        'offensive', 'defensive', 'possession', 'form', 'xg', 'cleansheet'
    ];

    sliders.forEach(slider => {
        document.getElementById(`slide-a-${slider}`).addEventListener('input', () => {
            updateSliderLabel('a', slider);
            calculateSandboxOutcome();
        });
        document.getElementById(`slide-b-${slider}`).addEventListener('input', () => {
            updateSliderLabel('b', slider);
            calculateSandboxOutcome();
        });
    });

    // Load initial sliders values
    loadTeamSliders('a', "Brazil");
    loadTeamSliders('b', "Germany");
}

function loadTeamSliders(side, teamName) {
    const team = teamsData.find(t => t.team_name === teamName);
    if (!team) return;

    // Set sliders values from data
    document.getElementById(`slide-${side}-offensive`).value = team.offensive_rating;
    document.getElementById(`slide-${side}-defensive`).value = team.defensive_rating;
    document.getElementById(`slide-${side}-possession`).value = team.possession_avg_pct;
    document.getElementById(`slide-${side}-form`).value = team.recent_form_score;
    document.getElementById(`slide-${side}-xg`).value = team.xg_per90;
    document.getElementById(`slide-${side}-cleansheet`).value = team.clean_sheet_rate_last10;

    // Update labels
    const sliders = ['offensive', 'defensive', 'possession', 'form', 'xg', 'cleansheet'];
    sliders.forEach(s => updateSliderLabel(side, s));

    // Set header team names
    document.getElementById(`display-team-${side}`).innerText = team.team_name;
    document.getElementById(`name-${side}-label`).innerText = team.team_name;

    // Render overview stats
    const overviewContainer = document.getElementById(`team-${side}-overview`);
    overviewContainer.innerHTML = `
        <div class="badge-item"><span>FIFA Rank</span><strong>#${team.fifa_ranking_2026}</strong></div>
        <div class="badge-item"><span>Market Value</span><strong>€${team.squad_market_value_meur.toFixed(0)}M</strong></div>
        <div class="badge-item"><span>Coached By</span><strong>${team.head_coach}</strong></div>
    `;

    calculateSandboxOutcome();
}

function updateSliderLabel(side, sliderName) {
    const sliderInput = document.getElementById(`slide-${side}-${sliderName}`);
    const displaySpan = document.getElementById(`val-${side}-${sliderName}`);
    let suffix = "";
    if (sliderName === 'possession') suffix = "%";
    if (sliderName === 'cleansheet') {
        displaySpan.innerText = `${(Number(sliderInput.value) * 100).toFixed(0)}%`;
        return;
    }
    displaySpan.innerText = sliderInput.value + suffix;
}

function openTeamInSandbox(teamName) {
    // Switch select dropdown and load sliders
    document.getElementById('team-a-select').value = teamName;
    loadTeamSliders('a', teamName);
    
    // Switch tab to Sandbox
    document.querySelector('.nav-btn[data-tab="sandbox"]').click();
}

// Model Predictor Engine (using weights from model_coefficients.json)
function calculateSandboxOutcome() {
    if (!modelCoefficients || !modelCoefficients.coefficients) return;

    const coefs = modelCoefficients.coefficients;
    const intercept = modelCoefficients.intercept;

    // Helper to extract slider values
    const getVals = (side) => ({
        offensive: Number(document.getElementById(`slide-${side}-offensive`).value),
        defensive: Number(document.getElementById(`slide-${side}-defensive`).value),
        possession: Number(document.getElementById(`slide-${side}-possession`).value),
        form: Number(document.getElementById(`slide-${side}-form`).value),
        xg: Number(document.getElementById(`slide-${side}-xg`).value),
        cleansheet: Number(document.getElementById(`slide-${side}-cleansheet`).value),
    });

    const valA = getVals('a');
    const valB = getVals('b');

    // Expected goals formulas
    // Team A Goals (Home Team is_home = 1)
    let xgA = (
        coefs.offensive_rating * valA.offensive +
        coefs.possession_avg_pct * valA.possession +
        coefs.recent_form_score * valA.form +
        coefs.xg_per90 * valA.xg +
        coefs.opp_defensive_rating * valB.defensive +
        coefs.opp_clean_sheet_rate * valB.cleansheet +
        coefs.is_home * 1 +
        intercept
    );

    // Team B Goals (Away Team is_home = 0)
    let xgB = (
        coefs.offensive_rating * valB.offensive +
        coefs.possession_avg_pct * valB.possession +
        coefs.recent_form_score * valB.form +
        coefs.xg_per90 * valB.xg +
        coefs.opp_defensive_rating * valA.defensive +
        coefs.opp_clean_sheet_rate * valA.cleansheet +
        coefs.is_home * 0 +
        intercept
    );

    // Bounding goals to avoid negative Poisson inputs
    xgA = Math.max(0.01, xgA);
    xgB = Math.max(0.01, xgB);

    // Update xG displays
    document.getElementById('xg-a-val').innerText = xgA.toFixed(2);
    document.getElementById('xg-b-val').innerText = xgB.toFixed(2);

    // Compute Poisson probabilities
    const maxGoals = 10;
    const homeProbs = getPoissonProbabilities(xgA, maxGoals);
    const awayProbs = getPoissonProbabilities(xgB, maxGoals);

    // Outer product and sum odds
    let drawProb = 0;
    let homeWinProb = 0;
    let awayWinProb = 0;

    let maxJointProb = 0;
    let modalScore = [1, 1]; // Default projected score

    for (let h = 0; h <= maxGoals; h++) {
        for (let a = 0; a <= maxGoals; a++) {
            const joint = homeProbs[h] * awayProbs[a];
            if (h === a) drawProb += joint;
            else if (h > a) homeWinProb += joint;
            else awayWinProb += joint;

            if (joint > maxJointProb) {
                maxJointProb = joint;
                modalScore = [h, a];
            }
        }
    }

    // Convert to percentages
    const homePct = (homeWinProb * 100).toFixed(1);
    const drawPct = (drawProb * 100).toFixed(1);
    const awayPct = (awayWinProb * 100).toFixed(1);

    // Update UI Progress Bar widths
    document.getElementById('bar-home').style.width = `${homeWinProb * 100}%`;
    document.getElementById('bar-draw').style.width = `${drawProb * 100}%`;
    document.getElementById('bar-away').style.width = `${awayWinProb * 100}%`;

    // Update UI Labels
    document.getElementById('lbl-home-prob').innerText = `${Math.round(homeWinProb * 100)}%`;
    document.getElementById('lbl-draw-prob').innerText = `${Math.round(drawProb * 100)}%`;
    document.getElementById('lbl-away-prob').innerText = `${Math.round(awayWinProb * 100)}%`;

    document.getElementById('val-home-prob').innerText = `${homePct}%`;
    document.getElementById('val-draw-prob').innerText = `${drawPct}%`;
    document.getElementById('val-away-prob').innerText = `${awayPct}%`;

    // Render winner prediction and score projection
    const teamAName = document.getElementById('team-a-select').value;
    const teamBName = document.getElementById('team-b-select').value;
    
    document.getElementById('projected-score-display').innerText = `${modalScore[0]} - ${modalScore[1]}`;

    let winnerText = "TIE / DRAW";
    if (homeWinProb > awayWinProb && homeWinProb > drawProb) {
        winnerText = teamAName;
    } else if (awayWinProb > homeWinProb && awayWinProb > drawProb) {
        winnerText = teamBName;
    }
    document.getElementById('predicted-winner-display').innerText = winnerText.toUpperCase();
}

function getPoissonProbabilities(lambda, kMax) {
    const probs = [];
    const expTerm = Math.exp(-lambda);
    for (let k = 0; k <= kMax; k++) {
        let pmf = (Math.pow(lambda, k) * expTerm) / factorial(k);
        probs.push(pmf);
    }
    return probs;
}

function factorial(n) {
    if (n === 0 || n === 1) return 1;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
}

// ----------------------------------------------------
// AI BRACKET SIMULATOR
// ----------------------------------------------------
function setupSimulator() {
    const runBtn = document.getElementById('btn-run-simulation');
    const resetBtn = document.getElementById('btn-reset-simulation');
    const stageBtns = document.querySelectorAll('.stage-nav-btn');

    runBtn.addEventListener('click', () => runTournamentSimulation());
    resetBtn.addEventListener('click', () => resetSimulation());

    // Switch between Group Standings and Knockout Bracket views
    stageBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            stageBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.bracket-stage-content').forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const targetStage = btn.getAttribute('data-stage');
            document.getElementById(`bracket-${targetStage}-view`).classList.add('active');
        });
    });
}

function logToConsole(message, type = 'info') {
    const logContainer = document.getElementById('sim-log');
    if (!logContainer) return;

    if (logContainer.innerHTML.includes('<em>')) {
        logContainer.innerHTML = '';
    }

    const logDiv = document.createElement('div');
    logDiv.className = `log-${type}`;
    logDiv.innerText = message;
    logContainer.appendChild(logDiv);
    logContainer.scrollTop = logContainer.scrollHeight;
}

// Helper to draw random goals from a Poisson distribution
function samplePoisson(lambda) {
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1.0;
    do {
        k++;
        p *= Math.random();
    } while (p > L);
    return k - 1;
}

// Simulate a head-to-head match based on baseline statistics
function simulateMatch(teamA, teamB, isKnockout = false) {
    if (!modelCoefficients || !modelCoefficients.coefficients) {
        return { goalsA: 1, goalsB: 1, winner: 'draw' };
    }

    const coefs = modelCoefficients.coefficients;
    const intercept = modelCoefficients.intercept;

    // xG for Team A (Neutral field in bracket, so is_home = 0)
    let xgA = (
        coefs.offensive_rating * teamA.offensive_rating +
        coefs.possession_avg_pct * teamA.possession_avg_pct +
        coefs.recent_form_score * teamA.recent_form_score +
        coefs.xg_per90 * teamA.xg_per90 +
        coefs.opp_defensive_rating * teamB.defensive_rating +
        coefs.opp_clean_sheet_rate * teamB.clean_sheet_rate_last10 +
        coefs.is_home * 0 + // Neutral field
        intercept
    );

    // xG for Team B
    let xgB = (
        coefs.offensive_rating * teamB.offensive_rating +
        coefs.possession_avg_pct * teamB.possession_avg_pct +
        coefs.recent_form_score * teamB.recent_form_score +
        coefs.xg_per90 * teamB.xg_per90 +
        coefs.opp_defensive_rating * teamA.defensive_rating +
        coefs.opp_clean_sheet_rate * teamA.clean_sheet_rate_last10 +
        coefs.is_home * 0 + // Neutral field
        intercept
    );

    xgA = Math.max(0.01, xgA);
    xgB = Math.max(0.01, xgB);

    // Sample goals using Poisson
    let goalsA = samplePoisson(xgA);
    let goalsB = samplePoisson(xgB);

    let winner = 'draw';
    if (goalsA > goalsB) {
        winner = 'A';
    } else if (goalsB > goalsA) {
        winner = 'B';
    }

    // If knockout stage, resolve draws by penalty shootouts or extra-time goals
    if (isKnockout && winner === 'draw') {
        logToConsole(`  [Extra-Time] Match drawn ${goalsA}-${goalsB}. Resolving by penalty shootout...`, 'info');
        const coinFlip = Math.random() > 0.5;
        winner = coinFlip ? 'A' : 'B';
        if (coinFlip) goalsA += 1;
        else goalsB += 1;
    }

    return { goalsA, goalsB, winner };
}

function runTournamentSimulation() {
    logToConsole("==========================================", "highlight");
    logToConsole("STARTING FIFA WORLD CUP 2026 SIMULATION", "highlight");
    logToConsole("==========================================", "highlight");

    const statusBox = document.getElementById('sim-status-box');
    statusBox.innerHTML = `<span class="status-indicator active"></span> Simulating...`;

    // 1. Group Stage Setup
    const groups = {};
    teamsData.forEach(team => {
        if (!groups[team.group_stage]) {
            groups[team.group_stage] = [];
        }
        groups[team.group_stage].push({
            ...team,
            points: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            goalDiff: 0,
            wins: 0,
            draws: 0,
            losses: 0
        });
    });

    logToConsole("--- SIMULATING GROUP STAGES ---", "info");

    // Simulate round robin in all 12 groups (A to L)
    for (const groupName in groups) {
        const groupTeams = groups[groupName];
        logToConsole(`Group ${groupName}:`, 'highlight');

        // Play 6 matches per group
        for (let i = 0; i < groupTeams.length; i++) {
            for (let j = i + 1; j < groupTeams.length; j++) {
                const teamA = groupTeams[i];
                const teamB = groupTeams[j];
                
                const matchRes = simulateMatch(teamA, teamB, false);

                // Update Team A
                teamA.goalsFor += matchRes.goalsA;
                teamA.goalsAgainst += matchRes.goalsB;
                teamA.goalDiff = teamA.goalsFor - teamA.goalsAgainst;

                // Update Team B
                teamB.goalsFor += matchRes.goalsB;
                teamB.goalsAgainst += matchRes.goalsA;
                teamB.goalDiff = teamB.goalsFor - teamB.goalsAgainst;

                if (matchRes.winner === 'A') {
                    teamA.points += 3;
                    teamA.wins++;
                    teamB.losses++;
                    logToConsole(`  ${teamA.team_name} ${matchRes.goalsA} - ${matchRes.goalsB} ${teamB.team_name}`);
                } else if (matchRes.winner === 'B') {
                    teamB.points += 3;
                    teamB.wins++;
                    teamA.losses++;
                    logToConsole(`  ${teamA.team_name} ${matchRes.goalsA} - ${matchRes.goalsB} ${teamB.team_name}`);
                } else {
                    teamA.points += 1;
                    teamB.points += 1;
                    teamA.draws++;
                    teamB.draws++;
                    logToConsole(`  ${teamA.team_name} ${matchRes.goalsA} - ${matchRes.goalsB} ${teamB.team_name} (Draw)`);
                }
            }
        }

        // Sort Group
        groupTeams.sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            if (b.goalDiff !== a.goalDiff) return b.goalDiff - a.goalDiff;
            return b.goalsFor - a.goalsFor;
        });
    }

    // Render Group Standings in the HTML
    renderGroupStandings(groups);

    // 2. Select Qualifying Teams (Round of 32)
    // Qualify: 1st and 2nd from all 12 groups = 24 teams
    const qualifiedDirect = [];
    const thirdPlaceTeams = [];

    for (const groupName in groups) {
        const sortedTeams = groups[groupName];
        qualifiedDirect.push(sortedTeams[0]); // Winner
        qualifiedDirect.push(sortedTeams[1]); // Runner-up
        thirdPlaceTeams.push(sortedTeams[2]); // 3rd place candidate
    }

    // Sort 3rd places to find the 8 best
    thirdPlaceTeams.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.goalDiff !== a.goalDiff) return b.goalDiff - a.goalDiff;
        return b.goalsFor - a.goalsFor;
    });

    const qualifiedThirds = thirdPlaceTeams.slice(0, 8);
    const roundOf32Teams = [...qualifiedDirect, ...qualifiedThirds];

    logToConsole("--- DETERMINING QUALIFIERS ---", "info");
    logToConsole(`Direct Qualifiers (Top 2): 24 teams.`, 'success');
    logToConsole(`Best 3rd Place Qualifiers: ${qualifiedThirds.map(t => t.team_name).join(', ')}`, 'success');

    // 3. Simulate Knockouts
    logToConsole("--- SIMULATING KNOCKOUTS: ROUND OF 32 ---", "info");
    const roundOf16Teams = runKnockoutRound(roundOf32Teams, "Round of 32");

    logToConsole("--- SIMULATING KNOCKOUTS: ROUND OF 16 ---", "info");
    const qfTeams = runKnockoutRound(roundOf16Teams, "Round of 16");

    logToConsole("--- SIMULATING KNOCKOUTS: QUARTER-FINALS ---", "info");
    const sfTeams = runKnockoutRound(qfTeams, "Quarter-Finals");

    logToConsole("--- SIMULATING KNOCKOUTS: SEMI-FINALS ---", "info");
    const finalTeams = runKnockoutRound(sfTeams, "Semi-Finals");

    logToConsole("--- SIMULATING CHAMPIONSHIP FINAL ---", "info");
    const champion = runKnockoutRound(finalTeams, "Final")[0];

    logToConsole(`==========================================`, 'highlight');
    logToConsole(`🏆 ${champion.team_name.toUpperCase()} IS THE FIFA WORLD CUP 2026 CHAMPION! 🏆`, 'success');
    logToConsole(`==========================================`, 'highlight');

    // Render Knockout Bracket UI
    renderKnockoutBracket(roundOf32Teams, roundOf16Teams, qfTeams, sfTeams, finalTeams, champion);
    
    // Switch to bracket view automatically
    document.querySelector('.stage-nav-btn[data-stage="knockouts"]').click();
    statusBox.innerHTML = `<span class="status-indicator" style="background:var(--accent-green)"></span> Simulation Complete`;
}

function runKnockoutRound(teams, roundName) {
    const winners = [];
    for (let i = 0; i < teams.length; i += 2) {
        const teamA = teams[i];
        const teamB = teams[i + 1];

        const matchRes = simulateMatch(teamA, teamB, true);
        const winner = matchRes.winner === 'A' ? teamA : teamB;
        winners.push(winner);

        logToConsole(`  ${teamA.team_name} ${matchRes.goalsA} - ${matchRes.goalsB} ${teamB.team_name} | Winner: ${winner.team_name}`);
    }
    return winners;
}

function renderGroupStandings(groups) {
    const container = document.getElementById('group-standings-container');
    if (!container) return;

    container.innerHTML = Object.keys(groups).sort().map(grpName => {
        const groupTeams = groups[grpName];
        return `
            <div class="group-table">
                <h4>Group ${grpName}</h4>
                ${groupTeams.map((t, idx) => {
                    const isQualifyClass = idx < 2 ? 'qualify' : '';
                    return `
                        <div class="table-row-standing ${isQualifyClass}">
                            <span>${idx+1}. ${t.team_name}</span>
                            <strong>${t.points} PTS (GD: ${t.goalDiff > 0 ? '+' : ''}${t.goalDiff})</strong>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }).join('');
}

function renderKnockoutBracket(r32, r16, qf, sf, final, champion) {
    const container = document.getElementById('bracket-grid-container');
    if (!container) return;

    // Helper to group adjacent teams into simulated pairings for display
    const renderRoundMatches = (teams, roundPrefix) => {
        let html = '<div class="bracket-round">';
        for (let i = 0; i < teams.length; i += 2) {
            const tA = teams[i];
            const tB = teams[i + 1] || { team_name: 'TBD' };
            html += `
                <div class="bracket-match">
                    <div class="bracket-team-row">
                        <span class="bracket-team-name">${tA.team_name}</span>
                    </div>
                    <div class="bracket-team-row">
                        <span class="bracket-team-name">${tB.team_name}</span>
                    </div>
                </div>
            `;
        }
        html += '</div>';
        return html;
    };

    let bracketHTML = '';

    // Round of 32
    bracketHTML += renderRoundMatches(r32, 'r32');
    
    // Round of 16
    bracketHTML += renderRoundMatches(r16, 'r16');

    // Quarter-Finals
    bracketHTML += renderRoundMatches(qf, 'qf');

    // Semi-Finals
    bracketHTML += renderRoundMatches(sf, 'sf');

    // Final
    bracketHTML += `
        <div class="bracket-round">
            <div class="bracket-match" style="border-color: var(--accent-gold)">
                <div class="bracket-team-row">
                    <span class="bracket-team-name">${final[0].team_name}</span>
                </div>
                <div class="bracket-team-row">
                    <span class="bracket-team-name">${final[1].team_name}</span>
                </div>
            </div>
        </div>
    `;

    // Champion
    bracketHTML += `
        <div class="bracket-round">
            <div class="champion-box">
                <i class="fa-solid fa-trophy"></i>
                <h5>CHAMPION</h5>
                <strong style="color:var(--accent-gold); font-size:1.1rem;">${champion.team_name.toUpperCase()}</strong>
            </div>
        </div>
    `;

    container.innerHTML = bracketHTML;
}

function resetSimulation() {
    const logBox = document.getElementById('sim-log');
    if (logBox) logBox.innerHTML = '<em>Logs will appear here once the simulation runs.</em>';

    const statusBox = document.getElementById('sim-status-box');
    statusBox.innerHTML = `<span class="status-indicator"></span> Ready to simulate`;

    const standingsGrid = document.getElementById('group-standings-container');
    if (standingsGrid) {
        standingsGrid.innerHTML = `
            <div class="empty-bracket">
                <i class="fa-solid fa-trophy"></i>
                <p>Run the simulation to calculate group standings.</p>
            </div>
        `;
    }

    const bracketGrid = document.getElementById('bracket-grid-container');
    if (bracketGrid) {
        bracketGrid.innerHTML = `
            <div class="empty-bracket">
                <i class="fa-solid fa-network-wired"></i>
                <p>Run the simulation to populate the knockout bracket.</p>
            </div>
        `;
    }

    // Reset stages navigation tab
    document.querySelector('.stage-nav-btn[data-stage="groups"]').click();
}
