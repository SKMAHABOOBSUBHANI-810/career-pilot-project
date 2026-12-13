const API_BASE = "https://careerpilot-backend-ovtm.onrender.com/api/notifications";
let currentNotifications = [];
let activeFilter = "all";
let knownNotificationIds = new Set();
let isFirstLoad = true;

document.addEventListener("DOMContentLoaded", () => {
    loadNotifications();
    setInterval(loadNotifications, 20000);
});

function getUserId() {
    const directId = localStorage.getItem("userId") || localStorage.getItem("id");
    if (directId) return directId;

    const userJson = localStorage.getItem("user");
    if (userJson) {
        try {
            const parsed = JSON.parse(userJson);
            if (parsed && parsed.id) return parsed.id;
        } catch (e) {}
    }
    return null;
}

function formatRelativeTime(dateInput) {
    if (!dateInput) return "";
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return "";

    const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSeconds < 60) return "Just now";

    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes > 1 ? "s" : ""} ago`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString();
}

function getDestinationPage(notification) {
    const text = `${notification.title || ""} ${notification.message || ""}`.toLowerCase();
    if (text.includes("interview")) return "interviews.html";
    if (text.includes("ats") || text.includes("resume")) return "ats-history.html";
    if (text.includes("application")) return "applications.html";
    return null;
}

function setFilter(filter, btnElement) {
    activeFilter = filter;
    document.querySelectorAll(".notif-tab").forEach(tab => tab.classList.remove("active"));
    if (btnElement) btnElement.classList.add("active");
    renderNotifications();
}

async function loadNotifications() {
    const userId = getUserId();
    if (!userId) {
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${userId}`, {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
            }
        });

        if (!response.ok) throw new Error("Failed to load notifications");

        const notifications = await response.json();
        currentNotifications = (notifications || []).sort((a, b) => b.id - a.id);

        if (!isFirstLoad) {
            const brandNew = currentNotifications.filter(n => !knownNotificationIds.has(n.id));
            if (brandNew.length > 0 && window.ui) {
                ui.toast(`New notification: ${brandNew[0].title || "Activity update"}`, "success");
            }
        }
        knownNotificationIds = new Set(currentNotifications.map(n => n.id));
        isFirstLoad = false;

        updateCountersAndButtons();
        renderNotifications();

    } catch (error) {
        console.error("Error loading notifications:", error);
    }
}

function updateCountersAndButtons() {
    const unreadItems = currentNotifications.filter(n => !n.read && !n.isRead);
    const readItems = currentNotifications.filter(n => n.read || n.isRead);

    const unreadEl = document.getElementById("unreadCount");
    const sidebarBadge = document.getElementById("sidebarNotifBadge");
    const markAllBtn = document.getElementById("markAllReadBtn");
    const clearReadBtn = document.getElementById("clearReadBtn");

    if (unreadEl) unreadEl.textContent = unreadItems.length;

    if (sidebarBadge) {
        sidebarBadge.textContent = unreadItems.length;
        sidebarBadge.style.display = unreadItems.length > 0 ? "inline-flex" : "none";
    }

    if (markAllBtn) {
        markAllBtn.style.display = unreadItems.length > 0 ? "inline-flex" : "none";
    }

    if (clearReadBtn) {
        clearReadBtn.style.display = readItems.length > 0 ? "inline-flex" : "none";
    }
}

