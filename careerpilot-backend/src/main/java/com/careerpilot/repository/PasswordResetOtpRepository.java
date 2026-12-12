package com.careerpilot.repository;

import java.sql.Timestamp;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PasswordResetOtpRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public int saveOtp(
            String email,
            String otp,
            Timestamp expiryTime) {

        String sql =
        """
        INSERT INTO password_reset_otp
        (email,otp,expiry_time)
        VALUES(?,?,?)
        """;

        return jdbcTemplate.update(
                sql,
                email,
                otp,
                expiryTime);
    }

    public Integer verifyOtp(
            String email,
            String otp) {

        String sql =
        """
        SELECT COUNT(*)
        FROM password_reset_otp
        WHERE email=?
        AND otp=?
        AND expiry_time > NOW()
        """;

        return jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                email,
                otp);
    }

    public int markVerified(
            String email,
            String otp) {

        String sql =
        """
        UPDATE password_reset_otp
        SET verified = true
        WHERE email=?
        AND otp=?
        """;

        return jdbcTemplate.update(
                sql,
                email,
                otp);
    }

    public Integer isVerified(
            String email) {

        String sql =
        """
        SELECT COUNT(*)
        FROM password_reset_otp
        WHERE email=?
        AND verified=true
        ORDER BY id DESC
        LIMIT 1
        """;

        return jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                email);
    }
}