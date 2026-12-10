
import * as THREE from "three";

// Change this URL when deploying the backend.
const API_URL = "https://neon-ai-oeso.onrender.com";

const messagesContainer = document.getElementById("messages");
const chatArea = document.getElementById("chatArea");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");
const welcomeScreen = document.getElementById("welcomeScreen");

const inputTokens = document.getElementById("inputTokens");
const outputTokens = document.getElementById("outputTokens");
const totalTokens = document.getElementById("totalTokens");

let isSending = false;

marked.setOptions({
    gfm: true,
    breaks: true
});


// ==========================================
// 1. THREE.JS 3D ORB
// ==========================================

const orbContainer = document.getElementById("orb-container");

if (orbContainer) {

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45,
        1,
        0.1,
        100
    );

    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.setSize(
        orbContainer.clientWidth,
        orbContainer.clientHeight
    );

    orbContainer.appendChild(renderer.domElement);

    // Main wireframe orb
    const orbGeometry = new THREE.IcosahedronGeometry(1.25, 3);

    const orbMaterial = new THREE.MeshStandardMaterial({
        color: 0x9470ff,
        wireframe: true,
        transparent: true,
        opacity: 0.75
    });

    const orb = new THREE.Mesh(
        orbGeometry,
        orbMaterial
    );

    scene.add(orb);

    // Inner core
    const coreGeometry = new THREE.SphereGeometry(
        0.82,
        40,
        40
    );

    const coreMaterial = new THREE.MeshBasicMaterial({
        color: 0x19285a,
        transparent: true,
        opacity: 0.65
    });

    const core = new THREE.Mesh(
        coreGeometry,
        coreMaterial
    );

    scene.add(core);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.3));

    const purpleLight = new THREE.PointLight(
        0x9b78ff,
        25
    );

    purpleLight.position.set(2, 2, 3);
    scene.add(purpleLight);

    const blueLight = new THREE.PointLight(
        0x38bdf8,
        18
    );

    blueLight.position.set(-2, -2, 2);
    scene.add(blueLight);

    // Particles
    const particleGeometry = new THREE.BufferGeometry();

    const particleCount = 600;
    const positions = [];

    for (let i = 0; i < particleCount; i++) {

        positions.push(
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 5
        );
    }

    particleGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
        color: 0x8b78ff,
        size: 0.018,
        transparent: true,
        opacity: 0.7
    });

    const particles = new THREE.Points(
        particleGeometry,
        particleMaterial
    );

    scene.add(particles);

    // Animation
    function animate() {

        requestAnimationFrame(animate);

        orb.rotation.x += 0.0015;
        orb.rotation.y += 0.0025;

        core.rotation.y -= 0.001;

        particles.rotation.y += 0.0003;

        const pulse = 1 + Math.sin(Date.now() * 0.001) * 0.025;

        core.scale.set(pulse, pulse, pulse);

        renderer.render(scene, camera);
    }

    animate();

    // Resize
    window.addEventListener("resize", () => {

        const width = orbContainer.clientWidth;
        const height = orbContainer.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    });
}


// ==========================================
// 2. TOKEN DASHBOARD
// ==========================================

function formatTokens(value) {

    return Number(value || 0).toLocaleString("en-IN");
}


async function updateTokenUsage() {

    try {

        const response = await fetch(`${API_URL}/usage`);

        if (!response.ok) {
            throw new Error("Unable to retrieve token usage.");
        }

        const usage = await response.json();

        inputTokens.textContent = formatTokens(
            usage.input_tokens
        );

        outputTokens.textContent = formatTokens(
            usage.output_tokens
        );

        totalTokens.textContent = formatTokens(
            usage.total_tokens
        );

        return usage;

    } catch (error) {

        console.error("TOKEN ERROR:", error);
        return null;
    }
}


// ==========================================
// 3. MESSAGE RENDERING
// ==========================================

