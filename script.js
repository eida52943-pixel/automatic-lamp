const state = loadState();

const elements = {
  app: document.getElementById("app"),
  sidebar: document.getElementById("sidebar"),
  chatList: document.getElementById("chatList"),
  emptyList: document.getElementById("emptyList"),
  searchInput: document.getElementById("searchInput"),
  newChatButton: document.getElementById("newChatButton"),
  themeButton: document.getElementById("themeButton"),
  backButton: document.getElementById("backButton"),
  headerAvatar: document.getElementById("headerAvatar"),
  headerName: document.getElementById("headerName"),
  headerStatus: document.getElementById("headerStatus"),
  contactButton: document.getElementById("contactButton"),
  settingsButton: document.getElementById("settingsButton"),
  settingsMenu: document.getElementById("settingsMenu"),
  messages: document.getElementById("messages"),
  messageInput: document.getElementById("messageInput"),
  sendButton: document.getElementById("sendButton"),
  emojiButton: document.getElementById("emojiButton"),
  emojiPicker: document.getElementById("emojiPicker"),
  attachButton: document.getElementById("attachButton"),
  modal: document.getElementById("modal"),
  modalTitle: document.getElementById("modalTitle"),
  modalContent: document.getElementById("modalContent"),
  modalActions: document.getElementById("modalActions"),
  toast: document.getElementById("toast")
};

function getActiveChat() {
  return state.chats.find((chat) => chat.id === state.activeChatId) || null;
}

function getContactForChat(chat) {
  return chat ? messageHelpers.getContact(chat.contactId) : null;
}

function setAvatar(element, contact) {
  element.textContent = contact.initials;
  element.style.setProperty("--avatar-a", contact.avatarA);
  element.style.setProperty("--avatar-b", contact.avatarB);
  element.classList.toggle("online", contact.status === "Online");
}

function sortChats() {
  state.chats.sort((first, second) => {
    if (first.pinned !== second.pinned) return first.pinned ? -1 : 1;
    const firstMessage = messageHelpers.getLastMessage(first);
    const secondMessage = messageHelpers.getLastMessage(second);
    return (secondMessage?.timestamp || 0) - (firstMessage?.timestamp || 0);
  });
}

function renderChatList(filter = "") {
  sortChats();
  const query = filter.trim().toLowerCase();
  const visibleChats = state.chats.filter((chat) => {
    const contact = getContactForChat(chat);
    return contact.name.toLowerCase().includes(query);
  });

  elements.chatList.replaceChildren();
  elements.emptyList.hidden = visibleChats.length !== 0;

  visibleChats.forEach((chat) => {
    const contact = getContactForChat(chat);
    const lastMessage = messageHelpers.getLastMessage(chat);
    const item = document.createElement("button");
    item.type = "button";
    item.className = `chat-item${chat.id === state.activeChatId ? " active" : ""}`;
    item.dataset.chatId = chat.id;

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    setAvatar(avatar, contact);

    const main = document.createElement("div");
    main.className = "chat-main";
    const nameRow = document.createElement("div");
    nameRow.className = "chat-name-row";
    const name = document.createElement("span");
    name.className = "chat-name";
    name.textContent = contact.name;
    nameRow.append(name);
    if (chat.muted) {
      const muted = document.createElement("span");
      muted.textContent = "🔕";
      nameRow.append(muted);
    }
    const preview = document.createElement("div");
    preview.className = "chat-preview";
    preview.textContent = lastMessage ? lastMessage.text : "Start a conversation";
    main.append(nameRow, preview);

    const meta = document.createElement("div");
    meta.className = "chat-meta";
    const time = document.createElement("span");
    time.textContent = lastMessage ? messageHelpers.formatChatTime(lastMessage.timestamp) : "";
    meta.append(time);
    if (chat.unread > 0) {
      const unread = document.createElement("span");
      unread.className = "unread";
      unread.textContent = String(chat.unread);
      meta.append(unread);
    }

    item.append(avatar, main, meta);
    elements.chatList.append(item);
  });
}

