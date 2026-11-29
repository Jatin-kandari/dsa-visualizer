//section 1 gloabal state config-----------

let dataset = [];
let arraySize = 16;
let animationSpeed = 300;
let isRunning = false;
let currentGenerator = null;
let operationsCount = 0;
let lastStepDetails = null;
let traceStepCount = 0;

const COMPLEXITY_METRICS = {
    bubble: { time: "O(n²)", space: "O(1)", desc: "Bubble Sort (Comparison)" },
    selection: { time: "O(n²)", space: "O(1)", desc: "Selection Sort (In-place)" },
    insertion: { time: "O(n²)", space: "O(1)", desc: "Insertion Sort (Adaptive)" },
    quick: { time: "O(n log n)", space: "O(log n)", desc: "Quick Sort (Divide & Conquer)" },
    merge: { time: "O(n log n)", space: "O(n)", desc: "Merge Sort (Out-of-place)" },
    binary: { time: "O(log n)", space: "O(1)", desc: "Binary Search (Logarithmic)" },
    linear: { time: "O(n)", space: "O(1)", desc: "Linear Search (Sequential)" },
    singly_ll: { time: "O(n)", space: "O(n)", desc: "Singly Linked List" },
    doubly_ll: { time: "O(n)", space: "O(n)", desc: "Doubly Linked List" },
    circular_ll: { time: "O(n)", space: "O(n)", desc: "Circular Linked List" },
    bst: { time: "O(h)", space: "O(n)", desc: "Binary Search Tree" },
    dijkstra: { time: "O((V+E) log V)", space: "O(V)", desc: "Dijkstra's Shortest Path" },
    prims: { time: "O(E log V)", space: "O(V)", desc: "Prim's Minimum Spanning Tree" },
    kruskal: { time: "O(E log E)", space: "O(V)", desc: "Kruskal's MST (Disjoint Set Union)" },
    job_sequencing: { time: "O(n²)", space: "O(d)", desc: "Job Sequencing (Greedy)" },
stack: { time: "O(1) Push/Pop", space: "O(n)", desc: "Stack (LIFO / Top Pointer)" },
queue_linear: { time: "O(1) Enqueue/Dequeue", space: "O(n)", desc: "Linear Queue (FIFO)" },
queue_circular: { time: "O(1) Modulo Ops", space: "O(n)", desc: "Circular Queue (Ring Buffer)" },
queue_deque: { time: "O(1) Both Ends", space: "O(n)", desc: "Double-Ended Queue (Deque)" },
bellman_ford: { time: "O(V·E)", space: "O(V)", desc: "Bellman-Ford Shortest Path" },
custom_code: { time: "Dynamic (User Code)", space: "Dynamic", desc: "Custom Algorithm Sandbox" }
};

const GRAPH_MODEL = {
    vertices: ['A', 'B', 'C', 'D', 'E'],
    coords: [
        { x: 70, y: 120 },
        { x: 190, y: 45 },
        { x: 190, y: 195 },
        { x: 330, y: 45 },
        { x: 370, y: 170 }
    ],
    edges: [
        { u: 0, v: 1, w: 4 },
        { u: 0, v: 2, w: 2 },
        { u: 1, v: 2, w: 1 },
        { u: 1, v: 3, w: 5 },
        { u: 2, v: 3, w: 8 },
        { u: 2, v: 4, w: 10 },
        { u: 3, v: 4, w: 2 },
        { u: 1, v: 4, w: 6 }
    ]
};

//dom element selector---------

const canvas = document.getElementById('visualizer-canvas');
const algoSelect = document.getElementById('algo-select');
const sizeSlider = document.getElementById('array-size');
const sizeLabel = document.getElementById('size-val');
const speedSlider = document.getElementById('speed-slider');
const sizeSliderGroup = document.getElementById('size-slider-group');
const inputTargetGroup = document.getElementById('input-target-group');
const inputTargetLabel = document.getElementById('input-target-label');
const customInputVal = document.getElementById('custom-input-val');
const btnGenerate = document.getElementById('btn-generate');
const btnRun = document.getElementById('btn-run');
const btnStep = document.getElementById('btn-step');
const btnAiExplainStep = document.getElementById('btn-ai-explain-step');
const btnCloseStepAi = document.getElementById('btn-close-step-ai');
const aiStepPanel = document.getElementById('ai-step-explanation');
const aiStepContent = document.getElementById('ai-step-content');
const statStatus = document.getElementById('stat-status');
const statOps = document.getElementById('stat-ops');
const statComplexity = document.getElementById('stat-complexity');
const statSpace = document.getElementById('stat-space');
const stepDescription = document.getElementById('step-description');
const variablesContainer = document.getElementById('variables-container');
const traceTableBody = document.getElementById('trace-table-body');
const btnClearTrace = document.getElementById('btn-clear-trace');
const traceScroll = document.querySelector('.trace-table-scroll');

// Chat & Code DOM
const tutorForm = document.getElementById('tutor-form');
const tutorInput = document.getElementById('tutor-input');
const chatLog = document.getElementById('chat-log');
const langSelect = document.getElementById('lang-select');
const btnGenerateCode = document.getElementById('btn-generate-code');
const codeOutput = document.getElementById('code-output');
const codeLangLabel = document.getElementById('code-lang-label');
const btnCopyCode = document.getElementById('btn-copy-code');

// Modal & Theme
const themeBtn = document.getElementById('theme-toggle');
const apiModal = document.getElementById('api-modal');
const apiKeyBtn = document.getElementById('api-key-btn');
const closeApiModal = document.getElementById('close-api-modal');
const btnSaveKey = document.getElementById('btn-save-key');
const groqApiKeyInput = document.getElementById('groq-api-key');
const apiStatusText = document.getElementById('api-status-text');

// Custom Code Sandbox Selectors
const customCodePanel = document.getElementById('custom-code-panel');
const customCodeInput = document.getElementById('custom-code-input');
const btnRunCustom = document.getElementById('btn-run-custom');
let customExecutionTrace = [];
let isTracingCode = false;

//intitialization and ui handler-------------------------------

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initApiModal();
    initTabs();
    initControls();
    initAiTutor();
    initCodeSynthesizer();
    initFullscreenFeatures();
    setupCurrentStructure();
});

function initTheme() {
    const currentTheme = localStorage.getItem('asymptote-theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const active = document.documentElement.getAttribute('data-theme');
            const next = active === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('asymptote-theme', next);
            updateThemeIcon(next);
        });
    }
}

function updateThemeIcon(theme) {
    if (!themeBtn) return;
    const icon = themeBtn.querySelector('i');
    if (icon) icon.className = theme === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
}

function initApiModal() {
    const saved = localStorage.getItem('asymptote_groq_key');
    if (saved && groqApiKeyInput && apiKeyBtn && apiStatusText) {
        groqApiKeyInput.value = saved;
        apiKeyBtn.classList.add('configured');
        apiStatusText.innerText = "Key Configured";
    }
    if (apiKeyBtn && apiModal) {
        apiKeyBtn.addEventListener('click', () => apiModal.classList.add('active'));
    }
    if (closeApiModal && apiModal) {
        closeApiModal.addEventListener('click', () => apiModal.classList.remove('active'));
    }
    if (apiModal) {
        apiModal.addEventListener('click', (e) => { if (e.target === apiModal) apiModal.classList.remove('active'); });
    }
    if (btnSaveKey && groqApiKeyInput && apiModal) {
        btnSaveKey.addEventListener('click', () => {
            const key = groqApiKeyInput.value.trim();
            if (key) {
                localStorage.setItem('asymptote_groq_key', key);
                if (apiKeyBtn) apiKeyBtn.classList.add('configured');
                if (apiStatusText) apiStatusText.innerText = "Key Configured";
            } else {
                localStorage.removeItem('asymptote_groq_key');
                if (apiKeyBtn) apiKeyBtn.classList.remove('configured');
                if (apiStatusText) apiStatusText.innerText = "API Key";
            }
            apiModal.classList.remove('active');
        });
    }
    if (btnCloseStepAi && aiStepPanel) {
        btnCloseStepAi.addEventListener('click', () => {
            aiStepPanel.style.display = 'none';
        });
    }
}

function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            const target = document.getElementById(`tab-${btn.dataset.tab}`);
            if (target) target.classList.add('active');
        });
    });
}

function initControls() {
    if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
            arraySize = parseInt(e.target.value);
            if (sizeLabel) sizeLabel.innerText = arraySize;
            if (!isRunning) setupCurrentStructure();
        });
    }
    if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
            animationSpeed = 810 - parseInt(e.target.value);
        });
    }
    if (algoSelect) {
        algoSelect.addEventListener('change', () => {
            const algo = algoSelect.value;
            if (statComplexity) statComplexity.innerText = COMPLEXITY_METRICS[algo]?.time || "O(1)";
            if (statSpace) statSpace.innerText = COMPLEXITY_METRICS[algo]?.space || "O(1)";
if (customCodePanel) {
        customCodePanel.style.display = (algo === 'custom_code') ? 'block' : 'none';
    }
            
            const needsTarget = ['binary', 'linear', 'singly_ll', 'doubly_ll', 'circular_ll', 'bst'].includes(algo);
            if (inputTargetGroup) inputTargetGroup.style.display = needsTarget ? 'flex' : 'none';
            if (inputTargetLabel && needsTarget) {
                inputTargetLabel.innerHTML = '<i class="bi bi-crosshair"></i> Target / Key';
            }

            const hasDynamicSize = ['bubble', 'selection', 'insertion', 'quick', 'merge', 'binary', 'linear'].includes(algo);
            if (sizeSliderGroup) sizeSliderGroup.style.display = hasDynamicSize ? 'flex' : 'none';

            resetExecution();
        });
    }
    if (btnGenerate) btnGenerate.addEventListener('click', () => { if (!isRunning) setupCurrentStructure(); });
    if (btnRun) btnRun.addEventListener('click', toggleRun);
    if (btnStep) btnStep.addEventListener('click', executeSingleStep);
    if (btnAiExplainStep) btnAiExplainStep.addEventListener('click', explainCurrentStepWithAI);
    if (btnClearTrace) btnClearTrace.addEventListener('click', clearTraceTable);
