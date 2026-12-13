package com.careerpilot.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${BREVO_API_KEY:}")
    private String brevoApiKey;

    @Value("${MAIL_USERNAME:skmahaboobsubhani8712@gmail.com}")
    private String senderEmail;

    public void sendOtpEmail(
            String email,
            String otp) {

        String subject = "CareerPilot AI - Password Reset Verification Code";

        String body = """
                Hello,

                We received a request to reset the password for your CareerPilot AI account.

                Your verification code is:

                """ + otp + """

                This verification code is valid for 10 minutes.

                If you did not request a password reset, please ignore this email.

                Regards,

                CareerPilot AI Team
                Smart Job Tracking & ATS Resume Analyzer
                """;

        if (brevoApiKey != null && !brevoApiKey.isBlank()) {
            sendViaBrevoApi(email, subject, body);
        } else if (mailSender != null) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } else {
            throw new RuntimeException("No email provider configured.");
        }
    }

    private void sendViaBrevoApi(String toEmail, String subject, String textContent) {
        try {
            String safeSubject = escapeJson(subject);
            String safeText = escapeJson(textContent);

            String jsonPayload = "{"
                    + "\"sender\":{\"name\":\"CareerPilot AI\",\"email\":\"" + senderEmail + "\"},"
                    + "\"to\":[{\"email\":\"" + toEmail + "\"}],"
                    + "\"subject\":\"" + safeSubject + "\","
                    + "\"textContent\":\"" + safeText + "\""
                    + "}";

            HttpRequest request = HttpRequest.newBuilder()
            		.uri(URI.create("https://" + "api.brevo.com" + "/v3/smtp/email"))
                    .header("accept", "application/json")
                    .header("api-key", brevoApiKey)
                    .header("content-type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                    .build();

            HttpClient client = HttpClient.newHttpClient();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 400) {
                throw new RuntimeException("Brevo API error (" + response.statusCode() + "): " + response.body());
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to send OTP email via Brevo: " + e.getMessage(), e);
        }
    }

    private String escapeJson(String input) {
        return input
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\r\n", "\\n")
                .replace("\n", "\\n");
    }
}