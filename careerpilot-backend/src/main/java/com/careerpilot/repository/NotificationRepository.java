package com.careerpilot.repository;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.careerpilot.model.Notification;

@Repository
public class NotificationRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public int saveNotification(
            Notification notification) {

        String sql =
                "INSERT INTO notifications(user_id,title,message) VALUES(?,?,?)";

        return jdbcTemplate.update(
                sql,
                notification.getUserId(),
                notification.getTitle(),
                notification.getMessage());
    }

    public List<Notification>
    getNotificationsByUserId(
            int userId) {

        String sql =
                "SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC";

        return jdbcTemplate.query(
                sql,
                (rs,rowNum) -> {

                    Notification notification =
                            new Notification();

                    notification.setId(
                            rs.getInt("id"));

                    notification.setUserId(
                            rs.getInt("user_id"));

                    notification.setTitle(
                            rs.getString("title"));

                    notification.setMessage(
                            rs.getString("message"));

                    notification.setRead(
                            rs.getBoolean("is_read"));

                    notification.setCreatedAt(
                            rs.getTimestamp(
                                    "created_at"));

                    return notification;
                },
                userId);
    }

    public int markAsRead(
            int notificationId) {

        String sql =
                "UPDATE notifications SET is_read=true WHERE id=?";

        return jdbcTemplate.update(
                sql,
                notificationId);
    }
    public int deleteNotification(
            int notificationId) {

        String sql =
                "DELETE FROM notifications WHERE id=?";

        return jdbcTemplate.update(
                sql,
                notificationId);
    }
}