const postText = document.getElementById("postText");
const addPostButton = document.getElementById("addPost");
const postsContainer = document.getElementById("posts");
const status = document.getElementById("status");
const postTemplate = document.getElementById("postTemplate");

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function fetchPosts() {
  const response = await fetch("/api/posts");
  return response.json();
}

async function renderPosts() {
  postsContainer.innerHTML = "";
  const posts = await fetchPosts();
  if (posts.length === 0) {
    postsContainer.innerHTML = "<p class='empty'>Noch keine Beiträge. Sei der Erste!</p>";
    return;
  }

  posts.forEach((post) => {
    const fragment = postTemplate.content.cloneNode(true);
    const time = fragment.querySelector(".post-time");
    const content = fragment.querySelector(".post-content");
    const replyBtn = fragment.querySelector(".reply-btn");
    const replyArea = fragment.querySelector(".reply-area");
    const replyText = fragment.querySelector(".reply-text");
    const sendReply = fragment.querySelector(".send-reply");
    const repliesContainer = fragment.querySelector(".replies");

    time.textContent = `Veröffentlicht am ${formatDate(post.createdAt)}`;
    content.innerHTML = escapeHtml(post.text);

    replyBtn.addEventListener("click", () => {
      replyArea.classList.toggle("hidden");
      replyText.focus();
    });

    sendReply.addEventListener("click", async () => {
      const text = replyText.value.trim();
      if (!text) return;

      await fetch(`/api/posts/${encodeURIComponent(post.id)}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      replyText.value = "";
      await renderPosts();
    });

    if (post.replies && post.replies.length) {
      post.replies.forEach((reply) => {
        const replyElement = document.createElement("div");
        replyElement.className = "reply";
        replyElement.innerHTML = `
          <span class="post-time">Antwort am ${formatDate(reply.createdAt)}</span>
          <p>${escapeHtml(reply.text)}</p>
        `;
        repliesContainer.appendChild(replyElement);
      });
    }

    postsContainer.appendChild(fragment);
  });
}

async function addPost() {
  const text = postText.value.trim();
  if (!text) {
    status.textContent = "Bitte schreibe zuerst etwas.";
    return;
  }

  await fetch("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  postText.value = "";
  status.textContent = "Beitrag veröffentlicht.";
  await renderPosts();
  setTimeout(() => {
    status.textContent = "";
  }, 2000);
}

addPostButton.addEventListener("click", addPost);
renderPosts();
