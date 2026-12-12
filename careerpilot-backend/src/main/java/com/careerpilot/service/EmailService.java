package com.careerpilot.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendOtpEmail(
            String email,
            String otp) {

        SimpleMailMessage message =
                new SimpleMailMessage();

        message.setTo(email);

        message.setSubject(
                "CareerPilot AI - Password Reset Verification Code");

        message.setText(
                """
        Hello,

        We received a request to reset the password for your CareerPilot AI account.

        Your verification code is:

        """ + otp + """

        This verification code is valid for 10 minutes.

        If you did not request a password reset, please ignore this email.

        Regards,

        CareerPilot AI Team
        Smart Job Tracking & ATS Resume Analyzer
        """
        );
        mailSender.send(
                message);
    }
}