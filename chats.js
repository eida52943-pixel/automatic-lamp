// Data and persistence are kept in this file to match the project's modular structure.
const STORAGE_KEY = "retech-whatsapp-state";

const availableContacts = [
  { id: "maya", name: "Maya El-Sayed", initials: "ME", status: "Online", lastSeen: "Active now", avatarA: "#ef7d71", avatarB: "#a65b7f" },
  { id: "omar", name: "Omar Hassan", initials: "OH", status: "Offline", lastSeen: "Last seen today at 10:18 AM", avatarA: "#4e91dc", avatarB: "#4c66b2" },
  { id: "nour", name: "Nour Adel", initials: "NA", status: "Online", lastSeen: "Active now", avatarA: "#42af91", avatarB: "#287e75" },
  { id: "khaled", name: "Khaled Sami", initials: "KS", status: "Offline", lastSeen: "Last seen yesterday", avatarA: "#d7a84b", avatarB: "#b36c49" },
  { id: "layla", name: "Layla Mostafa", initials: "LM", status: "Online", lastSeen: "Active now", avatarA: "#a86ed7", avatarB: "#6950a8" },
  { id: "youssef", name: "Youssef Ali", initials: "YA", status: "Offline", lastSeen: "Last seen Monday", avatarA: "#55a3bd", avatarB: "#3e718c" },
  { id: "salma", name: "Salma Fathy", initials: "SF", status: "Online", lastSeen: "Active now", avatarA: "#d96c92", avatarB: "#9d4d75" },
  { id: "hassan", name: "Hassan Reda", initials: "HR", status: "Offline", lastSeen: "Last seen 2 hours ago", avatarA: "#75b66d", avatarB: "#4c8d63" }
];

const seedChats = [
  createSeedChat("maya", [
    { id: "m1", senderId: "maya", text: "Hi! How is the project going?", timestamp: Date.now() - 480000, type: "text" },
    { id: "m2", senderId: "me", text: "Going great — the chat flow is almost ready.", timestamp: Date.now() - 420000, type: "text" }
  ]),
  createSeedChat("omar", [
    { id: "o1", senderId: "omar", text: "The lesson starts at 6 PM.", timestamp: Date.now() - 3600000, type: "text" }
  ]),
  createSeedChat("nour", [
    { id: "n1", senderId: "nour", text: "Amazing! See you there 😊", timestamp: Date.now() - 7200000, type: "text" }
  ]),
  createSeedChat("khaled", [
    { id: "k1", senderId: "me", text: "I sent you the design notes.", timestamp: Date.now() - 14400000, type: "text" }
  ]),
  createSeedChat("layla", [
    { id: "l1", senderId: "layla", text: "Can you review the mobile layout?", timestamp: Date.now() - 86400000, type: "text" }
  ]),
  createSeedChat("youssef", [
    { id: "y1", senderId: "me", text: "Thanks, Youssef!", timestamp: Date.now() - 172800000, type: "text" }
  ]),
  createSeedChat("salma", [
    { id: "s1", senderId: "salma", text: "The presentation looks polished.", timestamp: Date.now() - 259200000, type: "text" }
  ]),
  createSeedChat("hassan", [
    { id: "h1", senderId: "hassan", text: "Let's meet after lunch.", timestamp: Date.now() - 345600000, type: "text" }
  ])
];

function createSeedChat(contactId, messages) {
  return { id: contactId, contactId, messages, unread: contactId === "layla" ? 2 : 0, muted: false, pinned: false };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.chats)) {
      return {
        chats: saved.chats,
        activeChatId: saved.activeChatId || null,
        theme: saved.theme || "light"
      };
    }
  } catch (error) {
    console.warn("Saved chat data could not be loaded.", error);
  }
  return { chats: seedChats, activeChatId: "maya", theme: "light" };
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    chats: state.chats,
    activeChatId: state.activeChatId,
    theme: state.theme
  }));
}
