package com.careerpilot.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.careerpilot.service.PasswordResetService;

@RestController
@RequestMapping("/api/password-reset")
@CrossOrigin("*")
public class PasswordResetController {

    @Autowired
    private PasswordResetService service;

    @PostMapping("/generate-otp")
    public Map<String, String>
    generateOtp(
            @RequestBody
            Map<String, String> request) {

        String email =
                request.get("email");

        String otp =
                service.generateOtp(
                        email);

        Map<String, String> response =
                new HashMap<>();

        response.put(
                "message",
                "OTP Generated");

        response.put(
                "otp",
                otp);

        return response;
    }

    @PostMapping("/verify-otp")
    public Map<String, Object>
    verifyOtp(
            @RequestBody
            Map<String, String> request) {

        String email =
                request.get("email");

        String otp =
                request.get("otp");

        boolean valid =
                service.verifyOtp(
                        email,
                        otp);

        Map<String, Object> response =
                new HashMap<>();

        response.put(
                "valid",
                valid);

        return response;
    }
    @PostMapping("/reset-password")
    public Map<String,String>
    resetPassword(
            @RequestBody
            Map<String,String> request){

        String email =
                request.get("email");

        String newPassword =
                request.get(
                        "newPassword");

        String result =
                service.resetPassword(
                        email,
                        newPassword);

        Map<String,String>
                response =
                new HashMap<>();

        response.put(
                "message",
                result);

        return response;
    }

}