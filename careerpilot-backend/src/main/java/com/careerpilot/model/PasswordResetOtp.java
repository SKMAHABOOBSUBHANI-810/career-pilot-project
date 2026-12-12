package com.careerpilot.model;

import java.sql.Timestamp;

public class PasswordResetOtp {

    private int id;
    private String email;
    private String otp;
    private Timestamp expiryTime;
    private boolean verified;

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getOtp() {
        return otp;
    }

    public void setOtp(String otp) {
        this.otp = otp;
    }

    public Timestamp getExpiryTime() {
        return expiryTime;
    }

    public void setExpiryTime(
            Timestamp expiryTime) {
        this.expiryTime = expiryTime;
    }

    public boolean isVerified() {
        return verified;
    }

    public void setVerified(
            boolean verified) {
        this.verified = verified;
    }
}