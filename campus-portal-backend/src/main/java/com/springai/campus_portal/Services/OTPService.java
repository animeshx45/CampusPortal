package com.springai.campus_portal.Services;
import java.util.concurrent.CompletableFuture;
public interface OTPService {
    String genereteOTP(String accountNumber);
    CompletableFuture<Boolean> sendOTPByEmail(String email, String name, String accountNumber, String otp);
    boolean validateOTP(String accountNumber, String otp);
}
