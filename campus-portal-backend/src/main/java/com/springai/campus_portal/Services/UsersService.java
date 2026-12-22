package com.springai.campus_portal.Services;
import com.springai.campus_portal.Enums.Role;
import com.springai.campus_portal.Modals.PrincipalUsers;
import com.springai.campus_portal.Modals.Users;
import com.springai.campus_portal.Repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.sql.Time;
import java.util.Random;

@Service
public class UsersService implements UserDetailsService {
    @Autowired
    private CloudinaryService cloudinaryService;
    @Autowired
    private OTPService otpService;
    @Autowired
    private MailService mailService;
    private BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    @Autowired
    private UserRepo userRepo;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Users existinguser = userRepo.findByEmailIgnoreCase((email));
        if (existinguser == null) {
            throw new UsernameNotFoundException("User not Found 404!");
        }
        return new PrincipalUsers(existinguser);
    }

    public ResponseEntity<?> register(Users users) {
        if (userRepo.findByEmailIgnoreCase(users.getEmail()) != null) {
            return ResponseEntity.badRequest().body("Email already Exists");
        } else {
            if (!otpService.isVerified(users.getEmail())) {
                return ResponseEntity.badRequest().body("OTP IS NOT Verified");
            }
            if (users.getRole() == null) {
                users.setRole(Role.STUDENT);
            }
            users.setPassword(encoder.encode(users.getPassword()));
            userRepo.save(users);
            otpService.clearOtp(users.getEmail());
            mailService.sendMail(users.getEmail(), "Welcome to Campus Portal!", """
                    Hello,
                    
                    Welcome to Campus Portal!
                    
                    We're excited to have you join our community. Your account has been successfully created and you can now access the platform.
                    
                    With Campus Portal, you can:
                    • Discover and register for campus events
                    • Stay updated with placement opportunities
                    • Connect with college clubs and activities
                    • Receive important announcements and notifications
                    
                    We look forward to helping you make the most of your campus experience.
                    
                    If you did not create this account, please contact our support team immediately.
                    
                    Best Regards,
                    Campus Portal Team
                    """);
        }
        return ResponseEntity.ok().body(users);
    }

    public ResponseEntity<Users> updateProfil(Users users) {
        Users existingUsers = userRepo.findByEmailIgnoreCase(users.getEmail());
        existingUsers.setName(users.getName());
        existingUsers.setBranch(users.getBranch());
        existingUsers.setCgpa(users.getCgpa());
        existingUsers.setGraduation_year(users.getGraduation_year());
        userRepo.save(existingUsers);
        return ResponseEntity.ok().body(existingUsers);
    }

    public ResponseEntity<String> updatePassword(Users users, String password, String newpassword) {
        Users users1 = userRepo.findByEmailIgnoreCase(users.getEmail());
        boolean Matches = encoder.matches(password, users1.getPassword());
        if (Matches) {
            users1.setPassword(encoder.encode(newpassword));
            userRepo.save(users1);
            return ResponseEntity.ok("Password Updated Scussfully");
        }
        return ResponseEntity.badRequest().body("OldPassword is Incorrect");
    }

    public ResponseEntity<?> getProfil(String email) {
        Users user = userRepo.findByEmailIgnoreCase(email);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        Users safeUser = new Users(
                user.getName(),
                user.getEmail(),
                null,
                user.getBranch(),
                user.getCgpa(),
                user.getRole(),
                user.getGraduation_year(),
                user.getProfilePictureUrl()
        );
        return ResponseEntity.ok(safeUser);
    }

    public ResponseEntity<String> isEmailAlready(String email) {
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.ok().body("All Good");
        }
        Users users = userRepo.findByEmailIgnoreCase(email.trim());
        if (users == null) {
            return ResponseEntity.ok().body("All good");
        }
        return ResponseEntity.badRequest().body("Email Already Exists");
    }

    private static int Otp = 0;
    private static boolean flag = false;
    private static String useremail;

    public ResponseEntity<String> forgetPassword(String email) {
        Users users = userRepo.findByEmailIgnoreCase(email);
        if (users == null) {
            return ResponseEntity.badRequest().body("Email Not Found");
        }
        useremail = users.getEmail();
        flag = false;
        Random random = new Random();
        int OTP = random.nextInt(100000, 999999);
        Otp = OTP;
        mailService.sendMail(email, "Reset Your CampusPortal Password", "Hello,\n" +
                "\n" +
                "We received a request to reset your CampusPortal password.\n" +
                "\n" +
                "Your verification code is:\n" +
                "\n" +
                OTP +
                "\n" +
                "If you didn't request this, please ignore this email.\n" +
                "\n" +
                "Best regards,\n" +
                "CampusPortal Team");
        return ResponseEntity.ok("Email Otp Sent");
    }
    public ResponseEntity<String> varefiyOtp(Integer otp) {
        if (Otp == otp) {
            flag = true;
            return ResponseEntity.ok("Otp Varefied");
        }
        flag = false;
        return ResponseEntity.badRequest().body("OTP NOT VAREFIED");
    }
    public ResponseEntity<String> UpdatePassword(String newPassword) {
        if (flag && useremail != null) {
            Users users = userRepo.findByEmailIgnoreCase(useremail);
            if (users == null) {
                return ResponseEntity.badRequest().body("Email Not Found");
            }
            users.setPassword(encoder.encode(newPassword));
            userRepo.save(users);
            Otp = 0;
            useremail = null;
            flag = false;
            return ResponseEntity.ok().body("Password Updated Go login");
        }
        return ResponseEntity.badRequest().body("OTP IS not varefied");
    }
}