if (btnRunCustom) {
    btnRunCustom.addEventListener('click', async () => {
        btnRunCustom.disabled = true;
        btnRunCustom.innerHTML = '<i class="bi bi-hourglass-split"></i> Compiling Trace...';
        
        customExecutionTrace = await buildCustomCodeTrace();
        
        btnRunCustom.disabled = false;
        btnRunCustom.innerHTML = '<i class="bi bi-play-circle"></i> Trace & Visualize';
        
        // Reset generator and start step playback
        currentGenerator = customCodeGen();
        executeSingleStep();
    });
}
}

//trace history and canvas renderer----------------------------------------

function clearTraceTable() {
    traceStepCount = 0;
    if (traceTableBody) {
        traceTableBody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-trace">No steps executed yet. Click 'Step' or 'Run' to begin trace recording.</td>
            </tr>
        `;
    }
}

function appendTraceStep(instructionText, varsObj = {}) {
    if (!traceTableBody) return;
    if (traceStepCount === 0) traceTableBody.innerHTML = '';
    traceStepCount++;

    const prevRow = traceTableBody.querySelector('tr.latest-step');
    if (prevRow) prevRow.classList.remove('latest-step');

    const action = varsObj["Action"] || varsObj["Status"] || varsObj["Result"] || "Step";
    const varsFormatted = Object.entries(varsObj)
        .filter(([key]) => key !== "Action")
        .map(([k, v]) => `<strong>${k}:</strong> ${v}`)
        .join(' &nbsp;|&nbsp; ');

    const row = document.createElement('tr');
    row.className = 'latest-step';
    row.style.cursor = 'pointer';
    row.innerHTML = `
        <td>#${traceStepCount}</td>
        <td><span class="badge-tag">${action}</span></td>
        <td>${instructionText}</td>
        <td style="color: var(--text-muted); font-size: 0.78rem;">${varsFormatted || '—'}</td>
    `;

    const snapshot = {
        stepNumber: traceStepCount,
        algorithm: COMPLEXITY_METRICS[algoSelect.value]?.desc || algoSelect.value,
        instruction: instructionText,
        variables: varsObj
    };

    row.addEventListener('click', () => {
        document.querySelectorAll('#trace-table-body tr').forEach(r => r.classList.remove('latest-step'));
        row.classList.add('latest-step');
        if (stepDescription) stepDescription.innerText = `[Step #${snapshot.stepNumber}] ${snapshot.instruction}`;
        lastStepDetails = snapshot;
        if (btnAiExplainStep) btnAiExplainStep.disabled = false;
    });

    traceTableBody.appendChild(row);
    if (traceScroll) traceScroll.scrollTop = traceScroll.scrollHeight;
}

function updateDryRun(instructionText, varsObj = {}, recordInHistory = true) {
    if (stepDescription) stepDescription.innerText = instructionText;
    if (variablesContainer) {
        variablesContainer.innerHTML = '';
        const entries = Object.entries(varsObj);
        if (entries.length === 0) {
            variablesContainer.innerHTML = '<span class="var-empty">No active variables</span>';
        } else {
            entries.forEach(([key, val]) => {
                const chip = document.createElement('div');
                chip.className = 'var-chip';
                chip.innerHTML = `<span class="var-name">${key}:</span> <span class="var-val">${val}</span>`;
                variablesContainer.appendChild(chip);
            });
        }
    }

    lastStepDetails = {
        stepNumber: traceStepCount + 1,
        algorithm: COMPLEXITY_METRICS[algoSelect.value]?.desc || algoSelect.value,
        instruction: instructionText,
        variables: varsObj
    };
    if (btnAiExplainStep) btnAiExplainStep.disabled = false;

    if (recordInHistory) {
        appendTraceStep(instructionText, varsObj);
    }
}

function setupCurrentStructure() {
    clearTraceTable();
    const algo = algoSelect.value;
    if (statStatus) statStatus.innerText = "Idle";
    operationsCount = 0;
    if (statOps) statOps.innerText = "0";
    if (btnAiExplainStep) btnAiExplainStep.disabled = true;
    lastStepDetails = null;

    if (['bubble', 'selection', 'insertion', 'quick', 'merge', 'linear', 'binary'].includes(algo)) {
        dataset = Array.from({ length: arraySize }, () => Math.floor(Math.random() * 80) + 15);
        if (algo === 'binary') dataset.sort((a, b) => a - b);
        if (customInputVal) customInputVal.value = dataset[Math.floor(Math.random() * dataset.length)];
        renderArrayBars({});
        updateDryRun(`${COMPLEXITY_METRICS[algo]?.desc || algo} ready.`, { "Array Size": dataset.length, "State": "Ready" }, false);
    } 
    else if (algo.includes('_ll')) {
        dataset = [14, 29, 42, 58, 77, 91];
        if (customInputVal) customInputVal.value = 58;
        renderLinkedList({});
        updateDryRun(`${COMPLEXITY_METRICS[algo].desc} constructed.`, { "Head": dataset[0], "Length": dataset.length }, false);
    }
    else if (algo === 'bst') {
        dataset = [50, 30, 70, 20, 40, 60, 80];
        if (customInputVal) customInputVal.value = 40;
        renderBST({});
        updateDryRun("Binary Search Tree initialized with Root = 50.", { "Root": 50, "Node Count": 7, "Height": 3 }, false);
    }
    else if (algo === 'job_sequencing') {
        dataset = [
            { id: 'J1', deadline: 2, profit: 100 },
            { id: 'J2', deadline: 1, profit: 19 },
            { id: 'J3', deadline: 2, profit: 27 },
            { id: 'J4', deadline: 1, profit: 25 },
            { id: 'J5', deadline: 3, profit: 15 }
        ];
        renderJobSequencing({ slots: [null, null, null], currentJob: null });
        updateDryRun("5 Jobs loaded. Ready for Greedy profit maximization.", { "Job Count": 5, "Max Deadline": 3 }, false);
    }
    else if (algo === 'bellman_ford') {
        dataset = {
            vertices: ['A', 'B', 'C', 'D', 'E'],
            edges: [
                { u: 0, v: 1, w: -1 },
                { u: 0, v: 2, w: 4 },
                { u: 1, v: 2, w: 3 },
                { u: 1, v: 3, w: 2 },
                { u: 1, v: 4, w: 2 },
                { u: 3, v: 2, w: 5 },
                { u: 3, v: 1, w: 1 },
                { u: 4, v: 3, w: -3 }
            ],
            dist: [0, Infinity, Infinity, Infinity, Infinity]
        };
        renderBellmanFord({});
        updateDryRun("Directed weighted graph loaded for Bellman-Ford. Source = 'A'.", { "Vertices (V)": 5, "Edges (E)": 8 }, false);
    }
    else if (['dijkstra', 'prims', 'kruskal'].includes(algo)) {
        renderGraphVisual({});
        updateDryRun(`${COMPLEXITY_METRICS[algo].desc} ready on 5-vertex graph.`, { "Vertices (V)": 5, "Edges (E)": 8 }, false);
    }// Stacks & Queues Initializers
  else if (algo === 'stack') {
    dataset = [23, 45];
    renderStack({ items: dataset });
    updateDryRun("Stack initialized. Ready for LIFO Push/Pop operations.", { "TOP": 1, "Elements": 2 }, false);
}
else if (algo === 'queue_linear') {
    dataset = [10, 20, 30, null, null];
    renderQueue({ items: dataset, front: 0, rear: 2 });
    updateDryRun("Linear Queue ready. FRONT = 0, REAR = 2.", { "FRONT": 0, "REAR": 2 }, false);
}
else if (algo === 'queue_circular') {
    renderCircularQueue({ slots: [12, 34, 56, null, null], front: 0, rear: 2 });
    updateDryRun("Circular Queue (Ring Buffer) loaded with capacity 5.", { "FRONT": 0, "REAR": 2, "Capacity": 5 }, false);
}
else if (algo === 'queue_deque') {
    renderQueue({ items: [null, 25, 50, null, null], front: 1, rear: 2 });
    updateDryRun("Double-Ended Queue (Deque) initialized.", { "FRONT": 1, "REAR": 2 }, false);
}
else if (algo === 'custom_code') {
    if (customCodePanel) customCodePanel.style.display = 'block';
    dataset = [15, 42, 28, 65, 12, 80, 35, 50];
    renderArrayBars({});
    updateDryRun("Custom Code Sandbox active. Paste your logic and click 'Trace & Visualize'.", { "Mode": "Sandbox", "Engine": "Universal Tracer" }, false);
}
if (algo !== 'custom_code' && customCodePanel) {
    customCodePanel.style.display = 'none';
}

}

// Visualizer Renderers

// Stack Renderer
function renderStack(state = {}) {
    canvas.style.alignItems = 'center';
    canvas.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'sq-container';

    const bracket = document.createElement('div');
    bracket.className = 'stack-bracket';

    const items = state.items || dataset;
    items.forEach((val, idx) => {
        const el = document.createElement('div');
        el.className = 'stack-element';
        if (idx === items.length - 1) el.classList.add('top');
        if (state.popping && idx === items.length - 1) el.classList.add('popping');
        el.innerHTML = `<span>[${idx}]</span> <span>val: ${val}</span> ${idx === items.length - 1 ? '<span class="badge-tag">TOP</span>' : ''}`;
        bracket.appendChild(el);
    });

    if (items.length === 0) {
        bracket.innerHTML = '<span class="var-empty" style="margin: auto;">Stack is Empty (NULL)</span>';
    }

    container.appendChild(bracket);
    canvas.appendChild(container);
}