function renderNotifications() {
    const listContainer = document.getElementById("notificationList");
    if (!listContainer) return;

    let filtered = currentNotifications;
    if (activeFilter === "unread") {
        filtered = currentNotifications.filter(n => !n.read && !n.isRead);
    } else if (activeFilter === "read") {
        filtered = currentNotifications.filter(n => n.read || n.isRead);
    }

    if (filtered.length === 0) {
        const emptyMessages = {
            all: "No notifications yet.",
            unread: "You're all caught up! No unread notifications.",
            read: "No read notifications."
        };
       listContainer.innerHTML = `
    <div class="notification-card empty-state">

        <div class="empty-icon">
            🔔
        </div>

        <h3>
            ${emptyMessages[activeFilter]}
        </h3>

        <p class="notification-message">

            ${activeFilter === "all"
                ? "You'll see interview updates, ATS results and application reminders here."
                : activeFilter === "unread"
                ? "All notifications have been viewed."
                : "No read notifications available."}

        </p>

    </div>
`;
        return;
    }

    listContainer.innerHTML = filtered.map(n => {
        const isUnread = !n.read && !n.isRead;
        const rawDate = n.createdAt || n.timestamp || n.date;
        const relativeTime = formatRelativeTime(rawDate);
        const exactTime = rawDate ? new Date(rawDate).toLocaleString() : "";
        const targetPage = getDestinationPage(n);

        return `
            <div class="notification-card ${isUnread ? "unread" : ""} ${targetPage ? "clickable" : ""}"
                 onclick="handleCardClick(event, ${n.id}, ${isUnread}, '${targetPage || ""}')">
                <div class="notification-header">
                    <h3>${ui.escapeHtml(n.title || "Notification")}</h3>
                    <div class="header-badges">
                        ${targetPage ? `<span class="link-hint">Open →</span>` : ""}
                        ${isUnread ? `<span class="status-badge">New</span>` : ""}
                    </div>
                </div>
                <p class="notification-message">${ui.escapeHtml(n.message || "")}</p>
                <div class="notification-footer">
                    <small class="notification-time" title="${ui.escapeHtml(exactTime)}">
                        🕒 ${ui.escapeHtml(relativeTime || exactTime)}
                    </small>
                    <div class="notif-actions">
                        ${isUnread ? `
                            <button class="btn-mark-read" onclick="markNotificationRead(${n.id})">
                                ✓ Mark as Read
                            </button>
                        ` : ""}
                        <button class="btn-delete" onclick="deleteNotification(${n.id})">
                            🗑 Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

async function handleCardClick(event, notificationId, isUnread, targetPage) {
    if (event.target.closest("button") || !targetPage) return;

    if (isUnread) {
        await fetch(`${API_BASE}/${notificationId}`, {
            method: "PUT",
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
            }
        });
    }
    window.location.href = targetPage;
}

async function markNotificationRead(notificationId) {
    try {
        const response = await fetch(`${API_BASE}/${notificationId}`, {
            method: "PUT",
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
            }
        });

        if (response.ok) {
            ui.toast("Notification marked as read", "success");
            loadNotifications();
        } else {
            ui.toast("Failed to update notification.", "error");
        }
    } catch (error) {
        console.error(error);
        ui.toast("Server error while updating.", "error");
    }
}

async function markAllNotificationsRead() {
    const unreadItems = currentNotifications.filter(n => !n.read && !n.isRead);
    if (unreadItems.length === 0) return;

    try {
        const headers = {
            "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
        };

        await Promise.all(
            unreadItems.map(item =>
                fetch(`${API_BASE}/${item.id}`, { method: "PUT", headers })
            )
        );

        ui.toast("All notifications marked as read!", "success");
        loadNotifications();
    } catch (error) {
        console.error(error);
        ui.toast("Failed to update notifications.", "error");
    }
}

async function clearReadNotifications() {
    const readItems = currentNotifications.filter(n => n.read || n.isRead);
    if (readItems.length === 0) return;

    const confirmed = await ui.confirmAction({
        title: "Clear Read Notifications?",
        message: `This will permanently delete ${readItems.length} read notification(s).`,
        confirmText: "Clear All",
        cancelText: "Keep"
    });

    if (!confirmed) return;

    try {
        const headers = {
            "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
        };

        await Promise.all(
            readItems.map(item =>
                fetch(`${API_BASE}/${item.id}`, { method: "DELETE", headers })
            )
        );

        ui.toast("Read notifications cleared!", "success");
        loadNotifications();
    } catch (error) {
        console.error(error);
        ui.toast("Failed to clear read notifications.", "error");
    }
}

async function deleteNotification(notificationId) {
    const confirmed = await ui.confirmAction({
        title: "Delete Notification?",
        message: "This notification will be permanently removed. This action cannot be undone.",
        confirmText: "Delete",
        cancelText: "Keep Notification"
    });

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_BASE}/${notificationId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
            }
        });

        if (response.ok) {
            ui.toast("Notification deleted!", "success");
            loadNotifications();
        } else {
            ui.toast("Failed to delete notification.", "error");
        }
    } catch (error) {
        console.error(error);
        ui.toast("Server error while deleting notification.", "error");
    }
}