document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');
  const themeToggle = document.getElementById('theme-toggle');

  // --- THEME TOGGLE LOGIC ---
  const sunIcon = '☀️';
  const moonIcon = '🌙';

  // Function to apply theme
  const applyTheme = (theme) => {
    if (theme === 'dark') {
      document.body.setAttribute('data-theme', 'dark');
      themeToggle.textContent = sunIcon;
    } else {
      document.body.removeAttribute('data-theme');
      themeToggle.textContent = moonIcon;
    }
  };

  // Check for saved theme in localStorage
  const savedTheme = localStorage.getItem('theme') || 'light';
  applyTheme(savedTheme);

  // Event listener for the theme toggle button
  themeToggle.addEventListener('click', () => {
    let newTheme = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
  });


  // --- CHATBOT LOGIC ---

  // Store the conversation history
  let conversationHistory = [];

  /**
   * Formats the bot's raw text response into readable HTML.
   * @param {string} text - The raw text from the bot.
   * @returns {string} - An HTML string.
   */
  function formatBotResponse(text) {
    let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formattedText = formattedText.replace(/---/g, '<hr>');
    formattedText = formattedText.replace(/\n/g, '<br>');
    return formattedText;
  }

  /**
   * Appends a message to the chat box.
   * @param {string} sender - The sender of the message ('user' or 'bot').
   * @param {string} text - The message text.
   * @param {boolean} isHtml - Whether the text should be treated as HTML.
   * @returns {HTMLElement} The created message element's text container.
   */
  function addMessageToChatBox(sender, text, isHtml = false) {
    const messageElement = document.createElement('div');
    messageElement.className = `chat-message ${sender}-message`;

    const textElement = document.createElement('p');
    if (isHtml) {
      textElement.innerHTML = text;
    } else {
      textElement.textContent = text;
    }

    messageElement.appendChild(textElement);
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
    return textElement;
  }

  /**
   * Handles the form submission to send a message to the chatbot.
   * @param {Event} event - The form submission event.
   */
  async function handleChatSubmit(event) {
    event.preventDefault();
    const userMessage = userInput.value.trim();
    if (!userMessage) return;

    addMessageToChatBox('user', userMessage);
    conversationHistory.push({ role: 'user', text: userMessage });
    userInput.value = '';

    const thinkingMessage = addMessageToChatBox('bot', 'Thinking...');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation: conversationHistory }),
      });

      if (!response.ok) {
        thinkingMessage.textContent = 'Failed to get response from server.';
        return;
      }

      const data = await response.json();

      if (data && data.result) {
        const formattedResponse = formatBotResponse(data.result);
        thinkingMessage.innerHTML = formattedResponse;
        conversationHistory.push({ role: 'model', text: data.result });
      } else {
        thinkingMessage.textContent = 'Sorry, no response received.';
      }
    } catch (error) {
      console.error('Chat API Error:', error);
      thinkingMessage.textContent = 'Failed to get response from server.';
    }
  }

  // Attach event listener to the form
  if (chatForm) {
    chatForm.addEventListener('submit', handleChatSubmit);
  }
});