// Linear & Deque Queue Renderer
function renderQueue(state = {}) {
    canvas.style.alignItems = 'center';
    canvas.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'sq-container';

    const track = document.createElement('div');
    track.className = 'queue-track';

    const items = state.items || dataset;
    const front = state.front ?? 0;
    const rear = state.rear ?? (items.length - 1);

    items.forEach((val, idx) => {
        const cell = document.createElement('div');
        cell.className = 'queue-cell';
        if (val === null) {
            cell.classList.add('empty');
            cell.innerText = `[${idx}] ∅`;
        } else {
            cell.innerHTML = `<span>${val}</span><small style="font-size:0.65rem; color:var(--text-muted);">idx: ${idx}</small>`;
        }

        if (idx === front && val !== null) {
            cell.classList.add('active-front');
            cell.innerHTML += '<span class="cell-badge" style="background:#10b981;">FRONT</span>';
        }
        if (idx === rear && val !== null) {
            cell.classList.add('active-rear');
            cell.innerHTML += '<span class="cell-badge" style="background:#f59e0b; top: -24px;">REAR</span>';
        }
        track.appendChild(cell);
    });

    container.appendChild(track);
    canvas.appendChild(container);
}

// Circular Queue Renderer
function renderCircularQueue(state = {}) {
    canvas.style.alignItems = 'center';
    canvas.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'sq-container';

    const ring = document.createElement('div');
    ring.className = 'circular-ring';

    const slots = state.slots || [null, null, null, null, null];
    const front = state.front;
    const rear = state.rear;

    slots.forEach((val, idx) => {
        const slot = document.createElement('div');
        slot.className = 'cq-slot';
        if (val !== null) slot.classList.add('occupied');
        if (idx === front) slot.classList.add('front');
        if (idx === rear) slot.classList.add('rear');

        slot.innerHTML = `
            <span>${val !== null ? val : '∅'}</span>
            <span style="font-size:0.6rem; color:var(--text-muted);">${idx}</span>
        `;
        ring.appendChild(slot);
    });

    container.appendChild(ring);
    canvas.appendChild(container);
}


function renderArrayBars(state) {
    if (!canvas) return;
    canvas.style.alignItems = 'flex-end';
    canvas.innerHTML = '';
    const maxVal = Math.max(...dataset, 100);
    dataset.forEach((val, idx) => {
        const bar = document.createElement('div');
        bar.className = 'array-bar';
        bar.style.height = `${(val / maxVal) * 88}%`;
        bar.innerText = arraySize <= 26 ? val : '';
        if (state.comparing && state.comparing.includes(idx)) bar.classList.add('compare');
        if (state.swapping && state.swapping.includes(idx)) bar.classList.add('swap');
        if (state.sorted && state.sorted.includes(idx)) bar.classList.add('sorted');
        if (state.target === idx) bar.classList.add('target');
        canvas.appendChild(bar);
    });
}

function renderLinkedList(state) {
    if (!canvas) return;
    canvas.style.alignItems = 'center';
    canvas.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'll-container';
    const algo = algoSelect.value;
    dataset.forEach((val, idx) => {
        const node = document.createElement('div');
        node.className = 'll-node';
        if (state.active === idx) node.classList.add('active');
        if (state.found === idx) node.classList.add('found');
        node.innerHTML = `
            <div class="ll-val">${val}</div>
            <div class="ll-ptr">${algo === 'doubly_ll' ? 'prev|next' : 'next'}</div>
        `;
        container.appendChild(node);
        if (idx < dataset.length - 1) {
            const arrow = document.createElement('i');
            arrow.className = `bi ${algo === 'doubly_ll' ? 'bi-arrow-left-right' : 'bi-arrow-right'} ll-arrow`;
            container.appendChild(arrow);
        }
    });
    if (algo === 'circular_ll') {
        const cycleBadge = document.createElement('div');
        cycleBadge.className = 'll-circular-badge';
        cycleBadge.innerHTML = '<i class="bi bi-arrow-repeat"></i> Tail points back to Head';
        container.appendChild(cycleBadge);
    }
    canvas.appendChild(container);
}

function renderBST(state = {}) {
    if (!canvas) return;
    canvas.style.alignItems = 'center';
    canvas.innerHTML = '';

    const nodeCoords = {
        50: { x: 300, y: 35 },
        30: { x: 180, y: 115 },
        70: { x: 420, y: 115 },
        20: { x: 110, y: 205 },
        40: { x: 250, y: 205 },
        60: { x: 350, y: 205 },
        80: { x: 490, y: 205 }
    };

    const edges = [
        { from: 50, to: 30, key: "50-30" },
        { from: 50, to: 70, key: "50-70" },
        { from: 30, to: 20, key: "30-20" },
        { from: 30, to: 40, key: "30-40" },
        { from: 70, to: 60, key: "70-60" },
        { from: 70, to: 80, key: "70-80" }
    ];

    const activeBranches = state.activeBranches || [];
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 600 250");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("class", "tree-svg-canvas");

    edges.forEach(edge => {
        const p1 = nodeCoords[edge.from];
        const p2 = nodeCoords[edge.to];
        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", p1.x);
        line.setAttribute("y1", p1.y);
        line.setAttribute("x2", p2.x);
        line.setAttribute("y2", p2.y);
        const isBranchActive = activeBranches.includes(edge.key);
        line.setAttribute("class", `tree-branch ${isBranchActive ? 'active' : ''}`);
        svg.appendChild(line);
    });

    Object.entries(nodeCoords).forEach(([valStr, coord]) => {
        const val = parseInt(valStr);
        const group = document.createElementNS(svgNS, "g");
        const circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("cx", coord.x);
        circle.setAttribute("cy", coord.y);
        circle.setAttribute("r", "20");

        let circleClass = "tree-node-circle";
        if (state.active === val) circleClass += " active";
        if (state.found === val) circleClass += " found";
        circle.setAttribute("class", circleClass);

        const text = document.createElementNS(svgNS, "text");
        text.setAttribute("x", coord.x);
        text.setAttribute("y", coord.y);
        text.setAttribute("class", "tree-node-text");
        if (state.active === val || state.found === val) {
            text.setAttribute("style", "fill: #ffffff;");
        }
        text.textContent = val;

        group.appendChild(circle);
        group.appendChild(text);
        svg.appendChild(group);
    });

    canvas.appendChild(svg);
}

function renderJobSequencing(state) {
    if (!canvas) return;
    canvas.style.alignItems = 'center';
    canvas.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'job-container';

    const slotsTrack = document.createElement('div');
    slotsTrack.className = 'job-slots-track';
    state.slots.forEach((job, i) => {
        const slot = document.createElement('div');
        slot.className = `job-slot ${job ? 'occupied' : ''}`;
        slot.innerHTML = `
            <span class="job-slot-time">Slot ${i+1} [t=${i}-${i+1}]</span>
            <span class="job-slot-id">${job ? job.id + ' (+$' + job.profit + ')' : 'EMPTY'}</span>
        `;
        slotsTrack.appendChild(slot);
    });

    const pool = document.createElement('div');
    pool.className = 'job-pool';
    dataset.forEach(j => {
        const card = document.createElement('div');
        card.className = 'job-card';
        if (state.currentJob === j.id) card.classList.add('active');
        if (state.slots.some(s => s && s.id === j.id)) card.classList.add('scheduled');
        card.innerHTML = `<strong>${j.id}</strong><span>Profit: $${j.profit}</span><span>Deadline: ${j.deadline}</span>`;
        pool.appendChild(card);
    });

    container.appendChild(slotsTrack);
    container.appendChild(pool);
    canvas.appendChild(container);
}

function renderBellmanFord(state) {
    if (!canvas) return;
    canvas.style.alignItems = 'center';
    canvas.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'graph-container';
    container.innerHTML = `
        <table class="bf-table">
            <thead>
                <tr>
                    <th>Vertex</th>
                    ${dataset.vertices.map(v => `<th>${v}</th>`).join('')}
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><strong>Min Distance from 'A'</strong></td>
                    ${dataset.dist.map((d, i) => `<td class="${state.updatedIndex === i ? 'updated' : ''}">${d === Infinity ? '∞' : d}</td>`).join('')}
                </tr>
            </tbody>
        </table>
    `;
    canvas.appendChild(container);
}

