async function loadNotificationBadge() {

    const userId =
        localStorage.getItem("userId");

    if (!userId) {
        return;
    }

    try {

        const response =
            await fetch(
                `http://localhost:8080/api/notifications/${userId}`
            );

        const notifications =
            await response.json();

        const unread =
            notifications.filter(
                n => !n.read && !n.isRead
            ).length;

        const badge =
            document.getElementById(
                "sidebarNotifBadge"
            );

        if (!badge) {
            return;
        }

        if (unread > 0) {

            badge.textContent =
                unread;

            badge.style.display =
                "inline-flex";
        }
        else {

            badge.style.display =
                "none";
        }

    }
    catch (error) {

        console.error(
            "Notification badge error",
            error
        );
    }
}

document.addEventListener(
    "DOMContentLoaded",
    loadNotificationBadge
);