function dateLabel(timestamp) {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function renderMessages() {
  const chat = getActiveChat();
  elements.messages.replaceChildren();

  if (!chat) {
    const empty = document.createElement("div");
    empty.className = "empty-chat";
    const content = document.createElement("div");
    const title = document.createElement("h2");
    title.textContent = "Welcome to ReTech Connect";
    const text = document.createElement("p");
    text.textContent = "Choose a conversation or start a new chat.";
    content.append(title, text);
    empty.append(content);
    elements.messages.append(empty);
    elements.headerName.textContent = "Select a conversation";
    elements.headerStatus.textContent = "Choose someone from the list";
    elements.headerAvatar.textContent = "";
    elements.headerAvatar.className = "avatar";
    return;
  }

  const contact = getContactForChat(chat);
  setAvatar(elements.headerAvatar, contact);
  elements.headerName.textContent = contact.name;
  elements.headerStatus.textContent = contact.status === "Online"
    ? "Online"
    : contact.lastSeen;

  let previousDate = "";
  chat.messages.forEach((message) => {
    const label = dateLabel(message.timestamp);
    if (label !== previousDate) {
      const divider = document.createElement("div");
      divider.className = "date-divider";
      divider.textContent = label;
      elements.messages.append(divider);
      previousDate = label;
    }

    const row = document.createElement("div");
    row.className = `message-row${message.senderId === "me" ? " outgoing" : " incoming"}`;
    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    const text = document.createElement("div");
    text.className = "message-text";
    text.textContent = message.text;
    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = messageHelpers.formatMessageTime(message.timestamp);
    bubble.append(text, time);
    row.append(bubble);
    elements.messages.append(row);
  });

  elements.messages.scrollTop = elements.messages.scrollHeight;
}

function openChat(chatId) {
  const chat = state.chats.find((item) => item.id === chatId);
  if (!chat) return;
  state.activeChatId = chatId;
  chat.unread = 0;
  elements.app.classList.add("chat-open");
  elements.settingsMenu.hidden = true;
  renderChatList(elements.searchInput.value);
  renderMessages();
  saveState(state);
}

function sendMessage() {
  const text = elements.messageInput.value.trim();
  const chat = getActiveChat();
  if (!text || !chat) return;

  chat.messages.push(messageHelpers.createMessage("me", text));
  elements.messageInput.value = "";
  elements.emojiPicker.hidden = true;
  renderChatList(elements.searchInput.value);
  renderMessages();
  saveState(state);

  elements.headerStatus.textContent = "Typing...";
  window.setTimeout(() => {
    const reply = messageHelpers.createMessage(chat.contactId, messageHelpers.getSimulatedReply(text));
    const currentChat = state.chats.find((item) => item.id === chat.id);
    if (!currentChat) return;
    currentChat.messages.push(reply);
    if (state.activeChatId !== currentChat.id) currentChat.unread += 1;
    renderChatList(elements.searchInput.value);
    if (state.activeChatId === currentChat.id) {
      renderMessages();
    }
    saveState(state);
  }, 900 + Math.random() * 800);
}

function showModal(title, contentElement, actions) {
  elements.modalTitle.textContent = title;
  elements.modalContent.replaceChildren(contentElement);
  elements.modalActions.replaceChildren();
  actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    button.className = action.className || "";
    button.addEventListener("click", action.handler);
    elements.modalActions.append(button);
  });
  elements.modal.hidden = false;
}

function closeModal() {
  elements.modal.hidden = true;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => elements.toast.classList.remove("show"), 2400);
}

