
const claw = document.getElementById("claw");
const cable = document.getElementById("cable");
const gifts = document.getElementById("gifts");
const message = document.getElementById("message");
const prize = document.getElementById("prize");
const flower = document.getElementById("flower");
const collectedGift = document.getElementById("collectedGift");

const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const dropBtn = document.getElementById("dropBtn");
const resetBtn = document.getElementById("resetBtn");

let position = 50;
let busy = false;
let finished = false;

const colors = [
    "#ef476f",
    "#118ab2",
    "#06d6a0",
    "#9b5de5",
    "#f78c35",
    "#ff70a6"
];

// Animation delay
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Create gift boxes
function createGifts() {

    gifts.innerHTML = "";

    for (let row = 0; row < 2; row++) {

        for (let i = 0; i < 6; i++) {

            const gift = document.createElement("div");

            gift.className = "gift";

            gift.style.left = (9 + i * 16) + "%";

            gift.style.transform = "translateX(-50%)";

            gift.style.bottom = (8 + row * 40) + "px";

            gift.style.setProperty(
                "--gift-color",
                colors[Math.floor(Math.random() * colors.length)]
            );

            gift.innerHTML = '<div class="bow"></div>';

            gifts.appendChild(gift);
        }
    }
}

// Move the claw left or right
function moveClaw(direction) {

    if (busy || finished) return;

    position += direction * 8;

    position = Math.max(9, Math.min(89, position));

    claw.style.left = position + "%";
}

// Random prize generator
function generatePrize() {

    const chance = Math.random();

    // 1% chance of winning $100
    if (chance < 0.01) {
        return 100;
    }

    // 30% chance of receiving a Blue Hydrangea
    if (chance < 0.31) {
        return "hydrangea";
    }

    // 69% chance of winning $20-$50
    return Math.floor(Math.random() * 31) + 20;
}

// Enable or disable controls
function disableControls(disabled) {

    leftBtn.disabled = disabled;
    rightBtn.disabled = disabled;
    dropBtn.disabled = disabled;
}

// Drop the claw
async function dropClaw() {

    if (busy || finished) return;

    busy = true;

    disableControls(true);

    message.textContent = "Lowering the claw...";

    // Find the nearest gift box
    const availableGifts = [...gifts.children];

    availableGifts.sort((a, b) =>

        Math.abs(parseFloat(a.style.left) - position) -
        Math.abs(parseFloat(b.style.left) - position) ||

        parseFloat(b.style.bottom) -
        parseFloat(a.style.bottom)

    );

    const selectedGift = availableGifts[0];

    // Align the claw with the gift
    position = parseFloat(selectedGift.style.left);

    claw.style.left = position + "%";

    await wait(300);

    // Lower the claw
    const giftTop = selectedGift.offsetTop;

    cable.style.height =
        Math.max(35, giftTop - 47) + "px";

    await wait(850);

    // 10% chance of failing to grab a gift
    if (Math.random() >= 0.90) {

        message.textContent = "Oops! You missed! Try again.";

        cable.style.height = "35px";

        await wait(850);

        busy = false;

        disableControls(false);

        return;
    }

    // Successfully grab a gift
    claw.classList.add("grabbing");

    message.textContent = "Gift grabbed!";

    const heldGift = selectedGift.cloneNode(true);

    heldGift.classList.add("held-gift");

    heldGift.style.left = "6px";
    heldGift.style.bottom = "auto";
    heldGift.style.transform = "none";

    selectedGift.remove();

    claw.appendChild(heldGift);

    await wait(250);

    // Raise the claw
    cable.style.height = "35px";

    await wait(850);

    // Move to the collection area
    position = 9;

    claw.style.left = position + "%";

    await wait(350);

    // Release the gift
    heldGift.remove();

    claw.classList.remove("grabbing");

    collectedGift.textContent = "🎁";

    message.textContent = "Opening your gift...";

    await wait(800);

    // Generate and reveal the prize
    const amount = generatePrize();

    if (amount === "hydrangea") {

        // Display the flower picture
        prize.textContent = "Blue Hydrangea";

        prize.classList.add("flower-prize");

        flower.hidden = false;

        message.textContent = "You received a Blue Hydrangea!";

    } else if (amount === 100) {

        // Display the jackpot
        prize.textContent = "$100";

        prize.classList.add("jackpot");

        message.textContent = "🎉 JACKPOT! You won $100! 🎉";

    } else {

        // Display the regular cash prize
        prize.textContent = "$" + amount;

        message.textContent =
            "Congratulations! You won $" + amount + "!";

    }

    finished = true;

    busy = false;

    // Allow another round regardless of the prize
    resetBtn.hidden = false;
}

// Reset the game
function resetGame() {

    position = 50;

    busy = false;

    finished = false;

    claw.style.left = "50%";

    cable.style.height = "35px";

    claw.classList.remove("grabbing");

    // Reset prize display
    prize.textContent = "$0";

    prize.classList.remove("jackpot", "flower-prize");

    flower.hidden = true;

    collectedGift.textContent = "";

    message.textContent = "Move the claw over a gift!";

    resetBtn.hidden = true;

    createGifts();

    disableControls(false);
}

// On-screen button controls
leftBtn.addEventListener("click", () => moveClaw(-1));

rightBtn.addEventListener("click", () => moveClaw(1));

dropBtn.addEventListener("click", dropClaw);

resetBtn.addEventListener("click", resetGame);

// Optional PC keyboard controls
document.addEventListener("keydown", event => {

    if (event.key === "ArrowLeft") {

        event.preventDefault();

        moveClaw(-1);
    }

    if (event.key === "ArrowRight") {

        event.preventDefault();

        moveClaw(1);
    }

    if (
        event.code === "Space" &&
        event.target.tagName !== "BUTTON"
    ) {

        event.preventDefault();

        dropClaw();
    }
});

// Start the game
createGifts();
