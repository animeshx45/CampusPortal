package com.springai.campus_portal.Services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OTPService {
    @Autowired
    private MailService mailService;

    private static class OtpEntry {
        final int otp;
        final long expiresAt;
        volatile boolean verified;

        OtpEntry(int otp, long expiresAt) {
            this.otp = otp;
            this.expiresAt = expiresAt;
            this.verified = false;
        }
    }

    private final ConcurrentHashMap<String, OtpEntry> otpStore = new ConcurrentHashMap<>();
    private final Random random = new Random();

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    public void sendOTP(String email) {
        String key = normalizeEmail(email);
        int generatedOtp = random.nextInt(100000, 999999);
        otpStore.put(key, new OtpEntry(generatedOtp, System.currentTimeMillis() + 300_000L));
        String otp = Integer.toString(generatedOtp);
        mailService.sendMail(email, "OTP Verification for CampusPortal", "Hello,\n\n" +
                "We received a request to verify your email address for CampusPortal.\n\n" +
                "Please use the following One-Time Password (OTP) to complete your verification:\n\n" +
                otp + "\n\n" +
                "This code is valid for 5 minutes.\n\n" +
                "For your security, do not share this code with anyone.\n\n" +
                "If you did not request this verification, you can safely ignore this email.\n\n" +
                "Best regards,\n" +
                "Team CampusPortal\n" +
                "Your Campus. One Platform.");
    }

    public ResponseEntity<String> sendotp(String email) {
        sendOTP(email);
        return ResponseEntity.ok("OTP send Successfully");
    }

    public ResponseEntity<Boolean> Verifyotp(String email, Integer otp) {
        String key = normalizeEmail(email);
        OtpEntry entry = otpStore.get(key);
        if (entry == null || otp == null || System.currentTimeMillis() >= entry.expiresAt) {
            otpStore.remove(key);
            return ResponseEntity.badRequest().body(false);
        }
        if (entry.otp == otp) {
            entry.verified = true;
            return ResponseEntity.ok(true);
        }
        entry.verified = false;
        return ResponseEntity.badRequest().body(false);
    }

    public boolean isVerified(String email) {
        String key = normalizeEmail(email);
        OtpEntry entry = otpStore.get(key);
        return entry != null && entry.verified && System.currentTimeMillis() < entry.expiresAt;
    }

    public void clearOtp(String email) {
        otpStore.remove(normalizeEmail(email));
    }
}
