const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// This will hold the conversation history.
// The Gemini API works best when it has the context of the conversation.
let messages = [];

/**
 * Appends a new message to the chat box.
 * @param {string} sender - Who sent the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  // Using a template literal for cleaner class assignment
  msg.className = `message ${sender}`;
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to show the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // Add user's message to the UI and history
  appendMessage('user', userMessage);
  messages.push({ role: 'user', content: userMessage });

  // Clear the input field
  input.value = '';

  // Add a temporary "thinking" message
  const thinkingMessage = appendMessage('bot', 'Gemini is thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Send the entire conversation history
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const aiResponse = data.output;

    if (!aiResponse) {
      throw new Error('Sorry, no response received.');
    }

    // Replace "thinking..." with the actual response
    thinkingMessage.textContent = aiResponse;

    // Add AI's response to the history. Gemini uses the 'model' role for its responses.
    messages.push({ role: 'model', content: aiResponse });

  } catch (error) {
    console.error('Failed to get response:', error);
    
    // If an error occurred, remove the user's last message from history
    // so they can try sending it again without breaking the conversation flow.
    messages.pop();

    // Update the message bubble to show an error
    thinkingMessage.textContent = 'Failed to get response from server. Please try again.';
    thinkingMessage.classList.add('error'); // Optional: for styling error messages
  }
});