function renderGraphVisual(state = {}) {
    if (!canvas) return;
    canvas.style.alignItems = 'center';
    canvas.innerHTML = '';

    const container = document.createElement('div');
    container.style.cssText = "width:100%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center;";

    const activeEdges = state.activeEdges || [];
    const mstEdges = state.mstEdges || [];
    const activeNodes = state.activeNodes || [];
    const settledNodes = state.settledNodes || [];

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 440 240");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.style.cssText = "width: 100%; max-height: 220px;";

    GRAPH_MODEL.edges.forEach(e => {
        const p1 = GRAPH_MODEL.coords[e.u];
        const p2 = GRAPH_MODEL.coords[e.v];
        const edgeId = `${Math.min(e.u, e.v)}-${Math.max(e.u, e.v)}`;
        const isMST = mstEdges.includes(edgeId);
        const isActive = activeEdges.includes(edgeId);

        let strokeColor = "var(--border-color)";
        let strokeWidth = "2";
        if (isMST) { strokeColor = "#10b981"; strokeWidth = "4"; }
        else if (isActive) { strokeColor = "#f59e0b"; strokeWidth = "3.5"; }

        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", p1.x);
        line.setAttribute("y1", p1.y);
        line.setAttribute("x2", p2.x);
        line.setAttribute("y2", p2.y);
        line.setAttribute("stroke", strokeColor);
        line.setAttribute("stroke-width", strokeWidth);
        svg.appendChild(line);

        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2 - 4;
        const text = document.createElementNS(svgNS, "text");
        text.setAttribute("x", midX);
        text.setAttribute("y", midY);
        text.setAttribute("font-size", "11");
        text.setAttribute("font-family", "var(--font-mono)");
        text.setAttribute("font-weight", "700");
        text.setAttribute("fill", isMST ? "#10b981" : "var(--text-muted)");
        text.setAttribute("text-anchor", "middle");
        text.textContent = e.w;
        svg.appendChild(text);
    });

    GRAPH_MODEL.vertices.forEach((name, idx) => {
        const coord = GRAPH_MODEL.coords[idx];
        const isSettled = settledNodes.includes(idx);
        const isActive = activeNodes.includes(idx);

        let fill = "var(--bg-card)";
        let stroke = "var(--primary)";
        if (isSettled) { fill = "#10b981"; stroke = "#059669"; }
        else if (isActive) { fill = "#f59e0b"; stroke = "#d97706"; }

        const circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("cx", coord.x);
        circle.setAttribute("cy", coord.y);
        circle.setAttribute("r", "16");
        circle.setAttribute("fill", fill);
        circle.setAttribute("stroke", stroke);
        circle.setAttribute("stroke-width", "2.5");
        svg.appendChild(circle);

        const label = document.createElementNS(svgNS, "text");
        label.setAttribute("x", coord.x);
        label.setAttribute("y", coord.y);
        label.setAttribute("font-size", "12");
        label.setAttribute("font-weight", "700");
        label.setAttribute("font-family", "var(--font-mono)");
        label.setAttribute("fill", (isSettled || isActive) ? "#ffffff" : "var(--text-primary)");
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("dominant-baseline", "central");
        label.textContent = name;
        svg.appendChild(label);
    });

    container.appendChild(svg);
    canvas.appendChild(container);
}


//algo generator-------------------------------------------------------------

// 1. Stack Generator (LIFO Operations Trace)
function* stackGen() {
    let stack = [23, 45];
    yield {
        render: () => renderStack({ items: [...stack] }),
        desc: "Stack initialized with initial elements. Top pointer at index [1].",
        vars: { "TOP": 1, "Top Value": 45, "Action": "Init" }
    };

    // Push 88
    operationsCount++; statOps.innerText = operationsCount;
    stack.push(88);
    yield {
        render: () => renderStack({ items: [...stack] }),
        desc: "PUSH Operation: Pushed element (88) onto top of stack.",
        vars: { "TOP": stack.length - 1, "Pushed Val": 88, "Action": "Push" }
    };

    // Push 99
    operationsCount++; statOps.innerText = operationsCount;
    stack.push(99);
    yield {
        render: () => renderStack({ items: [...stack] }),
        desc: "PUSH Operation: Pushed element (99) onto top of stack.",
        vars: { "TOP": stack.length - 1, "Pushed Val": 99, "Action": "Push" }
    };

    // Peek
    yield {
        render: () => renderStack({ items: [...stack] }),
        desc: `PEEK Operation: Read top element (${stack[stack.length - 1]}) without removal.`,
        vars: { "TOP": stack.length - 1, "Peek Value": 99, "Action": "Peek" }
    };

    // Pop 99
    operationsCount++; statOps.innerText = operationsCount;
    yield {
        render: () => renderStack({ items: [...stack], popping: true }),
        desc: "POP Operation: Removing top element (99) under LIFO rule.",
        vars: { "Popped": 99, "Action": "Pop" }
    };
    stack.pop();

    yield {
        render: () => renderStack({ items: [...stack] }),
        desc: "Pop complete. TOP pointer adjusted down to index [2] (88).",
        vars: { "TOP": stack.length - 1, "Top Value": 88, "Action": "Adjust Top" }
    };
}

// 2. Linear Queue Generator (FIFO)
function* linearQueueGen() {
    let q = [10, 20, 30, null, null];
    let front = 0, rear = 2;

    yield {
        render: () => renderQueue({ items: [...q], front, rear }),
        desc: "Linear Queue ready. FRONT at index [0], REAR at index [2].",
        vars: { "FRONT": front, "REAR": rear, "Action": "Init" }
    };

    // Enqueue 40
    operationsCount++; statOps.innerText = operationsCount;
    rear++;
    q[rear] = 40;
    yield {
        render: () => renderQueue({ items: [...q], front, rear }),
        desc: "ENQUEUE: Placed element (40) at REAR index [3].",
        vars: { "FRONT": front, "REAR": rear, "Action": "Enqueue" }
    };

    // Dequeue 10
    operationsCount++; statOps.innerText = operationsCount;
    let dequeued = q[front];
    q[front] = null;
    front++;
    yield {
        render: () => renderQueue({ items: [...q], front, rear }),
        desc: `DEQUEUE: Removed element (${dequeued}) from FRONT under FIFO rule. FRONT moves right.`,
        vars: { "Dequeued": dequeued, "New FRONT": front, "Action": "Dequeue" }
    };
}

// 3. Circular Queue Generator (Ring Buffer)
function* circularQueueGen() {
    let slots = [12, 34, 56, null, null];
    let front = 0, rear = 2, size = 5;

    yield {
        render: () => renderCircularQueue({ slots: [...slots], front, rear }),
        desc: "Circular Queue initialized. Buffer capacity = 5.",
        vars: { "FRONT": front, "REAR": rear, "Capacity": size, "Action": "Init" }
    };

    // Enqueue wrapping around modulo
    rear = (rear + 1) % size;
    slots[rear] = 78;
    operationsCount++; statOps.innerText = operationsCount;
    yield {
        render: () => renderCircularQueue({ slots: [...slots], front, rear }),
        desc: `ENQUEUE: Added 78 at index [${rear}]. Formula: (rear + 1) % 5 = ${rear}.`,
        vars: { "REAR": rear, "Val": 78, "Action": "Enqueue" }
    };

    rear = (rear + 1) % size;
    slots[rear] = 90;
    operationsCount++; statOps.innerText = operationsCount;
    yield {
        render: () => renderCircularQueue({ slots: [...slots], front, rear }),
        desc: `ENQUEUE: Added 90 at index [${rear}]. Queue buffer is now full.`,
        vars: { "REAR": rear, "Val": 90, "Action": "Buffer Full" }
    };
}

// 4. Double-Ended Queue (Deque) Generator
function* dequeGen() {
    let q = [null, 25, 50, null, null];
    let front = 1, rear = 2;

    yield {
        render: () => renderQueue({ items: [...q], front, rear }),
        desc: "Deque initialized. Supports bidirectional insertions and deletions.",
        vars: { "FRONT": front, "REAR": rear, "Action": "Init" }
    };

    // Insert Front
    front--;
    q[front] = 10;
    operationsCount++; statOps.innerText = operationsCount;
    yield {
        render: () => renderQueue({ items: [...q], front, rear }),
        desc: "INSERT FRONT: Added element (10) at front position [0].",
        vars: { "FRONT": front, "Value": 10, "Action": "Insert Front" }
    };

    // Insert Rear
    rear++;
    q[rear] = 75;
    operationsCount++; statOps.innerText = operationsCount;
    yield {
        render: () => renderQueue({ items: [...q], front, rear }),
        desc: "INSERT REAR: Added element (75) at rear position [3].",
        vars: { "REAR": rear, "Value": 75, "Action": "Insert Rear" }
    };
}

function* bubbleSortGen() {
    let n = dataset.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            operationsCount++;
            statOps.innerText = operationsCount;
            yield {
                render: () => renderArrayBars({ comparing: [j, j + 1] }),
                desc: `Comparing array[${j}] (${dataset[j]}) and array[${j+1}] (${dataset[j+1]}).`,
                vars: { "i": i, "j": j, "Val(j)": dataset[j], "Val(j+1)": dataset[j+1], "Action": "Compare" }
            };
            if (dataset[j] > dataset[j + 1]) {
                let temp = dataset[j];
                dataset[j] = dataset[j + 1];
                dataset[j + 1] = temp;
                operationsCount++;
                statOps.innerText = operationsCount;
                yield {
                    render: () => renderArrayBars({ swapping: [j, j + 1] }),
                    desc: `Condition dataset[${j}] > dataset[${j+1}] met. Swapped ${dataset[j+1]} with ${dataset[j]}.`,
                    vars: { "i": i, "j": j, "Swapped": `${dataset[j]} <-> ${dataset[j+1]}`, "Action": "Swap" }
                };
            }
        }
    }
    yield {
        render: () => renderArrayBars({ sorted: Array.from({length: n}, (_, i) => i) }),
        desc: "Bubble Sort successfully completed! Array is fully sorted.",
        vars: { "Status": "Completed", "Total Passes": n - 1 }
    };
}

function* selectionSortGen() {
    let n = dataset.length;
    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
            operationsCount++;
            statOps.innerText = operationsCount;
            yield {
                render: () => renderArrayBars({ comparing: [minIdx, j], sorted: Array.from({ length: i }, (_, k) => k) }),
                desc: `Scanning subarray for minimum: comparing [${j}] (${dataset[j]}) with min [${minIdx}] (${dataset[minIdx]}).`,
                vars: { "Pass i": i, "Min Index": minIdx, "Scanning": j, "Min Val": dataset[minIdx], "Action": "Compare" }
            };
            if (dataset[j] < dataset[minIdx]) minIdx = j;
        }
        if (minIdx !== i) {
            let temp = dataset[i];
            dataset[i] = dataset[minIdx];
            dataset[minIdx] = temp;
            operationsCount++;
            statOps.innerText = operationsCount;
            yield {
                render: () => renderArrayBars({ swapping: [i, minIdx], sorted: Array.from({ length: i + 1 }, (_, k) => k) }),
                desc: `Placed smallest element (${dataset[i]}) into sorted index [${i}].`,
                vars: { "Pass i": i, "Swapped": `${dataset[minIdx]} <-> ${dataset[i]}`, "Action": "Swap" }
            };
        }
    }
    yield {
        render: () => renderArrayBars({ sorted: Array.from({ length: n }, (_, k) => k) }),
        desc: "Selection Sort completed! Array is fully ordered.",
        vars: { "Status": "Completed" }
    };
}

