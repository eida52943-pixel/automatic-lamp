const messageHelpers = {
  getContact(contactId) {
    return availableContacts.find((contact) => contact.id === contactId);
  },

  getLastMessage(chat) {
    return chat.messages.length ? chat.messages[chat.messages.length - 1] : null;
  },

  formatMessageTime(timestamp) {
    return new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit"
    }).format(new Date(timestamp));
  },

  formatChatTime(timestamp) {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return this.formatMessageTime(timestamp);
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }
    return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
  },

  createMessage(senderId, text) {
    return {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      senderId,
      text,
      timestamp: Date.now(),
      type: "text"
    };
  },

  getSimulatedReply(text) {
    const lowerText = text.toLowerCase();
    if (lowerText.includes("hello") || lowerText.includes("hi")) return "Hey! Nice to hear from you 👋";
    if (lowerText.includes("thank")) return "You're welcome! 😊";
    if (lowerText.includes("time") || lowerText.includes("meeting")) return "Sounds good. Let me know what time works.";
    if (lowerText.includes("project")) return "Great progress! Send it when it is ready.";
    const replies = [
      "That sounds great!",
      "Got it 👍",
      "I'll take a look.",
      "Perfect, thanks!",
      "Let's discuss it soon."
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }
};