function addMessage(role, content) {

    const message = document.createElement("div");

    message.className = `message ${role}-message`;

    const avatar = document.createElement("div");

    avatar.className = `avatar ${
        role === "user" ? "user-avatar" : "bot-avatar"
    }`;

    avatar.textContent = role === "user" ? "U" : "N";

    const contentBox = document.createElement("div");

    contentBox.className = "message-content";

    if (role === "user") {

        // Never interpret user messages as HTML.
        contentBox.textContent = content;

    } else {

        // Convert Markdown to HTML and sanitize it.
        const rawHTML = marked.parse(content);

        contentBox.innerHTML = DOMPurify.sanitize(rawHTML);
    }

    message.appendChild(avatar);
    message.appendChild(contentBox);

    messagesContainer.appendChild(message);

    scrollToBottom();

    return contentBox;
}


function addLatestUsage(usage) {

    if (!usage) return;

    const usageElement = document.createElement("div");

    usageElement.className = "latest-usage";

    usageElement.textContent =
        `This response: ${formatTokens(usage.last_input_tokens)} input · ` +
        `${formatTokens(usage.last_output_tokens)} output · ` +
        `${formatTokens(usage.last_total_tokens)} total tokens`;

    messagesContainer.appendChild(usageElement);

    scrollToBottom();
}


function scrollToBottom() {

    chatArea.scrollTop = chatArea.scrollHeight;
}


// ==========================================
// 4. THINKING INDICATOR
// ==========================================

function showTyping() {

    const typing = document.createElement("div");

    typing.className = "message bot-message";
    typing.id = "typingIndicator";

    typing.innerHTML = `
        <div class="avatar bot-avatar">N</div>

        <div class="typing">
            Neon is thinking

            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;

    messagesContainer.appendChild(typing);

    scrollToBottom();
}


function removeTyping() {

    const typing = document.getElementById("typingIndicator");

    if (typing) {
        typing.remove();
    }
}


// ==========================================
// 5. SEND MESSAGE
// ==========================================

async function sendMessage(customMessage = null) {

    if (isSending) return;

    const message = (
        customMessage !== null
            ? customMessage
            : messageInput.value
    ).trim();

    if (!message) return;

    isSending = true;
    sendBtn.disabled = true;

    welcomeScreen.style.display = "none";

    addMessage("user", message);

    messageInput.value = "";
    messageInput.style.height = "auto";

    showTyping();

    try {

        const response = await fetch(`${API_URL}/chat`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })
        });

        if (!response.ok) {

            let errorMessage = `Server error: ${response.status}`;

            try {

                const errorData = await response.json();

                errorMessage = errorData.detail || errorMessage;

            } catch {
                // Use default error message.
            }

            throw new Error(errorMessage);
        }

        const responseText = await response.text();

        if (!responseText.trim()) {
            throw new Error("Neon returned an empty response.");
        }

        removeTyping();

        addMessage("bot", responseText);

        // Refresh cumulative token usage.
        const usage = await updateTokenUsage();

        // Show latest request token usage below the response.
        addLatestUsage(usage);

    } catch (error) {

        removeTyping();

        console.error("NEON ERROR:", error);

        addMessage(
            "bot",
            `**Unable to generate a response.**\n\n${error.message}`
        );

    } finally {

        isSending = false;
        sendBtn.disabled = false;

        messageInput.focus();
    }
}


// ==========================================
// 6. NEW CHAT
// ==========================================

async function resetChat() {

    if (isSending) return;

    try {

        const response = await fetch(`${API_URL}/reset`, {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Unable to reset conversation.");
        }

        messagesContainer.innerHTML = "";

        welcomeScreen.style.display = "flex";

        await updateTokenUsage();

        messageInput.value = "";
        messageInput.focus();

    } catch (error) {

        console.error("RESET ERROR:", error);

        alert(error.message);
    }
}


// ==========================================
// 7. EVENT LISTENERS
// ==========================================

sendBtn.addEventListener("click", () => {
    sendMessage();
});


messageInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();
    }
});


messageInput.addEventListener("input", () => {

    messageInput.style.height = "auto";

    messageInput.style.height =
        `${Math.min(messageInput.scrollHeight, 150)}px`;
});


newChatBtn.addEventListener("click", resetChat);


document.querySelectorAll(".suggestion").forEach((button) => {

    button.addEventListener("click", () => {

        sendMessage(button.dataset.prompt);
    });
});


// ==========================================
// 8. INITIALIZE
// ==========================================

updateTokenUsage();
