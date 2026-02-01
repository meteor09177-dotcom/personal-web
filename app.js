const introText = document.getElementById("intro-text");
const photo = document.getElementById("photo");
const moreBtn = document.getElementById("more-btn");
const nameDisplay = document.getElementById("name-display");
const infoTags = document.getElementById("info-tags");
const skillList = document.getElementById("skill-list");

const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

let fullIntro = "";
let isExpanded = false;

// --- 1. 讀取個人資料 ---
fetch("settings.json")
  .then(res => res.json())
  .then(data => {
    nameDisplay.textContent = `${data.姓名} (${data.暱稱})`;
    infoTags.innerHTML = `
      <span>📍 ${data.職業}</span>
      <span>🎂 ${data.年齡} 歲</span>
      <span>📏 ${data.身高} cm</span>
    `;
    data.專長.forEach(skill => {
      const li = document.createElement("li");
      li.textContent = skill;
      skillList.appendChild(li);
    });
    fullIntro = data.自我介紹;
    introText.textContent = fullIntro.slice(0, Math.floor(fullIntro.length / 2)) + "...";
  });

// --- 2. 顯示更多/收起功能 ---
moreBtn.addEventListener("click", () => {
  isExpanded = !isExpanded;
  if (isExpanded) {
    photo.style.transform = "scale(1.05) rotate(2deg)";
    introText.textContent = fullIntro;
    moreBtn.textContent = "收起內容";
  } else {
    photo.style.transform = "scale(1) rotate(0deg)";
    introText.textContent = fullIntro.slice(0, Math.floor(fullIntro.length / 2)) + "...";
    moreBtn.textContent = "查看更多";
  }
});

// --- 3. 聊天室功能 (含打字動畫) ---
const NGROK_URL = "https://june-unbeclouded-althea.ngrok-free.dev";

function addMessage(content, type) {
  const msgDiv = document.createElement("div");
  msgDiv.className = `msg ${type}`;
  // 使用 innerHTML 以便支持動畫標籤
  msgDiv.innerHTML = content;
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function handleSendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  addMessage(text, "user");
  userInput.value = "";

  // 顯示打字動畫點點 (取代原本的「思考中...」)
  const typingHtml = `<div class="typing"><span></span><span></span><span></span></div>`;
  addMessage(typingHtml, "bot");
  const currentBotMsg = chatBox.lastElementChild;

  try {
    const response = await fetch(`${NGROK_URL}/chat`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true" 
      },
      body: JSON.stringify({ message: text })
    });

    const data = await response.json();
    // 收到回覆後，將動畫替換成文字
    currentBotMsg.textContent = data.response; 
  } catch (error) {
    currentBotMsg.textContent = "連線失敗，請檢查後端是否開啟。";
  }
}

sendBtn.addEventListener("click", handleSendMessage);
userInput.addEventListener("keypress", (e) => { if (e.key === "Enter") handleSendMessage(); });