function openNewChatModal() {
  const content = document.createElement("div");
  availableContacts.forEach((contact) => {
    const alreadyExists = state.chats.some((chat) => chat.contactId === contact.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "contact-option";
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    setAvatar(avatar, contact);
    const label = document.createElement("span");
    label.textContent = `${contact.name}${alreadyExists ? " · Existing chat" : ""}`;
    button.append(avatar, label);
    button.addEventListener("click", () => {
      let chat = state.chats.find((item) => item.contactId === contact.id);
      if (!chat) {
        chat = { id: contact.id, contactId: contact.id, messages: [], unread: 0, muted: false, pinned: false };
        state.chats.push(chat);
      }
      closeModal();
      openChat(chat.id);
    });
    content.append(button);
  });
  showModal("New conversation", content, [{ label: "Cancel", handler: closeModal }]);
}

function confirmDeleteConversation() {
  const chat = getActiveChat();
  if (!chat) return;
  const contact = getContactForChat(chat);
  const content = document.createElement("p");
  content.textContent = `Delete the conversation with ${contact.name}? This cannot be undone.`;
  showModal("Delete conversation", content, [
    { label: "Cancel", handler: closeModal },
    {
      label: "Delete",
      className: "confirm",
      handler: () => {
        state.chats = state.chats.filter((item) => item.id !== chat.id);
        state.activeChatId = state.chats[0]?.id || null;
        closeModal();
        renderChatList(elements.searchInput.value);
        renderMessages();
        saveState(state);
        showToast("Conversation deleted");
      }
    }
  ]);
}

function clearActiveChat() {
  const chat = getActiveChat();
  if (!chat) return;
  const content = document.createElement("p");
  content.textContent = "Remove all messages from this conversation?";
  showModal("Clear chat", content, [
    { label: "Cancel", handler: closeModal },
    {
      label: "Clear",
      className: "confirm",
      handler: () => {
        chat.messages = [];
        closeModal();
        renderChatList(elements.searchInput.value);
        renderMessages();
        saveState(state);
        showToast("Chat cleared");
      }
    }
  ]);
}

function showContactDetails() {
  const chat = getActiveChat();
  if (!chat) return;
  const contact = getContactForChat(chat);
  const content = document.createElement("div");
  content.className = "contact-detail";
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  setAvatar(avatar, contact);
  const details = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = contact.name;
  const status = document.createElement("p");
  status.textContent = contact.status === "Online" ? "Online" : contact.lastSeen;
  details.append(name, status);
  content.append(avatar, details);
  showModal("Contact", content, [{ label: "Close", handler: closeModal }]);
}

elements.chatList.addEventListener("click", (event) => {
  const item = event.target.closest(".chat-item");
  if (item) openChat(item.dataset.chatId);
});

elements.searchInput.addEventListener("input", () => {
  renderChatList(elements.searchInput.value);
});

elements.sendButton.addEventListener("click", sendMessage);
elements.messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

elements.emojiButton.addEventListener("click", (event) => {
  event.stopPropagation();
  elements.emojiPicker.hidden = !elements.emojiPicker.hidden;
});

elements.emojiPicker.addEventListener("click", (event) => {
  const emojiButton = event.target.closest("[data-emoji]");
  if (!emojiButton) return;
  elements.messageInput.value += emojiButton.dataset.emoji;
  elements.emojiPicker.hidden = true;
  elements.messageInput.focus();
});

document.addEventListener("click", (event) => {
  if (!elements.emojiPicker.contains(event.target) && event.target !== elements.emojiButton) {
    elements.emojiPicker.hidden = true;
  }
  if (!elements.settingsMenu.contains(event.target) && event.target !== elements.settingsButton) {
    elements.settingsMenu.hidden = true;
  }
});

elements.settingsButton.addEventListener("click", (event) => {
  event.stopPropagation();
  elements.settingsMenu.hidden = !elements.settingsMenu.hidden;
});

elements.settingsMenu.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  elements.settingsMenu.hidden = true;
  const action = button.dataset.action;
  if (action === "view") showContactDetails();
  if (action === "clear") clearActiveChat();
  if (action === "delete") confirmDeleteConversation();
  if (action === "mute") {
    const chat = getActiveChat();
    if (chat) {
      chat.muted = !chat.muted;
      saveState(state);
      renderChatList(elements.searchInput.value);
      showToast(chat.muted ? "Notifications muted" : "Notifications unmuted");
    }
  }
});

elements.contactButton.addEventListener("click", showContactDetails);
elements.newChatButton.addEventListener("click", openNewChatModal);
elements.attachButton.addEventListener("click", () => showToast("Attachment preview is ready for future file support"));

elements.backButton.addEventListener("click", () => {
  elements.app.classList.remove("chat-open");
  elements.emojiPicker.hidden = true;
});

elements.themeButton.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = state.theme;
  saveState(state);
});

elements.modal.addEventListener("click", (event) => {
  if (event.target === elements.modal) closeModal();
});

document.documentElement.dataset.theme = state.theme;
renderChatList();
renderMessages();
