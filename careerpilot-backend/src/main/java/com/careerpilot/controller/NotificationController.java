package com.careerpilot.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.careerpilot.model.Notification;
import com.careerpilot.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin("*")
public class NotificationController {

    @Autowired
    private NotificationService service;

    @GetMapping("/{userId}")
    public List<Notification>
    getNotifications(
            @PathVariable int userId){

        return service
                .getNotificationsByUserId(
                        userId);
    }

    @PostMapping
    public String saveNotification(
            @RequestBody
            Notification notification){

        return service
                .saveNotification(
                        notification);
    }

    @PutMapping("/{notificationId}")
    public String markAsRead(
            @PathVariable
            int notificationId){

        return service
                .markAsRead(
                        notificationId);
    }
    @DeleteMapping("/{notificationId}")
    public String deleteNotification(
            @PathVariable int notificationId){

        return service.deleteNotification(
                notificationId);
    }
}