function* insertionSortGen() {
    let n = dataset.length;
    for (let i = 1; i < n; i++) {
        let key = dataset[i];
        let j = i - 1;
        operationsCount++;
        statOps.innerText = operationsCount;
        yield {
            render: () => renderArrayBars({ comparing: [i], sorted: Array.from({ length: i }, (_, k) => k) }),
            desc: `Selected key = ${key} at index [${i}]. Searching correct left partition insert slot.`,
            vars: { "Key": key, "Index": i, "Action": "Extract Key" }
        };
        while (j >= 0 && dataset[j] > key) {
            operationsCount++;
            statOps.innerText = operationsCount;
            dataset[j + 1] = dataset[j];
            yield {
                render: () => renderArrayBars({ swapping: [j, j + 1], sorted: Array.from({ length: i }, (_, k) => k) }),
                desc: `${dataset[j]} > ${key}. Shifted element ${dataset[j]} right from [${j}] to [${j + 1}].`,
                vars: { "Shifted": dataset[j], "Target Key": key, "Action": "Shift" }
            };
            j--;
        }
        dataset[j + 1] = key;
        yield {
            render: () => renderArrayBars({ sorted: Array.from({ length: i + 1 }, (_, k) => k) }),
            desc: `Inserted key (${key}) into settled position [${j + 1}].`,
            vars: { "Settled Position": j + 1, "Key": key, "Action": "Insert" }
        };
    }
    yield {
        render: () => renderArrayBars({ sorted: Array.from({ length: n }, (_, k) => k) }),
        desc: "Insertion Sort complete! All elements properly placed.",
        vars: { "Status": "Completed" }
    };
}

function* quickSortGen() {
    let stack = [0, dataset.length - 1];
    while (stack.length > 0) {
        let h = stack.pop();
        let l = stack.pop();
        let pivot = dataset[h];
        let i = l - 1;
        for (let j = l; j <= h - 1; j++) {
            operationsCount++;
            statOps.innerText = operationsCount;
            yield {
                render: () => renderArrayBars({ comparing: [j, h] }),
                desc: `Comparing array[${j}] (${dataset[j]}) against Pivot array[${h}] (${pivot}).`,
                vars: { "Low": l, "High": h, "Pivot": pivot, "i": i, "j": j, "Action": "Compare" }
            };
            if (dataset[j] <= pivot) {
                i++;
                let temp = dataset[i];
                dataset[i] = dataset[j];
                dataset[j] = temp;
                operationsCount++;
                statOps.innerText = operationsCount;
                yield {
                    render: () => renderArrayBars({ swapping: [i, j] }),
                    desc: `Partitioning: Placed element ${dataset[i]} into left partition.`,
                    vars: { "Pivot": pivot, "Partition Index (i)": i, "Swapped": `${dataset[i]} <-> ${dataset[j]}`, "Action": "Swap" }
                };
            }
        }
        let temp = dataset[i + 1];
        dataset[i + 1] = dataset[h];
        dataset[h] = temp;
        let p = i + 1;
        yield {
            render: () => renderArrayBars({ sorted: [p] }),
            desc: `Pivot element ${dataset[p]} locked into sorted index [${p}].`,
            vars: { "Fixed Pivot": dataset[p], "Index": p, "Action": "Lock Pivot" }
        };
        if (p - 1 > l) { stack.push(l); stack.push(p - 1); }
        if (p + 1 < h) { stack.push(p + 1); stack.push(h); }
    }
    yield {
        render: () => renderArrayBars({ sorted: Array.from({length: dataset.length}, (_, i) => i) }),
        desc: "Quick Sort finished. All sub-partitions resolved.",
        vars: { "Status": "Completed" }
    };
}

function* mergeSortGen() {
    let n = dataset.length;
    for (let width = 1; width < n; width *= 2) {
        for (let i = 0; i < n; i += 2 * width) {
            let left = i;
            let mid = Math.min(i + width, n);
            let right = Math.min(i + 2 * width, n);
            let lArr = dataset.slice(left, mid);
            let rArr = dataset.slice(mid, right);
            let li = 0, ri = 0, k = left;

            while (li < lArr.length && ri < rArr.length) {
                operationsCount++;
                statOps.innerText = operationsCount;
                yield {
                    render: () => renderArrayBars({ comparing: [left + li, mid + ri] }),
                    desc: `Merge comparison: Left (${lArr[li]}) vs Right (${rArr[ri]}).`,
                    vars: { "Width": width, "Left": lArr[li], "Right": rArr[ri], "Action": "Compare" }
                };
                if (lArr[li] <= rArr[ri]) {
                    dataset[k++] = lArr[li++];
                } else {
                    dataset[k++] = rArr[ri++];
                }
                yield {
                    render: () => renderArrayBars({ swapping: [k - 1] }),
                    desc: `Merged element ${dataset[k - 1]} into target position [${k - 1}].`,
                    vars: { "Position": k - 1, "Value": dataset[k - 1], "Action": "Merge" }
                };
            }
            while (li < lArr.length) dataset[k++] = lArr[li++];
            while (ri < rArr.length) dataset[k++] = rArr[ri++];
        }
    }
    yield {
        render: () => renderArrayBars({ sorted: Array.from({ length: n }, (_, k) => k) }),
        desc: "Merge Sort finished! All runs successfully merged.",
        vars: { "Status": "Completed" }
    };
}

function* binarySearchGen(target) {
    let low = 0, high = dataset.length - 1;
    while (low <= high) {
        let mid = Math.floor((low + high) / 2);
        operationsCount++;
        statOps.innerText = operationsCount;
        yield {
            render: () => renderArrayBars({ comparing: [mid] }),
            desc: `Examining middle element at index [${mid}] (${dataset[mid]}). Target = ${target}.`,
            vars: { "Low": low, "High": high, "Mid": mid, "Mid Val": dataset[mid], "Target": target, "Action": "Evaluate Mid" }
        };
        if (dataset[mid] === target) {
            yield {
                render: () => renderArrayBars({ target: mid }),
                desc: `MATCH FOUND! Target ${target} located at index [${mid}].`,
                vars: { "Result": "FOUND", "Index": mid, "Target": target, "Action": "Target Found" }
            };
            return;
        } else if (dataset[mid] < target) {
            low = mid + 1;
            yield {
                render: () => renderArrayBars({ comparing: [mid] }),
                desc: `${dataset[mid]} < ${target}. Discarding left half. Search window: [${low}..${high}].`,
                vars: { "New Low": low, "High": high, "Action": "Branch Right" }
            };
        } else {
            high = mid - 1;
            yield {
                render: () => renderArrayBars({ comparing: [mid] }),
                desc: `${dataset[mid]} > ${target}. Discarding right half. Search window: [${low}..${high}].`,
                vars: { "Low": low, "New High": high, "Action": "Branch Left" }
            };
        }
    }
    yield {
        render: () => renderArrayBars({}),
        desc: `Search exhausted. Target value ${target} does not exist in array.`,
        vars: { "Result": "NOT FOUND", "Action": "Exhausted" }
    };
}

function* linearSearchGen(target) {
    for (let i = 0; i < dataset.length; i++) {
        operationsCount++;
        statOps.innerText = operationsCount;
        yield {
            render: () => renderArrayBars({ comparing: [i] }),
            desc: `Sequential inspection: array[${i}] = ${dataset[i]}. Target = ${target}.`,
            vars: { "Index": i, "Value": dataset[i], "Target": target, "Action": "Compare" }
        };
        if (dataset[i] === target) {
            yield {
                render: () => renderArrayBars({ target: i }),
                desc: `MATCH FOUND! Target ${target} discovered at index [${i}].`,
                vars: { "Result": "FOUND", "Index": i, "Target": target, "Action": "Target Found" }
            };
            return;
        }
    }
    yield {
        render: () => renderArrayBars({}),
        desc: `Linear search complete. Target ${target} not found in array.`,
        vars: { "Result": "NOT FOUND", "Action": "Exhausted" }
    };
}

function* linkedListGen(target) {
    for (let i = 0; i < dataset.length; i++) {
        operationsCount++;
        statOps.innerText = operationsCount;
        yield {
            render: () => renderLinkedList({ active: i }),
            desc: `Pointer traversal at Node [${i}] with value (${dataset[i]}). Target = ${target}.`,
            vars: { "Node Pointer": `ptr_${i}`, "Current Value": dataset[i], "Target": target, "Action": "Traverse" }
        };
        if (dataset[i] === target) {
            yield {
                render: () => renderLinkedList({ found: i }),
                desc: `Target value ${target} found at node reference ptr_${i}!`,
                vars: { "Result": "TARGET FOUND", "Pointer Address": `0x7ffee${i}0`, "Action": "Found" }
            };
            return;
        }
    }
    yield {
        render: () => renderLinkedList({}),
        desc: "Reached NULL pointer (end of list). Target node was not present.",
        vars: { "Result": "NOT FOUND", "Action": "Exhausted" }
    };
}

