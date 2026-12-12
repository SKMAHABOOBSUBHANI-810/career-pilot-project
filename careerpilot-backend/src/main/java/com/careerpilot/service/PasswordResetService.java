package com.careerpilot.service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.careerpilot.repository.PasswordResetOtpRepository;
import com.careerpilot.repository.UserRepository;

@Service
public class PasswordResetService {

    @Autowired
    private PasswordResetOtpRepository repository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    private BCryptPasswordEncoder encoder =
            new BCryptPasswordEncoder();

    public String generateOtp(String email) {

        if (userRepository.findByEmail(email) == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "No user found. Please register."
            );
        }

        String otp = String.format(
                "%06d",
                new Random().nextInt(999999)
        );

        Timestamp expiryTime = Timestamp.valueOf(
                LocalDateTime.now().plusMinutes(10)
        );

        repository.saveOtp(email, otp, expiryTime);

        emailService.sendOtpEmail(email, otp);

        return otp;
    }

    public boolean verifyOtp(String email, String otp) {

        Integer count = repository.verifyOtp(email, otp);

        if (count > 0) {
            repository.markVerified(email, otp);
            return true;
        }

        return false;
    }

    public String resetPassword(String email, String newPassword) {

        Integer verified = repository.isVerified(email);

        if (verified == null || verified == 0) {
            return "OTP Not Verified";
        }

        String encryptedPassword = encoder.encode(newPassword);

        int result = userRepository.updatePassword(email, encryptedPassword);

        return result > 0
                ? "Password Reset Successful"
                : "Password Reset Failed";
    }
}