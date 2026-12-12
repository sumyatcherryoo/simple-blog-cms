const BLOG_KEY = "simple_blog_cms_posts_v1";

const DEFAULT_POSTS = [
  {
    id: 1,
    title: "Why Building Small Projects Matters for Developers",
    category: "Study",
    status: "Published",
    summary: "How DOM manipulation, state handling, and localStorage help build real confidence.",
    content: "Reading tutorials is helpful, but building small interactive tools teaches you how to debug real errors, organize data, and explain your code clearly.\n\nStart with clean features, save data reliably, and keep improving one step at a time.",
    createdAt: "2026-12-10"
  },
  {
    id: 2,
    title: "Drafting My Full Stack Learning Roadmap",
    category: "Coding",
    status: "Draft",
    summary: "Notes on moving from frontend fundamentals to backend and database workflows.",
    content: "Keep strengthening HTML, CSS, and JavaScript while gradually practicing backend concepts, APIs, and relational databases.",
    createdAt: "2026-12-12"
  }
];

let posts = JSON.parse(localStorage.getItem(BLOG_KEY));
if (!Array.isArray(posts)) {
  posts = DEFAULT_POSTS;
  localStorage.setItem(BLOG_KEY, JSON.stringify(posts));
}

// Form & Editor Elements
const postForm = document.getElementById("post-form");
const editorHeading = document.getElementById("editor-heading");
const postIdInput = document.getElementById("post-id");
const postTitleInput = document.getElementById("post-title");
const postCategoryInput = document.getElementById("post-category");
const postStatusInput = document.getElementById("post-status");
const postSummaryInput = document.getElementById("post-summary");
const postContentInput = document.getElementById("post-content");
const savePostBtn = document.getElementById("save-post-btn");
const cancelBtn = document.getElementById("cancel-btn");
const newPostBtn = document.getElementById("new-post-btn");

// Filter & List Elements
const searchPostsInput = document.getElementById("search-posts");
const filterCategorySelect = document.getElementById("filter-category");
const filterStatusSelect = document.getElementById("filter-status");
const postsListEl = document.getElementById("posts-list");

// Reader Modal Elements
const readerModal = document.getElementById("reader-modal");
const closeReaderBtn = document.getElementById("close-reader");
const readerCategory = document.getElementById("reader-category");
const readerStatus = document.getElementById("reader-status");
const readerDate = document.getElementById("reader-date");
const readerTitle = document.getElementById("reader-title");
const readerBody = document.getElementById("reader-body");

function savePosts() {
  localStorage.setItem(BLOG_KEY, JSON.stringify(posts));
}

function resetEditor() {
  postIdInput.value = "";
  postForm.reset();
  editorHeading.textContent = "Create New Post";
  savePostBtn.textContent = postStatusInput.value === "Draft" ? "Save Draft" : "Publish Post";
  postTitleInput.focus();
}

postStatusInput.addEventListener("change", () => {
  if (!postIdInput.value) {
    savePostBtn.textContent = postStatusInput.value === "Draft" ? "Save Draft" : "Publish Post";
  }
});

function startEditPost(id) {
  const target = posts.find((p) => p.id === id);
  if (!target) return;

  postIdInput.value = target.id;
  postTitleInput.value = target.title;
  postCategoryInput.value = target.category;
  postStatusInput.value = target.status;
  postSummaryInput.value = target.summary;
  postContentInput.value = target.content;

  editorHeading.textContent = "Edit Post";
  savePostBtn.textContent = "Update Post";
  postTitleInput.focus();
}

function deletePost(id) {
  posts = posts.filter((p) => p.id !== id);
  if (Number(postIdInput.value) === id) {
    resetEditor();
  }
  savePosts();
  renderPosts();
}

function openReader(id) {
  const post = posts.find((p) => p.id === id);
  if (!post) return;

  readerCategory.textContent = post.category;
  readerStatus.textContent = post.status;
  readerStatus.className = `badge ${post.status.toLowerCase()}`;
  readerDate.textContent = post.createdAt;
  readerTitle.textContent = post.title;
  readerBody.textContent = post.content;

  readerModal.classList.remove("hidden");
  readerModal.setAttribute("aria-hidden", "false");
}

function closeReader() {
  readerModal.classList.add("hidden");
  readerModal.setAttribute("aria-hidden", "true");
}

function renderPosts() {
  const query = searchPostsInput.value.trim().toLowerCase();
  const cat = filterCategorySelect.value;
  const status = filterStatusSelect.value;

  const filtered = posts.filter((p) => {
    const matchCat = cat === "All" || p.category === cat;
    const matchStatus = status === "All" || p.status === status;
    const matchQuery =
      !query ||
      p.title.toLowerCase().includes(query) ||
      p.summary.toLowerCase().includes(query) ||
      p.content.toLowerCase().includes(query);
    return matchCat && matchStatus && matchQuery;
  });

  postsListEl.innerHTML = "";

  if (filtered.length === 0) {
    postsListEl.innerHTML = `<div class="empty-feed">No blog posts found matching your filter.</div>`;
    return;
  }

  filtered.forEach((post) => {
    const card = document.createElement("article");
    card.className = "post-card";
    card.innerHTML = `
      <div class="post-top">
        <div class="badges">
          <span class="badge">${post.category}</span>
          <span class="badge ${post.status.toLowerCase()}">${post.status}</span>
        </div>
        <span class="date-text">${post.createdAt}</span>
      </div>
      <button type="button" class="post-title-link"></button>
      <p class="post-summary"></p>
      <div class="post-footer">
        <button type="button" class="mini-btn" onclick="openReader(${post.id})">Read Article</button>
        <div class="card-btns">
          <button type="button" class="mini-btn" onclick="startEditPost(${post.id})">Edit</button>
          <button type="button" class="mini-btn danger" onclick="deletePost(${post.id})">Delete</button>
        </div>
      </div>
    `;

    const titleBtn = card.querySelector(".post-title-link");
    titleBtn.textContent = post.title;
    titleBtn.addEventListener("click", () => openReader(post.id));

    card.querySelector(".post-summary").textContent = post.summary;
    postsListEl.appendChild(card);
  });
}

postForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = postTitleInput.value.trim();
  const summary = postSummaryInput.value.trim();
  const content = postContentInput.value.trim();
  if (!title || !summary || !content) return;

  const existingId = Number(postIdInput.value);
  if (existingId) {
    posts = posts.map((p) =>
      p.id === existingId
        ? {
            ...p,
            title,
            category: postCategoryInput.value,
            status: postStatusInput.value,
            summary,
            content
          }
        : p
    );
  } else {
    posts.unshift({
      id: Date.now(),
      title,
      category: postCategoryInput.value,
      status: postStatusInput.value,
      summary,
      content,
      createdAt: new Date().toISOString().split("T")[0]
    });
  }

  savePosts();
  renderPosts();
  resetEditor();
});

cancelBtn.addEventListener("click", resetEditor);
newPostBtn.addEventListener("click", resetEditor);

searchPostsInput.addEventListener("input", renderPosts);
filterCategorySelect.addEventListener("change", renderPosts);
filterStatusSelect.addEventListener("change", renderPosts);

closeReaderBtn.addEventListener("click", closeReader);
readerModal.addEventListener("click", (e) => {
  if (e.target === readerModal) closeReader();
});

renderPosts();