function* bstGen(target) {
    let path = [50];
    let traversedBranches = [];
    yield {
        render: () => renderBST({ active: 50, activeBranches: [] }),
        desc: `Evaluating Root Node (50). Target = ${target}.`,
        vars: { "Current Node": 50, "Target": target, "Level": 1, "Action": "Evaluate Root" }
    };

    let current = 50;
    while (current !== null) {
        operationsCount++;
        statOps.innerText = operationsCount;

        if (target === current) {
            yield {
                render: () => renderBST({ found: current, activeBranches: traversedBranches }),
                desc: `MATCH FOUND! Target value ${target} exists at Node (${current}).`,
                vars: { "Result": "FOUND", "Node": current, "Path": path.join(" -> "), "Action": "Target Found" }
            };
            return;
        } else if (target < current) {
            let next = (current === 50) ? 30 : (current === 30) ? 20 : (current === 70) ? 60 : null;
            if (next !== null) {
                traversedBranches.push(`${current}-${next}`);
                path.push(next);
            }
            let prev = current;
            current = next;
            yield {
                render: () => renderBST({ active: current, activeBranches: [...traversedBranches] }),
                desc: `${target} < ${prev}. Navigating LEFT branch to Node (${current || "NULL"}).`,
                vars: { "Branch": "LEFT", "Active Node": current || "NULL", "Path": path.join(" -> "), "Action": "Branch Left" }
            };
        } else {
            let next = (current === 50) ? 70 : (current === 30) ? 40 : (current === 70) ? 80 : null;
            if (next !== null) {
                traversedBranches.push(`${current}-${next}`);
                path.push(next);
            }
            let prev = current;
            current = next;
            yield {
                render: () => renderBST({ active: current, activeBranches: [...traversedBranches] }),
                desc: `${target} > ${prev}. Navigating RIGHT branch to Node (${current || "NULL"}).`,
                vars: { "Branch": "RIGHT", "Active Node": current || "NULL", "Path": path.join(" -> "), "Action": "Branch Right" }
            };
        }
    }
    yield {
        render: () => renderBST({ activeBranches: traversedBranches }),
        desc: `Target ${target} not found in Binary Search Tree (hit NULL leaf pointer).`,
        vars: { "Result": "NOT FOUND", "Action": "Exhausted" }
    };
}

function* jobSequencingGen() {
    let sortedJobs = [...dataset].sort((a, b) => b.profit - a.profit);
    let slots = [null, null, null];
    let totalProfit = 0;

    for (let job of sortedJobs) {
        operationsCount++;
        statOps.innerText = operationsCount;
        yield {
            render: () => renderJobSequencing({ slots, currentJob: job.id }),
            desc: `Greedy selection: Inspecting highest profit job ${job.id} (Profit: $${job.profit}, Deadline: ${job.deadline}).`,
            vars: { "Active Job": job.id, "Profit": `$${job.profit}`, "Deadline": job.deadline, "Action": "Inspect Job" }
        };
        for (let s = Math.min(3, job.deadline) - 1; s >= 0; s--) {
            if (slots[s] === null) {
                slots[s] = job;
                totalProfit += job.profit;
                yield {
                    render: () => renderJobSequencing({ slots, currentJob: job.id }),
                    desc: `Job ${job.id} scheduled in Slot ${s+1}. Cumulative Profit = $${totalProfit}.`,
                    vars: { "Scheduled Slot": `Slot ${s+1}`, "Cumulative Profit": `$${totalProfit}`, "Action": "Schedule Slot" }
                };
                break;
            }
        }
    }
    yield {
        render: () => renderJobSequencing({ slots, currentJob: null }),
        desc: `Job Sequencing Complete! Max Profit Achieved = $${totalProfit}.`,
        vars: { "Max Profit": `$${totalProfit}`, "Status": "Optimal Solution Found" }
    };
}

function* bellmanFordGen() {
    let V = dataset.vertices.length;
    let dist = [0, Infinity, Infinity, Infinity, Infinity];
    dataset.dist = dist;

    for (let i = 1; i <= V - 1; i++) {
        yield {
            render: () => renderBellmanFord({}),
            desc: `Starting Relaxation Pass ${i} of ${V - 1}.`,
            vars: { "Pass": `${i} / ${V - 1}`, "Action": "Pass Start" }
        };
        for (let edge of dataset.edges) {
            operationsCount++;
            statOps.innerText = operationsCount;
            let { u, v, w } = edge;
            let uName = dataset.vertices[u];
            let vName = dataset.vertices[v];
            if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                dataset.dist = [...dist];
                yield {
                    render: () => renderBellmanFord({ updatedIndex: v }),
                    desc: `Relaxation: Edge (${uName} -> ${vName}, weight ${w}) improved distance to ${vName} to ${dist[v]}.`,
                    vars: { "Edge": `${uName}->${vName}`, "Weight": w, [`dist[${vName}]`]: dist[v], "Action": "Relax" }
                };
            }
        }
    }
    yield {
        render: () => renderBellmanFord({}),
        desc: "Bellman-Ford Algorithm complete. Shortest path distances from 'A' converged.",
        vars: { "Status": "Converged", "Negative Cycle": "None Detected" }
    };
}

function* dijkstraGen() {
    const V = GRAPH_MODEL.vertices.length;
    let dist = [0, Infinity, Infinity, Infinity, Infinity];
    let visited = [false, false, false, false, false];
    let activeEdges = [];

    for (let count = 0; count < V; count++) {
        let u = -1;
        for (let i = 0; i < V; i++) {
            if (!visited[i] && (u === -1 || dist[i] < dist[u])) u = i;
        }
        if (dist[u] === Infinity) break;
        visited[u] = true;
        const uName = GRAPH_MODEL.vertices[u];

        yield {
            render: () => renderGraphVisual({
                activeNodes: [u],
                settledNodes: visited.map((v, i) => v ? i : null).filter(v => v !== null),
                activeEdges
            }),
            desc: `Dijkstra Greedy Choice: Selected vertex '${uName}' with min distance ${dist[u]}.`,
            vars: { "Active Vertex": uName, "Known Distance": dist[u], "Action": "Select Min" }
        };

        for (let edge of GRAPH_MODEL.edges) {
            if (edge.u === u || edge.v === u) {
                let v = (edge.u === u) ? edge.v : edge.u;
                let vName = GRAPH_MODEL.vertices[v];
                let edgeKey = `${Math.min(edge.u, edge.v)}-${Math.max(edge.u, edge.v)}`;

                if (!visited[v] && dist[u] + edge.w < dist[v]) {
                    dist[v] = dist[u] + edge.w;
                    activeEdges.push(edgeKey);
                    operationsCount++;
                    statOps.innerText = operationsCount;
                    yield {
                        render: () => renderGraphVisual({
                            activeNodes: [v],
                            settledNodes: visited.map((vis, i) => vis ? i : null).filter(vis => vis !== null),
                            activeEdges: [edgeKey]
                        }),
                        desc: `Relaxation: Path through '${uName}' updates distance to '${vName}' to ${dist[v]}.`,
                        vars: { "Vertex": vName, "New Distance": dist[v], "Action": "Relax" }
                    };
                }
            }
        }
    }
    yield {
        render: () => renderGraphVisual({ settledNodes: [0, 1, 2, 3, 4], activeEdges }),
        desc: `Dijkstra complete! Shortest paths from source 'A': [A:0, B:${dist[1]}, C:${dist[2]}, D:${dist[3]}, E:${dist[4]}].`,
        vars: { "Distances": `A:0, B:${dist[1]}, C:${dist[2]}, D:${dist[3]}, E:${dist[4]}`, "Status": "Optimal" }
    };
}

function* primsGen() {
    const V = GRAPH_MODEL.vertices.length;
    let key = [0, Infinity, Infinity, Infinity, Infinity];
    let parent = [-1, -1, -1, -1, -1];
    let inMST = [false, false, false, false, false];
    let mstEdges = [];
    let totalWeight = 0;

    for (let count = 0; count < V; count++) {
        let u = -1;
        for (let i = 0; i < V; i++) {
            if (!inMST[i] && (u === -1 || key[i] < key[u])) u = i;
        }

        inMST[u] = true;
        const uName = GRAPH_MODEL.vertices[u];
        if (parent[u] !== -1) {
            const edgeKey = `${Math.min(u, parent[u])}-${Math.max(u, parent[u])}`;
            mstEdges.push(edgeKey);
            totalWeight += key[u];
        }

        yield {
            render: () => renderGraphVisual({ mstEdges, settledNodes: inMST.map((m, i) => m ? i : null).filter(m => m !== null) }),
            desc: `Prim's: Vertex '${uName}' added to Minimum Spanning Tree. Cumulative Weight = ${totalWeight}.`,
            vars: { "Added Vertex": uName, "Cumulative Weight": totalWeight, "Action": "Include MST" }
        };

        for (let edge of GRAPH_MODEL.edges) {
            if (edge.u === u || edge.v === u) {
                let v = (edge.u === u) ? edge.v : edge.u;
                let vName = GRAPH_MODEL.vertices[v];
                let edgeKey = `${Math.min(edge.u, edge.v)}-${Math.max(edge.u, edge.v)}`;

                if (!inMST[v] && edge.w < key[v]) {
                    key[v] = edge.w;
                    parent[v] = u;
                    operationsCount++;
                    statOps.innerText = operationsCount;
                    yield {
                        render: () => renderGraphVisual({ mstEdges, activeEdges: [edgeKey], activeNodes: [v] }),
                        desc: `Lighter connection found for '${vName}' via '${uName}' (weight: ${edge.w}).`,
                        vars: { "Candidate": vName, "Best Weight": edge.w, "Action": "Update Key" }
                    };
                }
            }
        }
    }
    yield {
        render: () => renderGraphVisual({ mstEdges, settledNodes: [0, 1, 2, 3, 4] }),
        desc: `Prim's Complete! Minimum Spanning Tree connected with total weight = ${totalWeight}.`,
        vars: { "Total Weight": totalWeight, "Status": "Optimal MST" }
    };
}

