package com.careerpilot.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.careerpilot.model.Notification;
import com.careerpilot.repository.NotificationRepository;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository repository;

    public String saveNotification(
            Notification notification) {

        int result =
                repository.saveNotification(
                        notification);

        return result > 0
                ? "Notification Saved"
                : "Notification Failed";
    }

    public List<Notification>
    getNotificationsByUserId(
            int userId){

        return repository
                .getNotificationsByUserId(
                        userId);
    }

    public String markAsRead(
            int notificationId){

        int result =
                repository.markAsRead(
                        notificationId);

        return result > 0
                ? "Notification Updated"
                : "Failed";
    }
    public String deleteNotification(
            int notificationId) {

        int result =
                repository.deleteNotification(
                        notificationId);

        return result > 0
                ? "Notification Deleted"
                : "Delete Failed";
    }
}