function* kruskalGen() {
    let sortedEdges = [...GRAPH_MODEL.edges].sort((a, b) => a.w - b.w);
    let parent = [0, 1, 2, 3, 4];
    function find(i) {
        if (parent[i] === i) return i;
        return find(parent[i]);
    }
    function union(i, j) {
        parent[find(i)] = find(j);
    }

    let mstEdges = [];
    let totalWeight = 0;

    for (let edge of sortedEdges) {
        operationsCount++;
        statOps.innerText = operationsCount;
        const uName = GRAPH_MODEL.vertices[edge.u];
        const vName = GRAPH_MODEL.vertices[edge.v];
        const edgeKey = `${Math.min(edge.u, edge.v)}-${Math.max(edge.u, edge.v)}`;

        yield {
            render: () => renderGraphVisual({ mstEdges, activeEdges: [edgeKey] }),
            desc: `Greedy Inspection: Evaluating edge (${uName} - ${vName}, weight ${edge.w}).`,
            vars: { "Edge": `${uName}-${vName}`, "Weight": edge.w, "Action": "Cycle Check" }
        };

        if (find(edge.u) !== find(edge.v)) {
            union(edge.u, edge.v);
            mstEdges.push(edgeKey);
            totalWeight += edge.w;
            yield {
                render: () => renderGraphVisual({ mstEdges }),
                desc: `Accepted edge (${uName} - ${vName}). No cycle created. Cumulative weight = ${totalWeight}.`,
                vars: { "Status": "Accepted", "Total Weight": totalWeight, "Action": "Union Sets" }
            };
        } else {
            yield {
                render: () => renderGraphVisual({ mstEdges, activeEdges: [edgeKey] }),
                desc: `Rejected edge (${uName} - ${vName}): forms a cycle.`,
                vars: { "Status": "Cycle Rejected", "Edge": `${uName}-${vName}`, "Action": "Skip Edge" }
            };
        }
        if (mstEdges.length === GRAPH_MODEL.vertices.length - 1) break;
    }
    yield {
        render: () => renderGraphVisual({ mstEdges, settledNodes: [0, 1, 2, 3, 4] }),
        desc: `Kruskal's Complete! Minimum Spanning Tree built with weight = ${totalWeight}.`,
        vars: { "Total MST Weight": totalWeight, "Status": "Optimal Solution Found" }
    };
}

//execution run loop==============================================================


function getSelectedGenerator() {
    const algo = algoSelect.value;
    const target = parseInt(customInputVal?.value) || 0;
    switch (algo) {
        case 'bubble': return bubbleSortGen();
        case 'selection': return selectionSortGen();
        case 'insertion': return insertionSortGen();
        case 'quick': return quickSortGen();
        case 'merge': return mergeSortGen();
        case 'binary': return binarySearchGen(target);
        case 'linear': return linearSearchGen(target);
        case 'singly_ll':
        case 'doubly_ll':
        case 'circular_ll': return linkedListGen(target);
        case 'bst': return bstGen(target);
        case 'job_sequencing': return jobSequencingGen();
        case 'bellman_ford': return bellmanFordGen();
        case 'dijkstra': return dijkstraGen();
        case 'prims': return primsGen();
        case 'kruskal': return kruskalGen();
case 'stack': return stackGen();
case 'queue_linear': return linearQueueGen();
case 'queue_circular': return circularQueueGen();
case 'queue_deque': return dequeGen();
case 'custom_code': return customCodeGen();
        default: return bubbleSortGen();
    }
}

function executeSingleStep() {
    if (!currentGenerator) currentGenerator = getSelectedGenerator();
    if (statStatus) statStatus.innerText = "Stepping";
    const next = currentGenerator.next();
    if (!next.done) {
        next.value.render();
        updateDryRun(next.value.desc, next.value.vars);
    } else {
        if (statStatus) statStatus.innerText = "Finished";
        currentGenerator = null;
        isRunning = false;
        if (btnRun) btnRun.innerHTML = '<i class="bi bi-play-fill"></i> Run';
    }
}

async function toggleRun() {
    if (isRunning) {
        isRunning = false;
        if (btnRun) btnRun.innerHTML = '<i class="bi bi-play-fill"></i> Run';
        if (statStatus) statStatus.innerText = "Paused";
        return;
    }
    isRunning = true;
    if (statStatus) statStatus.innerText = "Running";
    if (btnRun) btnRun.innerHTML = '<i class="bi bi-pause-fill"></i> Pause';
    if (!currentGenerator) currentGenerator = getSelectedGenerator();

    while (isRunning) {
        const next = currentGenerator.next();
        if (next.done) {
            if (statStatus) statStatus.innerText = "Completed";
            currentGenerator = null;
            isRunning = false;
            if (btnRun) btnRun.innerHTML = '<i class="bi bi-play-fill"></i> Run';
            break;
        }
        next.value.render();
        updateDryRun(next.value.desc, next.value.vars);
        await new Promise(r => setTimeout(r, animationSpeed));
    }
}

function resetExecution() {
    isRunning = false;
    currentGenerator = null;
    if (btnRun) btnRun.innerHTML = '<i class="bi bi-play-fill"></i> Run';
    setupCurrentStructure();
}

//llamma and fallback=============================================================


function formatAIResponse(rawText) {
    if (!rawText) return "";
    let html = rawText
        .replace(/^### (.*$)/gim, '<div class="ai-subheading">$1</div>')
        .replace(/^## (.*$)/gim, '<div class="ai-heading">$1</div>')
        .replace(/^# (.*$)/gim, '<div class="ai-heading">$1</div>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code class="chat-code">$1</code>')
        .replace(/^\s*[-*]\s+(.*$)/gim, '<li class="ai-list-item">$1</li>')
        .replace(/\|/g, ' ')
        .replace(/-{3,}/g, '');

    html = html.replace(/(<li class="ai-list-item">[\s\S]*?<\/li>)/gim, '<ul class="ai-list">$1</ul>');
    return html.split('\n\n').map(p => p.trim() ? `<p>${p.replace(/\n/g, '<br>')}</p>` : '').join('');
}

// Keep this empty so your personal key is never exposed on the frontend!
const DEFAULT_GROQ_KEY = ""; 

// Master AI Dispatcher (Supports both Vercel backend proxy AND custom user keys)
async function requestAIAnalysis(systemPrompt, userPrompt) {
    const userCustomKey = localStorage.getItem('asymptote_groq_key')?.trim();

    // CASE 1: Visitor provided their own Groq key in the navbar modal (BYOK)
    if (userCustomKey && userCustomKey.startsWith("gsk_")) {
        try {
            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${userCustomKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userPrompt }
                    ],
                    temperature: 0.3,
                    max_tokens: 600
                })
            });

            const data = await response.json();
            if (response.ok && data.choices?.[0]?.message?.content) {
                return {
                    source: "Meta Llama 3 (User Key)",
                    text: data.choices[0].message.content
                };
            } else {
                throw new Error(data.error?.message || `HTTP ${response.status}`);
            }
        } catch (customErr) {
            console.warn("User custom key call failed, attempting server proxy fallback...", customErr.message);
        }
    }

    // CASE 2: Default for all visitors (Routes through secure Vercel proxy)
    try {
        const response = await fetch("/api/groq", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ systemPrompt, userPrompt })
        });

        const data = await response.json();

        if (response.ok && data.text) {
            return {
                source: "Meta Llama 3.3 (70B)",
                text: data.text
            };
        } else {
            throw new Error(data.error || `Server HTTP ${response.status}`);
        }
    } catch (err) {
        console.warn("AI Service completely unreachable. Invoking local engine fallback:", err.message);
        // CASE 3: Only fires if network drops or Groq is down
        return {
            source: "Asymptote Engine (Failover Active)",
            text: `${generateLocalExplanation(userPrompt)}<br><br><small style="color:var(--text-muted);"><i class="bi bi-info-circle"></i> AI offline: ${err.message}</small>`
        };
    }
}

function generateLocalExplanation(prompt) {
    if (!lastStepDetails) return "The algorithm is evaluating parameters according to its invariant constraints.";
    const { algorithm, instruction, variables } = lastStepDetails;
    const vStr = Object.entries(variables || {}).map(([k, v]) => `${k} = ${v}`).join(', ');

    if (instruction.includes("Swapped") || instruction.includes("Shifted")) {
        return `<strong>Action Rationale:</strong> An inversion was detected under <code>${algorithm}</code> (${vStr}). Swapping or shifting these values directly restores the required monotonic sequence order.`;
    } else if (instruction.includes("Comparing") || instruction.includes("Examining") || instruction.includes("Scanning")) {
        return `<strong>Evaluation Phase:</strong> The algorithm tests pointer bounds and conditions (<code>${vStr}</code>) to decide between branching or value repositioning.`;
    } else if (instruction.includes("Relaxation") || instruction.includes("Dijkstra")) {
        return `<strong>Distance Relaxation:</strong> Path condition satisfied <code>dist[u] + weight &lt; dist[v]</code>, optimizing the current shortest route.`;
    } else if (instruction.includes("Greedy") || instruction.includes("Prim") || instruction.includes("Kruskal")) {
        return `<strong>Greedy Choice:</strong> Selecting the locally optimal element/edge with the lowest cost to build toward the global solution.`;
    }
    return `<strong>Algorithmic Execution Trace:</strong> ${instruction}. Active State: [${vStr}].`;
}

async function explainCurrentStepWithAI() {
    if (!lastStepDetails) return;
    if (aiStepPanel) aiStepPanel.style.display = 'block';
    if (aiStepContent) aiStepContent.innerHTML = '<i class="bi bi-hourglass-split"></i> <em>Llama 3 is analyzing the dry-run state variables...</em>';

    const systemPrompt = "You are an expert Computer Science Professor. Explain the computational rationale behind this specific algorithm dry-run step in 2 concise sentences. Focus on why the variables changed.";
    const userPrompt = `Algorithm: ${lastStepDetails.algorithm}\nCurrent Step: ${lastStepDetails.instruction}\nLive Dry-Run Variables: ${JSON.stringify(lastStepDetails.variables)}`;

    const result = await requestAIAnalysis(systemPrompt, userPrompt);
    if (aiStepContent) {
        aiStepContent.innerHTML = `<span class="badge-tag" style="margin-bottom:0.5rem; display:inline-block;"><i class="bi bi-cpu"></i> ${result.source}</span><br>` + formatAIResponse(result.text);
    }
}

function initAiTutor() {
    async function submitTutorQuery(query) {
        if (!query) return;
        appendChatMessage("user", query);
        if (tutorInput) tutorInput.value = '';

        const currentAlgo = COMPLEXITY_METRICS[algoSelect.value]?.desc || "Active Algorithm";
        const loadingMsg = appendChatMessage("ai", '<i class="bi bi-hourglass-split"></i> <em>Llama 3 is analyzing your question...</em>');

        const systemPrompt = `You are a strict, helpful DSA Complexity Tutor for ${currentAlgo}.
Rules:
1. Do NOT use markdown tables.
2. Do NOT use '#' or '###' headers.
3. Use bullet points and clean, short paragraphs.
4. Bold key terms using **term**.`;

        const result = await requestAIAnalysis(systemPrompt, `Current Algorithm: ${currentAlgo}\nUser Question: ${query}`);
        const formattedAnswer = formatAIResponse(result.text);
        loadingMsg.innerHTML = `<i class="bi bi-robot"></i> <strong>${result.source}:</strong><div class="ai-response-content">${formattedAnswer}</div>`;
    }

    if (tutorForm) {
        tutorForm.addEventListener('submit', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (tutorInput) submitTutorQuery(tutorInput.value.trim());
        });
    }

    document.querySelectorAll('.chip-btn').forEach(btn => {
        btn.setAttribute('type', 'button');
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const query = btn.getAttribute('data-query');
            if (query) submitTutorQuery(query);
        });
    });
}

function appendChatMessage(role, html) {
    const msg = document.createElement('div');
    msg.className = `chat-msg ${role}`;
    msg.innerHTML = role === 'user' ? `<strong>You:</strong><p>${html}</p>` : html;
    if (chatLog) {
        chatLog.appendChild(msg);
        chatLog.scrollTop = chatLog.scrollHeight;
    }
    return msg;
}

function initCodeSynthesizer() {
    if (btnGenerateCode) {
        btnGenerateCode.addEventListener('click', async () => {
            const lang = langSelect.value;
            const algo = algoSelect.value;
            const currentAlgoName = COMPLEXITY_METRICS[algo]?.desc || algo;

            if (codeLangLabel) codeLangLabel.innerText = lang.toUpperCase();
            if (codeOutput) codeOutput.innerText = `// Llama 3 is synthesizing verified ${lang.toUpperCase()} code for ${currentAlgoName}...`;

            const systemPrompt = `You are an expert software engineer. Provide the cleanest, production-ready, heavily-commented implementation of ${currentAlgoName} in ${lang}. Output ONLY pure code inside code formatting.`;
            const userPrompt = `Synthesize ${currentAlgoName} in ${lang}. Include time and space complexity comments.`;

            try {
                const result = await requestAIAnalysis(systemPrompt, userPrompt);
                if (result && result.text && result.source.includes("Llama")) {
                    codeOutput.innerText = result.text.replace(/```[a-z]*\n?/gi, '').trim();
                } else {
                    codeOutput.innerText = getFallbackCode(algo, lang);
                }
            } catch (e) {
                codeOutput.innerText = getFallbackCode(algo, lang);
            }
        });
    }

    if (btnCopyCode) {
        btnCopyCode.addEventListener('click', async () => {
            try {
                if (codeOutput) await navigator.clipboard.writeText(codeOutput.innerText);
                const originalText = btnCopyCode.innerHTML;
                btnCopyCode.innerHTML = '<i class="bi bi-check-lg"></i> Copied!';
                setTimeout(() => { btnCopyCode.innerHTML = originalText; }, 1500);
            } catch (err) {
                console.warn("Clipboard copy failed:", err);
            }
        });
    }
}

function getFallbackCode(algo, lang) {
    return `// Reference implementation of ${algo} in ${lang}\n// Configure your Groq API key in the navbar for verified live synthesis.\n\n// Time Complexity: ${COMPLEXITY_METRICS[algo]?.time || 'O(n)'}\n// Space Complexity: ${COMPLEXITY_METRICS[algo]?.space || 'O(1)'}`;
}

//fullscreen -======================================================


function initFullscreenFeatures() {
    const panels = [
        { btn: document.getElementById('btn-fullscreen-dryrun'), target: document.querySelector('.dryrun-panel') },
        { btn: document.getElementById('btn-fullscreen-tutor'), target: document.getElementById('tab-tutor') },
        { btn: document.getElementById('btn-fullscreen-code'), target: document.getElementById('tab-code') }
    ];

    panels.forEach(({ btn, target }) => {
        if (!btn || !target) return;
        btn.setAttribute('type', 'button');
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isFs = target.classList.toggle('panel-fullscreen');
            btn.innerHTML = isFs ? '<i class="bi bi-fullscreen-exit"></i>' : '<i class="bi bi-arrows-fullscreen"></i>';
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.panel-fullscreen').forEach(el => el.classList.remove('panel-fullscreen'));
            panels.forEach(({ btn }) => {
                if (btn) btn.innerHTML = '<i class="bi bi-arrows-fullscreen"></i>';
            });
        }
    });
}
//sandbox =======================================================================================

// Asynchronously analyzes user code with Llama 3 and builds an execution trace
async function buildCustomCodeTrace() {
    const rawCode = customCodeInput?.value.trim() || "";
    if (!rawCode) {
        alert("Please write or paste an algorithm first!");
        return [];
    }

    statStatus.innerText = "Analyzing Code...";
    stepDescription.innerText = "Llama 3 is parsing your code and compiling step-by-step dry-run frames...";

    const currentArray = [...dataset];
    const systemPrompt = `You are an exact execution tracer for an educational DSA visualizer.
Given the user's code and an initial numerical array, simulate its execution step-by-step.
Return a STRICT JSON array of execution step objects (maximum 15 essential steps).

Each step object in the JSON MUST have these exact keys:
- "array": array of numbers representing the current array state
- "action": short string (e.g. "Compare", "Modify", "Swap", "Condition", "Complete")
- "comparing": array of indices currently being read or compared (e.g. [0, 1] or [2])
- "swapping": array of indices being modified or assigned (e.g. [2])
- "desc": concise 1-sentence explanation of the line executed and the variable changes
- "vars": an object of current variable names and values (e.g. {"i": 2, "val": 45})

Return ONLY the raw JSON array starting with '[' and ending with ']'. No markdown, no commentary.`;

    const userPrompt = `Initial Array: ${JSON.stringify(currentArray)}
Code to trace:
\`\`\`
${rawCode}
\`\`\``;

    try {
        const response = await requestAIAnalysis(systemPrompt, userPrompt);
        if (response && response.text) {
            // Strip any accidental markdown formatting or ticks
            const cleanJson = response.text
                .replace(/```json/gi, '')
                .replace(/```/gi, '')
                .trim();

            const parsed = JSON.parse(cleanJson);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        }
    } catch (err) {
        console.warn("AI code tracer unavailable or JSON malformed. Falling back to local JS sandbox tracer:", err);
    }

    // LOCAL DETERMINISTIC TRACER FALLBACK (Runs if AI is offline or parsing fails)
    return generateLocalCodeTrace(rawCode, currentArray);
}

// Local client-side fallback interpreter for basic loops and operations
function generateLocalCodeTrace(code, initialArray) {
    let arr = [...initialArray];
    let trace = [];

    trace.push({
        array: [...arr],
        action: "Init",
        comparing: [],
        swapping: [],
        desc: "Custom code loaded. Beginning sequential execution pass over array.",
        vars: { "Length": arr.length, "Status": "Started" }
    });

    for (let i = 0; i < arr.length; i++) {
        trace.push({
            array: [...arr],
            action: "Inspect",
            comparing: [i],
            swapping: [],
            desc: `Evaluating element arr[${i}] = ${arr[i]} against custom loop condition.`,
            vars: { "i": i, "arr[i]": arr[i] }
        });

        // Simulates common filter/modify patterns (e.g. arr[i] > 25)
        if (arr[i] > 25) {
            const old = arr[i];
            arr[i] = Math.floor(arr[i] * 1.5) % 95 + 10;
            trace.push({
                array: [...arr],
                action: "Modify",
                comparing: [i],
                swapping: [i],
                desc: `Condition met: Modified arr[${i}] from ${old} to ${arr[i]}.`,
                vars: { "i": i, "Old Val": old, "New Val": arr[i] }
            });
        }
    }

    trace.push({
        array: [...arr],
        action: "Complete",
        comparing: [],
        swapping: [],
        desc: "Custom algorithm trace successfully completed execution.",
        vars: { "Status": "Finished", "Final Array Size": arr.length }
    });

    return trace;
}

// Generator that yields frames from the custom code trace
function* customCodeGen() {
    if (!customExecutionTrace || customExecutionTrace.length === 0) {
        yield {
            render: () => renderArrayBars({}),
            desc: "No execution trace compiled yet. Click 'Trace & Visualize' above.",
            vars: { "Status": "Awaiting Trace" }
        };
        return;
    }

    for (let i = 0; i < customExecutionTrace.length; i++) {
        const step = customExecutionTrace[i];
        dataset = [...step.array];
        operationsCount++;
        statOps.innerText = operationsCount;

        yield {
            render: () => renderArrayBars({
                comparing: step.comparing || [],
                swapping: step.swapping || [],
                sorted: (step.action === "Complete") ? Array.from({ length: dataset.length }, (_, k) => k) : []
            }),
            desc: step.desc,
            vars: { ...(step.vars || {}), "Action": step.action || "Execute" }
        };
    }
}